---
title: "What Is Model Context Protocol (MCP)"
description: "How MCP works at the message level, and how to build a web search MCP server and an agent that uses it."
date: 2026-03-14
---
**Model Context Protocol** is an open standard, released by Anthropic in November 2024, that lets AI applications connect to external tools and data sources through one interface. A single host can talk to a web search API, a database, a browser and a code sandbox over the same protocol.

I think of MCP as the USB-C of AI tooling. Before it, every tool integration was custom: different APIs, different auth flows, different data formats. MCP standardizes the connector, so any compliant host can use any compliant server.

## The Architecture

MCP uses a host-client-server architecture:

```mermaid
graph TD
    subgraph "Host (e.g. Claude Desktop, Cursor, VS Code)"
        H[Host Application]
        C1[MCP Client 1]
        C2[MCP Client 2]
        C3[MCP Client 3]
        H --> C1
        H --> C2
        H --> C3
    end

    C1 <-->|JSON-RPC 2.0| S1["MCP Server: Web Search"]
    C2 <-->|JSON-RPC 2.0| S2["MCP Server: Database"]
    C3 <-->|JSON-RPC 2.0| S3["MCP Server: File System"]
```

**Host**: the AI application the user interacts with, such as Claude Desktop, Cursor, VS Code with Copilot, or a custom agent. The host creates MCP clients, manages permissions and user consent, and coordinates the model's access to tools.

**Client**: a connector inside the host that holds a 1:1 connection to one MCP server. It handles protocol negotiation, capability exchange and message routing. A host runs one client per connected server.

**Server**: a process that exposes tools, resources or prompts. Each server is focused and independent: the web search server knows nothing about the database server. Servers are either local processes (stdio) or remote services (Streamable HTTP).

## What Servers Expose

### Tools

Functions the model can invoke: a web search, a file reader, a database query. A tool has a name, a description and a JSON Schema for its input. The model decides when to call it.

```json
{
  "name": "web_search",
  "description": "Search the web for a query and return results",
  "inputSchema": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "The search query"
      },
      "count": {
        "type": "number",
        "description": "Number of results to return",
        "default": 5
      }
    },
    "required": ["query"]
  }
}
```

### Resources

Data the server makes available as context: file contents, database records, API responses. Unlike tools, which the model calls, resources are read by the host application to populate the context window. They are identified by URIs (e.g. `file:///path/to/doc.md` or `db://users/123`).

### Prompts

Templated messages or workflows the server provides: a code review template, a SQL query builder, a debugging checklist. The user picks a prompt, fills in its arguments, and the host injects it into the conversation.

## The Protocol: JSON-RPC 2.0

All MCP messages are **JSON-RPC 2.0**, the same message format the Language Server Protocol (LSP) uses. There are three message types.

**Requests** expect a response:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "web_search",
    "arguments": { "query": "rust programming language", "count": 3 }
  }
}
```

**Responses** carry the same `id` and either a `result` or an `error`:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "1. The Rust Programming Language - rust-lang.org\n2. Rust (programming language) - Wikipedia\n3. Learn Rust - rust-lang.org/learn"
      }
    ],
    "isError": false
  }
}
```

**Notifications** have no `id` and get no reply:

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized"
}
```

Errors come in two kinds. Protocol failures (unknown method, unknown tool, malformed params) come back as a JSON-RPC `error` object. A tool that ran and failed returns a normal `result` with `isError: true`, so the model can read the failure and react to it.

## The Connection Lifecycle

Every MCP connection has three phases:

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server

    Note over C,S: Phase 1: Initialization
    C->>S: initialize (capabilities, protocol version)
    S->>C: initialize response (server capabilities)
    C->>S: notifications/initialized

    Note over C,S: Phase 2: Operation
    C->>S: tools/list
    S->>C: tool definitions
    C->>S: tools/call (web_search, {query: "..."})
    S->>C: tool result
    S->>C: notifications/tools/list_changed
    C->>S: tools/list
    S->>C: updated tool definitions

    Note over C,S: Phase 3: Shutdown
    C->>S: close transport (e.g. close stdin)
```

### Phase 1: Initialization

The client and server agree on a protocol version and exchange capabilities. This must happen before any other request. The client sends `initialize`:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-06-18",
    "capabilities": {
      "roots": { "listChanged": true },
      "sampling": {}
    },
    "clientInfo": {
      "name": "my-ai-agent",
      "version": "1.0.0"
    }
  }
}
```

The server replies with its own capabilities. If it does not support the requested version, it answers with one it does, and the client disconnects if it cannot speak that one.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2025-06-18",
    "capabilities": {
      "tools": { "listChanged": true }
    },
    "serverInfo": {
      "name": "web-tools-server",
      "version": "1.0.0"
    }
  }
}
```

The client confirms with a notification:

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized"
}
```

Capabilities tell each side what the other supports. A server that declares `"tools": {}` answers `tools/list` and `tools/call`. One that also declares `"resources": {}` answers `resources/list` and `resources/read`. The client only sends methods the server declared.

### Phase 2: Operation

The client discovers tools, calls them, reads resources and fetches prompts. The server can send notifications (for example, that its tool list changed) and log messages.

### Phase 3: Shutdown

MCP defines no shutdown message. Shutdown happens at the transport layer. Over stdio, the client closes the server's stdin, waits for the process to exit, and escalates to SIGTERM and then SIGKILL if it does not. Over HTTP, closing the connection (or deleting the session) ends it.

## Transport: How Messages Move

The spec defines two standard transports.

**stdio**: the server runs as a child process of the host. The client writes newline-delimited JSON-RPC messages to the server's stdin and reads replies from its stdout. The server must write nothing else to stdout; logs go to stderr. Most local servers use this, and Claude Desktop, Cursor and VS Code all launch local servers this way. There is no networking, no port and no authentication.

**Streamable HTTP**: the server exposes a single HTTP endpoint. The client POSTs each JSON-RPC message to it, and the server answers with either a plain JSON response or a Server-Sent Events stream. The client can also open a GET stream for server-initiated messages. This supports remote servers, many concurrent clients, sessions and resumable streams. It replaced the original HTTP+SSE transport (two endpoints, one of them a long-lived SSE connection) in the 2025-03-26 revision of the spec.

## Building a Web Tools MCP Server

This server exposes two tools: `web_search` (Brave Search API) and `web_fetch` (fetch a URL and extract its text).

### Project Setup

```bash
mkdir mcp-web-tools && cd mcp-web-tools
npm init -y
npm pkg set type=module
npm install @modelcontextprotocol/sdk zod
npm install -D typescript @types/node
```

### The Server

Save this as `server.ts`:

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "web-tools",
  version: "1.0.0",
});

// Tool 1: Web Search via Brave Search API
server.tool(
  "web_search",
  "Search the web and return results with titles, URLs, and snippets",
  { query: z.string().describe("The search query"), count: z.number().default(5).describe("Number of results") },
  async ({ query, count }) => {
    const apiKey = process.env.BRAVE_API_KEY;
    if (!apiKey) {
      return { content: [{ type: "text", text: "Error: BRAVE_API_KEY not set" }], isError: true };
    }

    const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=${count}`;
    const res = await fetch(url, {
      headers: { "X-Subscription-Token": apiKey, Accept: "application/json" },
    });

    if (!res.ok) {
      return { content: [{ type: "text", text: `Search failed: ${res.status} ${res.statusText}` }], isError: true };
    }

    const data: any = await res.json();
    const results = (data.web?.results ?? [])
      .map((r: any, i: number) => `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.description}`)
      .join("\n\n");

    return {
      content: [{ type: "text", text: results || "No results found" }],
    };
  }
);

// Tool 2: Fetch a URL and extract text content
server.tool(
  "web_fetch",
  "Fetch a URL and return its text content (HTML stripped)",
  { url: z.string().url().describe("The URL to fetch") },
  async ({ url }) => {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "MCP-WebTools/1.0" },
        signal: AbortSignal.timeout(10_000),
      });

      if (!res.ok) {
        return { content: [{ type: "text", text: `Fetch failed: ${res.status} ${res.statusText}` }], isError: true };
      }

      const contentType = res.headers.get("content-type") ?? "";
      const raw = await res.text();

      let text: string;
      if (contentType.includes("text/html")) {
        // Strip HTML tags, scripts, styles; decode entities
        text = raw
          .replace(/<script[\s\S]*?<\/script>/gi, "")
          .replace(/<style[\s\S]*?<\/style>/gi, "")
          .replace(/<[^>]+>/g, " ")
          .replace(/&nbsp;/g, " ")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, "&")
          .replace(/\s+/g, " ")
          .trim();
      } else {
        text = raw;
      }

      // Truncate to avoid overwhelming the context window
      const maxLen = 50_000;
      if (text.length > maxLen) {
        text = text.slice(0, maxLen) + "\n\n[Truncated]";
      }

      return { content: [{ type: "text", text }] };
    } catch (err) {
      return {
        content: [{ type: "text", text: `Fetch error: ${err instanceof Error ? err.message : String(err)}` }],
        isError: true,
      };
    }
  }
);

// Start the server on stdio
const transport = new StdioServerTransport();
await server.connect(transport);
```

Compile it to `server.js`:

```bash
npx tsc server.ts --target es2022 --module nodenext --types node --skipLibCheck
```

`web_fetch` will fetch any URL the model gives it, including internal addresses. Before exposing it beyond your own machine, add the SSRF checks described in [Sandboxing Agent Tool Execution](/writing/sandboxing-agent-tool-execution/).

### How It Works Under the Hood

When a host like Claude Desktop runs this server, the exchange looks like this:

```mermaid
sequenceDiagram
    participant User
    participant Host as Claude Desktop
    participant Client as MCP Client
    participant Server as web-tools Server

    Host->>Client: Start server process
    Client->>Server: initialize
    Server->>Client: capabilities: {tools: {}}
    Client->>Server: notifications/initialized
    Client->>Server: tools/list
    Server->>Client: [web_search, web_fetch]

    User->>Host: "Search for the latest Rust release"
    Host->>Host: LLM decides to call web_search
    Client->>Server: tools/call {name: "web_search", arguments: {query: "latest Rust release"}}
    Server->>Server: fetch Brave Search API
    Server->>Client: {content: [{type: "text", text: "1. Announcing Rust..."}]}

    Host->>Host: LLM reads results, decides to fetch a URL
    Client->>Server: tools/call {name: "web_fetch", arguments: {url: "https://blog.rust-lang.org/..."}}
    Server->>Server: fetch URL, strip HTML
    Server->>Client: {content: [{type: "text", text: "Announcing Rust..."}]}

    Host->>Host: LLM synthesizes answer
    Host->>User: "The latest Rust release is..."
```

The model decides which tools to call and when. The host sends the tool definitions (names, descriptions, schemas) to the model as part of its context. The model emits a tool call as structured output. The host routes that call through the MCP client to the server, feeds the result back to the model, and the model continues.

### Connecting to Claude Desktop

Add the server to Claude Desktop's config file. On macOS that is `~/Library/Application Support/Claude/claude_desktop_config.json`; on Windows, `%APPDATA%\Claude\claude_desktop_config.json`. Use an absolute path:

```json
{
  "mcpServers": {
    "web-tools": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-web-tools/server.js"],
      "env": {
        "BRAVE_API_KEY": "your-brave-api-key"
      }
    }
  }
}
```

Claude Desktop launches the server as a child process, runs the initialization handshake over stdio, and discovers `web_search` and `web_fetch`. From then on the model can use them in any conversation.

### Connecting an Agent to MCP

The agent loop is where the model picks tools, your code routes the calls through MCP, and the results go back to the model. A minimal agent (`npm install @anthropic-ai/sdk`):

```typescript
import Anthropic from "@anthropic-ai/sdk";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// Step 1: Connect to the MCP server
const transport = new StdioClientTransport({
  command: "node",
  args: ["/absolute/path/to/server.js"],
  env: { BRAVE_API_KEY: "your-key" },
});
const mcpClient = new Client({ name: "my-agent", version: "1.0.0" }, { capabilities: {} });
await mcpClient.connect(transport);

// Step 2: Discover tools and convert to Anthropic's tool format
const { tools: mcpTools } = await mcpClient.listTools();
const anthropicTools: Anthropic.Tool[] = mcpTools.map((tool) => ({
  name: tool.name,
  description: tool.description ?? "",
  input_schema: tool.inputSchema,
}));

// Step 3: The agent loop
const anthropic = new Anthropic();

async function runAgent(userMessage: string): Promise<string> {
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userMessage },
  ];

  // Loop until the model stops calling tools
  while (true) {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 4096,
      tools: anthropicTools,
      messages,
    });

    const toolUseBlocks = response.content.filter((b) => b.type === "tool_use");

    // If no tool calls, extract the final text and return
    if (toolUseBlocks.length === 0) {
      const textBlock = response.content.find((b) => b.type === "text");
      return textBlock?.type === "text" ? textBlock.text : "";
    }

    // Add the assistant's response (with tool_use blocks) to history
    messages.push({ role: "assistant", content: response.content });

    // Execute each tool call through MCP and collect results
    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const toolUse of toolUseBlocks) {
      if (toolUse.type !== "tool_use") continue;

      console.log(`Calling tool: ${toolUse.name}(${JSON.stringify(toolUse.input)})`);

      const result = await mcpClient.callTool({
        name: toolUse.name,
        arguments: toolUse.input as Record<string, unknown>,
      });

      const blocks = result.content as Array<{ type: string; text?: string }>;
      const text = blocks
        .filter((c) => c.type === "text")
        .map((c) => c.text ?? "")
        .join("\n");

      toolResults.push({
        type: "tool_result",
        tool_use_id: toolUse.id,
        content: text,
        is_error: result.isError === true,
      });
    }

    // All tool results go back in a single user message
    messages.push({ role: "user", content: toolResults });
  }
}

const answer = await runAgent("What is the latest version of Rust? Give me details from the official blog.");
console.log(answer);

await mcpClient.close();
```

The loop looks like this:

```mermaid
graph TD
    A[User: 'What is the latest Rust version?'] --> B[Send to model with tool definitions]
    B --> C{Model response}
    C -->|tool_use: web_search| D[Route call through MCP client]
    D --> E[MCP server calls Brave API]
    E --> F[Return results to model]
    F --> C
    C -->|tool_use: web_fetch| G[Route call through MCP client]
    G --> H[MCP server fetches URL]
    H --> I[Return page content to model]
    I --> C
    C -->|text: final answer| J[Return to user]
```

The model never talks to MCP directly. The agent code is the bridge: it translates between the model provider's tool-calling format (`tool_use` and `tool_result` blocks here) and MCP's `tools/call`. Every MCP host does the same translation. [Anatomy of an Agent Loop](/writing/anatomy-of-an-agent-loop/) covers the loop itself in more detail.

## Building an MCP Plugin System

Hosts like Claude Desktop, Cursor and VS Code manage several MCP servers from a config file. The host launches and connects to all of them, and the model sees one combined set of tools.

### The Config File

A JSON file maps server names to launch commands, in the same shape Claude Desktop uses:

```json
{
  "mcpServers": {
    "web-tools": {
      "command": "node",
      "args": ["./servers/web-tools/server.js"],
      "env": { "BRAVE_API_KEY": "your-key" }
    },
    "filesystem": {
      "command": "node",
      "args": ["./servers/filesystem/server.js"],
      "env": { "ALLOWED_DIRS": "/home/user/projects" }
    },
    "database": {
      "command": "python",
      "args": ["./servers/database/server.py"],
      "env": { "DATABASE_URL": "postgresql://localhost/mydb" }
    }
  }
}
```

The host does not need to know what tools each server provides. It discovers them at runtime with `tools/list`.

### The Server Manager

The manager reads the config, launches each server, connects a client to each, discovers their tools, and gives the agent loop one interface:

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import fs from "node:fs";

interface ServerConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

interface ConnectedServer {
  name: string;
  client: Client;
  tools: Array<{ name: string; description?: string; inputSchema: any }>;
}

class McpServerManager {
  private servers = new Map<string, ConnectedServer>();
  private toolIndex = new Map<string, string>(); // tool name -> server name

  async loadFromConfig(configPath: string): Promise<void> {
    const raw = fs.readFileSync(configPath, "utf-8");
    const config = JSON.parse(raw);
    const entries = Object.entries(config.mcpServers ?? {}) as [string, ServerConfig][];

    // Connect to all servers in parallel
    await Promise.all(entries.map(([name, cfg]) => this.connectServer(name, cfg)));
  }

  private async connectServer(name: string, cfg: ServerConfig): Promise<void> {
    try {
      const transport = new StdioClientTransport({
        command: cfg.command,
        args: cfg.args,
        env: { ...process.env, ...cfg.env } as Record<string, string>,
      });

      const client = new Client(
        { name: `host-client-${name}`, version: "1.0.0" },
        { capabilities: {} },
      );
      await client.connect(transport);

      // Discover tools from this server
      const { tools } = await client.listTools();

      // Index each tool back to its server
      for (const tool of tools) {
        this.toolIndex.set(tool.name, name);
      }

      this.servers.set(name, { name, client, tools });
      console.log(`Connected: ${name} (${tools.length} tools: ${tools.map(t => t.name).join(", ")})`);
    } catch (err) {
      console.error(`Failed to connect ${name}: ${err}`);
    }
  }

  // Get all tools across all servers, formatted for the model
  getAllTools(): Array<{ name: string; description: string; input_schema: any }> {
    const tools: Array<{ name: string; description: string; input_schema: any }> = [];
    for (const server of this.servers.values()) {
      for (const tool of server.tools) {
        tools.push({
          name: tool.name,
          description: tool.description ?? "",
          input_schema: tool.inputSchema,
        });
      }
    }
    return tools;
  }

  // Route a tool call to the correct server
  async callTool(name: string, args: Record<string, unknown>): Promise<{ text: string; isError: boolean }> {
    const serverName = this.toolIndex.get(name);
    if (!serverName) throw new Error(`Unknown tool: ${name}`);

    const server = this.servers.get(serverName);
    if (!server) throw new Error(`Server not connected: ${serverName}`);

    const result = await server.client.callTool({ name, arguments: args });
    const blocks = result.content as Array<{ type: string; text?: string }>;
    const text = blocks
      .filter((c) => c.type === "text")
      .map((c) => c.text ?? "")
      .join("\n");
    return { text, isError: result.isError === true };
  }

  async shutdown(): Promise<void> {
    for (const server of this.servers.values()) {
      await server.client.close();
    }
    this.servers.clear();
    this.toolIndex.clear();
  }
}
```

The index is keyed on the bare tool name, so if two servers both expose `search`, the last one to connect wins. A real host needs to namespace tool names, for example by prefixing the server name.

### Wiring It Into the Agent

The agent loop is the same as before, with `manager.getAllTools()` and `manager.callTool()` in place of the single client:

```typescript
import Anthropic from "@anthropic-ai/sdk";

const manager = new McpServerManager();
await manager.loadFromConfig("./mcp-config.json");
// Connected: web-tools (2 tools: web_search, web_fetch)
// Connected: filesystem (3 tools: read_file, write_file, list_dir)
// Connected: database (2 tools: query, execute)

const anthropic = new Anthropic();

async function runAgent(userMessage: string): Promise<string> {
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: userMessage },
  ];

  while (true) {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 4096,
      tools: manager.getAllTools(),  // 7 tools from 3 servers
      messages,
    });

    const toolUseBlocks = response.content.filter((b) => b.type === "tool_use");

    if (toolUseBlocks.length === 0) {
      const textBlock = response.content.find((b) => b.type === "text");
      return textBlock?.type === "text" ? textBlock.text : "";
    }

    messages.push({ role: "assistant", content: response.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const toolUse of toolUseBlocks) {
      if (toolUse.type !== "tool_use") continue;

      // Manager routes to the correct server
      const { text, isError } = await manager.callTool(
        toolUse.name,
        toolUse.input as Record<string, unknown>,
      );

      toolResults.push({
        type: "tool_result",
        tool_use_id: toolUse.id,
        content: text,
        is_error: isError,
      });
    }

    messages.push({ role: "user", content: toolResults });
  }
}

const answer = await runAgent("Read my project's README and search the web for similar projects");
console.log(answer);
// Model calls read_file (routed to filesystem server)
// Then calls web_search (routed to web-tools server)
// Then synthesizes an answer using both results

await manager.shutdown();
```

The model sees 7 tools from 3 servers as a flat list. It does not know that they come from different processes.

```mermaid
graph TD
    U[User] --> A[Agent Loop]
    A --> M[LLM]
    M -->|tool_use: web_search| A
    M -->|tool_use: read_file| A
    M -->|tool_use: query| A
    A --> MGR[Server Manager]
    MGR -->|Route by tool name| S1[web-tools server]
    MGR -->|Route by tool name| S2[filesystem server]
    MGR -->|Route by tool name| S3[database server]
    S1 --> MGR
    S2 --> MGR
    S3 --> MGR
    MGR --> A
    A --> M
    M -->|text: final answer| U
```

The config file is the plugin registry, the server manager is the plugin host, and each MCP server is a plugin. Users add capabilities by adding config entries, with no code changes.

## Why MCP Matters

### Before MCP

Every integration was tied to one host:

```mermaid
graph LR
    CG[ChatGPT] -->|plugins and Actions| WS[Web Search]
    ED[Editor assistant] -->|editor extension API| DB[Database]
    FW[Framework agent] -->|framework tool classes| FS[File System]
    YA[Your Agent] -->|custom code| EV[Everything]
```

Each host or framework had its own tool format. A web search tool built as a ChatGPT plugin had to be rebuilt for an editor assistant, and again for your own agent.

### After MCP

```mermaid
graph LR
    CD[Claude Desktop] --> MCP((MCP))
    CU[Cursor] --> MCP
    VS[VS Code] --> MCP
    YA[Your Agent] --> MCP
    AH[Any Host] --> MCP
    MCP --> S1[Web Search Server]
    MCP --> S2[Database Server]
    MCP --> S3[File System Server]
    MCP --> S4[Any Server]
```

Build a server once and it works with every MCP host. Build a host once and it can use every MCP server. Each new server benefits every existing host, and the reverse.

### The LSP Analogy

MCP takes its inspiration from the **Language Server Protocol**. Before LSP, every editor reimplemented support for every language: VS Code had its own TypeScript support, Sublime had its own, Vim had its own. LSP standardized the interface, so one TypeScript language server works in every LSP-compatible editor.

MCP does the same for AI tools. An N hosts x M tools integration problem becomes N + M.

MCP is a protocol, not a framework. It defines the message format, the lifecycle and the capability types. How a server implements its tools is up to the server.
