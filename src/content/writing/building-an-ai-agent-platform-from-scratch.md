---
title: "Building an AI Agent Platform"
description: "A walkthrough of TinyClaw, an AI agent platform in about 11K lines of TypeScript, from the message pipeline to multi-channel delivery."
date: 2026-03-12
---
After months of working with AI coding agents like Claude Code and Cursor, I wanted to understand what was happening behind the interfaces. Not the LLM part: I'd built [nanollama](/writing/how-llm-inference-engines-work/) for that. I wanted to understand the platform layer: how a message from WhatsApp ends up as an AI response with tool calls, session memory and security checks.

So I built [TinyClaw](https://github.com/chasedovey/tinyclaw), an AI agent platform in about 11K lines of TypeScript, extracted from [OpenClaw's](https://github.com/openclaw/openclaw) core and rebuilt to be readable. It includes a CLI agent, a gateway server, messaging channels (WhatsApp, Telegram, Discord, Slack), a plugin system, Docker sandboxing, persistent memory and a 10-layer security engine.

Most of the engineering is not about the model. The model is one function call. The other 10,000 lines handle what goes wrong around it: retries, auth failures, session corruption, duplicate messages, injection attempts, rate limits, and delivery across platforms with different constraints.

## The Big Picture

Every agent platform solves the same problem: take user input from somewhere, route it through a model with tools, and deliver the response back. The complexity comes from what can go wrong in between, and from supporting several sources at once.

```mermaid
graph TD
    CLI[CLI / REPL] --> P[Pipeline]
    WS[WebSocket] --> P
    WA[WhatsApp] --> P
    TG[Telegram] --> P
    DC[Discord] --> P
    SL[Slack] --> P
    WH[Webhook] --> P

    P --> DD{Dedup}
    DD --> INJ[Injection Detection]
    INJ --> DIR[Parse Directives]
    DIR --> CMD{Command?}
    CMD -->|/new, /compact| SHORT[Short-circuit Response]
    CMD -->|/skill| SKILL[Skill Rewrite]
    SKILL --> ORCH
    CMD -->|No| ORCH[Orchestrate]

    ORCH --> SESS[Session Manager]
    SESS --> AGENT[Agent Runner]
    AGENT --> LLM[AI Provider]
    LLM --> TOOLS[Tool Execution]
    TOOLS --> LLM
    LLM --> RESP[Response]

    RESP --> CHUNK[Chunker]
    CHUNK --> DEL[Delivery]
    DEL --> CLI2[CLI Output]
    DEL --> WS2[WebSocket Event]
    DEL --> CH[Channel Adapter]
```

TinyClaw implements every box in this diagram.

## The Message Pipeline

Every message, whether from the CLI, a WebSocket client or a WhatsApp user, enters through a single `dispatch()` function:

```typescript
export async function dispatch(params: {
  source: "cli" | "gateway" | "channel";
  body: string;
  config: TinyClawConfig;
  channelId?: string;
  peerId?: string;
  messageId?: string;
  channel?: ChannelInstance;
  onChunk?: (chunk: string) => void;
}): Promise<PipelineResult> {
  // Dedup → Collect → Inbound → Directives → Commands → Orchestrate → Deliver
}
```

The single entry point is deliberate. Every message goes through the same deduplication, injection detection, directive parsing and security checks, whatever its origin. No pathway bypasses security.

### Message Deduplication

Messaging platforms retry delivery. WhatsApp, Telegram and Slack all resend a webhook if they don't get a timely success response. Without dedup, the agent processes the same message twice and replies twice.

```typescript
const recentMessages = new Map<string, number>();
const DEDUP_TTL_MS = 60_000;

function isDuplicate(channelId: string | undefined, messageId: string | undefined): boolean {
  if (!channelId || !messageId) return false;
  const key = `${channelId}:${messageId}`;
  const now = Date.now();
  for (const [k, ts] of recentMessages) {
    if (now - ts > DEDUP_TTL_MS) recentMessages.delete(k);
  }
  if (recentMessages.has(key)) return true;
  recentMessages.set(key, now);
  return false;
}
```

It tracks `channelId:messageId` pairs in a Map with a 60-second TTL and sweeps expired entries on each check. There are no external dependencies, and it is enough for the throughput a single-instance agent handles.

### Collect Mode

Users on messaging apps send several short messages in quick succession. Without batching, each one triggers a separate agent turn:

> **User:** Hey can you help me  
> **User:** I need to fix the auth module  
> **User:** it's throwing 401 errors  

Collect mode batches these into a single dispatch:

```typescript
function collectBuffer(key: string, body: string, windowMs: number, callback: (combined: string) => void): void {
  const existing = collectBuffers.get(key);
  if (existing) {
    clearTimeout(existing.timer);
    existing.parts.push(body);
    existing.timer = setTimeout(() => {
      collectBuffers.delete(key);
      existing.callback(existing.parts.join("\n"));
    }, windowMs);
  } else {
    const entry = { parts: [body], callback, timer: setTimeout(/* ... */) };
    collectBuffers.set(key, entry);
  }
}
```

Each new message resets the timer. When the window expires (default 3 seconds), the accumulated messages are joined with newlines and dispatched as one turn.

### Prompt Injection Detection

An agent exposed to the internet through messaging channels will be probed. The pipeline runs a regex-based injection detector on every inbound message:

```typescript
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /you\s+are\s+now\s+(a|an)\s+/i,
  /system\s*prompt\s*[:=]/i,
  /jailbreak/i,
  /bypass\s+(your\s+)?restrictions/i,
  /pretend\s+you\s+(are|have)/i,
  /forget\s+(your|all|previous)/i,
];
```

When a pattern matches, the message is wrapped in `<<<EXTERNAL_UNTRUSTED_CONTENT>>>` tags before it reaches the model. Regexes only catch the obvious phrasings, and no injection detection is foolproof, but the wrapper tells the model to treat the content with suspicion. [Detecting Prompt Injection](/writing/detecting-prompt-injection/) covers stronger approaches.

## The Agent Runner: Retry and Recovery

Calling the model is the easy part. The hard part is the dozen ways the call can fail. The agent runner wraps the call in a retry loop that classifies each error and applies a matching recovery strategy:

```mermaid
graph TD
    PROMPT[session.prompt] --> ERR{Error?}
    ERR -->|Context overflow| TRUNC[Truncate tool results]
    TRUNC --> COMPACT[Compact session]
    COMPACT --> RETRY[Retry]
    ERR -->|Rate limit| BACKOFF[Exponential backoff]
    BACKOFF --> RETRY
    ERR -->|Auth/Billing| ROTATE[Rotate to fallback model]
    ROTATE --> RETRY
    ERR -->|Timeout| SHORT_BACK[Short backoff, same key]
    SHORT_BACK --> RETRY
    ERR -->|Thinking level| DOWNGRADE[Downgrade thinking level]
    DOWNGRADE --> RETRY
    ERR -->|Format| FAIL[Fail immediately]
    RETRY --> PROMPT
```

```typescript
while (retries <= MAX_RETRIES) {
  try {
    await session.prompt(prompt);
    markKeySuccess(provider, modelId);
    return { text: responseText, compacted, tinyClawSession };
  } catch (error) {
    const reason: FailureReason = classifyFailoverReason(error);

    if (isContextOverflowError(error)) {
      // First: truncate oversized tool results (>30% of context)
      // Then: compact the full session
      // Both preserve conversation continuity
    }

    if (reason === "rate_limit") {
      // Exponential backoff: 1s → 2s → 4s (capped at 30s)
      markKeyFailed(provider, modelId, reason);
      await sleep(Math.min(1000 * Math.pow(2, retries), 30000));
    }

    if (reason === "auth" || reason === "billing") {
      // Mark key failed, try next model in fallback chain
      markKeyFailed(provider, modelId, reason);
      const next = resolveNextFallback(fallbackIdx, fallbackChain, config);
      if (next) { /* create new session with fallback model */ }
    }

    if (reason === "format") throw error; // Don't retry malformed requests
    retries++;
  }
}
```

### Error Classification

The classifier inspects both the HTTP status code and the error message text:

```typescript
export function classifyFailoverReason(error: unknown): FailureReason {
  const status = (error as any)?.status;
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();

  if (status === 402 || msg.includes("billing"))    return "billing";
  if (status === 429 || msg.includes("rate limit")) return "rate_limit";
  if (status === 401 || msg.includes("unauthorized")) return "auth";
  if (status === 408 || msg.includes("timeout"))    return "timeout";
  if (msg.includes("invalid_request"))              return "format";
  return "unknown";
}
```

Format errors (malformed requests) never retry, because they would fail every time. Timeouts retry the same key after a short backoff. Rate limits back off longer and rotate keys. Auth and billing failures rotate to a different model. This keeps the agent from burning credits or hammering a rate-limited endpoint.

### Auth Resilience: Multi-Key Rotation with Persistent Cooldowns

TinyClaw manages a pool of API keys per provider with round-robin selection, health tracking and persistent cooldowns:

```typescript
export function markKeyFailed(provider: string, key: string, reason: FailureReason): void {
  entry.failures++;
  entry.backoffUntil = Date.now() + computeBackoff(entry.failures, reason);
  // Persist to ~/.config/tinyclaw/auth-state.json
  saveCooldownState(state);
}

function computeBackoff(errorCount: number, reason: FailureReason): number {
  if (reason === "billing") {
    return Math.min(5 * 3600_000 * Math.pow(2, errorCount - 1), 24 * 3600_000);
    // 5hr → 10hr → 20hr → 24hr
  }
  return Math.min(60_000 * Math.pow(5, errorCount - 1), 3600_000);
  // 1min → 5min → 25min → 1hr
}
```

Cooldown state persists to disk, so a restarted process still knows which keys are cooling down. Billing failures get much longer backoffs than rate limits because they indicate a structural problem (an empty account), not a transient one.

## Session Management

Sessions hold conversation history across turns, stored as JSONL files on disk. They seem simple until the agent runs for weeks and file I/O starts going wrong.

### File Locking

A gateway server and a CLI running at the same time can both try to write the same session file. TinyClaw uses an advisory lock file created with `O_CREAT | O_EXCL`, which atomically fails if the file already exists:

```typescript
export async function acquireSessionLock(sessionFile: string, timeoutMs = 10000): Promise<void> {
  const lockPath = sessionFile + ".lock";
  const deadline = Date.now() + timeoutMs;
  let delay = 50;

  while (Date.now() < deadline) {
    try {
      const fd = fs.openSync(lockPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL);
      fs.writeSync(fd, JSON.stringify({ pid: process.pid, createdAt: Date.now() }));
      fs.closeSync(fd);
      return; // Lock acquired
    } catch (err: any) {
      if (err.code !== "EEXIST") throw err;
      // Check for stale locks (>30min or dead PID)
      const { pid, createdAt } = JSON.parse(fs.readFileSync(lockPath, "utf-8"));
      if (Date.now() - createdAt > 30 * 60 * 1000 || !isPidAlive(pid)) {
        fs.unlinkSync(lockPath); // Break stale lock
        continue;
      }
      await sleep(delay);
      delay = Math.min(delay * 2, 1000); // Exponential backoff
    }
  }
  throw new Error(`Failed to acquire session lock within ${timeoutMs}ms`);
}
```

The lock file stores the PID and a timestamp. Stale lock detection covers crashed processes (dead PID) and abandoned locks (older than 30 minutes). The same process can lock recursively through a reference count map.

### Crash Repair

If the process dies mid-write, the JSONL file ends in a corrupted line. On the next load, the repair function backs the file up and drops unparseable lines:

```typescript
export function repairSessionFileIfNeeded(sessionFile: string): void {
  const lines = fs.readFileSync(sessionFile, "utf-8").split("\n");
  const valid: string[] = [];
  let repaired = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { valid.push(line); continue; }
    try { JSON.parse(trimmed); valid.push(line); } catch {
      repaired = true; // Drop unparseable line
    }
  }

  if (repaired) {
    fs.copyFileSync(sessionFile, `${sessionFile}.bak-${process.pid}-${Date.now()}`);
    fs.writeFileSync(sessionFile + ".tmp", valid.join("\n"));
    fs.renameSync(sessionFile + ".tmp", sessionFile); // Atomic replace
  }
}
```

Writing to a temp file and renaming makes the repair atomic. If the process crashes during repair, the original file is untouched.

## The Security Engine

The agent can execute shell commands and is exposed to the internet, so every tool call goes through a 10-layer policy engine:

```typescript
export function evaluatePolicy(config: TinyClawConfig, ctx: PolicyContext): PolicyDecision {
  // Layer 1: Hardcoded deny (eval, exec_raw, system)
  if (ALWAYS_DENY.has(ctx.toolName)) return "deny";

  // Layer 2: Config deniedTools
  if (config.security?.deniedTools?.includes(ctx.toolName)) return "deny";

  // Layer 4: Per-agent tool allowlist
  if (ctx.agentId && agentDef?.tools && !agentDef.tools.includes(ctx.toolName)) return "deny";

  // Layer 6: Max tool calls per turn
  if (ctx.callCount >= config.security?.maxToolCallsPerTurn) return "deny";

  // Layer 3: Config elevatedTools → require confirmation
  if (config.security?.elevatedTools?.includes(ctx.toolName)) return "confirm";

  // Layer 7: Exec approval mode for bash/exec
  if (ctx.toolName === "bash" && mode === "interactive") return "confirm";

  // Layer 9: Global policy mode
  if (policyMode === "strict" && ELEVATED_BY_DEFAULT.has(ctx.toolName)) return "confirm";

  // Layer 10: Default allow
  return "allow";
}
```

Each layer short-circuits: the first match wins, and every deny check runs before any confirm check, which is why the layer numbers above are out of order. If the elevated-tool check ran first, a tool that is elevated globally but missing from an agent's allowlist would get a confirmation prompt instead of a denial. Evaluating denies first means config can never override a hardcoded deny, and per-agent restrictions always win over global ones.

### SSRF Protection

The web fetch tool takes arbitrary URLs, so an attacker can point it at cloud metadata endpoints or internal services. The SSRF guard blocks private IPs, cloud metadata endpoints and non-HTTP protocols. It checks the resolved address, not the hostname string:

```typescript
import { lookup } from "node:dns/promises";

export async function ssrfCheck(url: string, config: TinyClawConfig): Promise<{ allowed: boolean; reason?: string }> {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol))
    return { allowed: false, reason: `Blocked: protocol ${parsed.protocol}` };
  if (parsed.hostname.includes("metadata.google"))
    return { allowed: false, reason: `Blocked: cloud metadata endpoint` };
  // A public-looking hostname can resolve to 10.0.0.5 or 169.254.169.254
  const addrs = await lookup(parsed.hostname, { all: true });
  if (addrs.some((a) => isPrivateIP(a.address)))
    return { allowed: false, reason: `Blocked: ${parsed.hostname} resolves to a private IP` };
  return { allowed: true };
}
```

A string-only check is easy to bypass: register a domain that resolves to an internal IP, or serve a 302 redirect to `169.254.169.254`. So run the check on every redirect hop, and have the fetch connect to the address you validated, so a DNS rebind between the check and the request cannot swap it. Network-level egress filtering, covered in [Sandboxing Agent Tool Execution](/writing/sandboxing-agent-tool-execution/), is the stronger backstop.

### Exec Approval with Auto-Allowlist

Shell commands from channel sessions can require interactive approval. After 3 approvals of the exact same command, it is auto-allowed:

```typescript
export function trackApproval(command: string): void {
  // Key on the full command, not a prefix: approving "npm install" three times
  // must not pre-approve "npm install some-other-package" or "rm -rf <anything>"
  const key = command.trim();
  if (NEVER_AUTO_ALLOW.some((p) => key.startsWith(p))) return; // rm, sudo, curl ... | sh, git push --force
  const entry = getEntry(key);
  entry.approvalCount++;
  if (entry.approvalCount >= AUTO_ALLOW_THRESHOLD) {
    entry.autoAllowed = true;
  }
  saveAllowlist(); // Persists to exec-allowlist.json
}
```

The fourth identical `npm test` runs automatically, a new command with the same first two words still asks, and destructive commands always ask. Keying on a prefix would turn three harmless approvals into a blanket pass for anything that starts the same way.

## The Gateway: HTTP + WebSocket Server

The gateway is a Node.js HTTP server that hosts several protocols at once:

- **WebSocket** with JSON-RPC 2.0 framing (23 RPC methods)
- **OpenAI-compatible REST API** (`/v1/chat/completions`, `/v1/models`)
- **Channel webhooks** (WhatsApp, Telegram)
- **Generic webhook** with Bearer token auth
- **WebChat UI** served at `/` (self-contained HTML page)

```typescript
export async function startGateway(config: TinyClawConfig): Promise<GatewayContext> {
  const server = http.createServer(async (req, res) => {
    // Route: WhatsApp webhook → channel handler
    // Route: Telegram webhook → channel handler
    // Route: Generic webhook → dispatch
    // Route: Plugin HTTP handlers → plugin handler
    // Route: Everything else → HTTP API (OpenAI-compatible + health + WebChat)
  });

  const wss = new WebSocketServer({ server });
  wss.on("connection", (ws) => {
    ws.on("message", async (data) => {
      const rpc = JSON.parse(data.toString());
      const result = await handleRpcMethod(rpc.method, rpc.params, config, ctx);
      ws.send(JSON.stringify({ jsonrpc: "2.0", id: rpc.id, result }));
    });
  });

  server.listen(port, host);
}
```

The WebSocket layer frames messages as JSON-RPC 2.0: each request has a `method`, `params` and `id`, and each response carries the same `id` with a `result` or an `error`. The 23 operations include `chat.send`, `chat.stream`, `sessions.list`, `memory.search`, `cron.add` and `exec.approve`.

### Broadcast Events

The gateway broadcasts 17 event types to all connected WebSocket clients, so a WebChat client sees tool executions, session compactions, channel connects and disconnects, and config reloads as they happen:

```typescript
type BroadcastEvent =
  | "chat.message" | "chat.stream" | "chat.complete" | "chat.error"
  | "session.start" | "session.end" | "session.compact"
  | "tool.start" | "tool.end"
  | "channel.connect" | "channel.disconnect" | "channel.message"
  | "config.reload" | "health.heartbeat"
  | "approval.request" | "approval.resolve"
  | "system.shutdown";
```

### Config Hot-Reload

The gateway watches its config file and applies changes without a restart:

```typescript
const watcher = startConfigWatcher(configPath, async () => {
  const newConfig = loadConfig();
  const changed = diffConfig(ctx.config, newConfig);
  if (requiresRestart(changed)) {
    log.warn("Config change requires restart: " + changed.join(", "));
  }
  ctx.config = newConfig;
  broadcast(ctx, "config.reload", { changed });
});
```

Changes to channels, hooks, and cron are applied immediately. Changes to `gateway.*` or `plugins.*` log a restart warning because they affect the server lifecycle.

## Channel Adapters

WhatsApp, Telegram, Discord and Slack are each implemented as a channel adapter behind a common interface:

```typescript
export interface ChannelAdapter {
  sendText(peerId: string, text: string, accountId?: string): Promise<void>;
  sendTyping?(peerId: string): Promise<void>;
  sendReadReceipt?(messageId: string): Promise<void>;
  sendReaction?(messageId: string, emoji: string): Promise<void>;
}
```

The pipeline does not know which channel it is talking to. It calls `adapter.sendText()`, and the adapter translates to the platform API: the WhatsApp Cloud API, grammY for Telegram, discord.js for Discord, Bolt for Slack.

### Block Streaming with Channel-Aware Limits

Each platform has its own message length limit, and the coalescer chunks responses to fit:

| Platform | Max chars |
|----------|-----------|
| WhatsApp | 4,096 |
| Discord | 2,000 |
| Telegram | 4,096 |

The chunker splits at paragraph boundaries first, then sentences, then newlines, and hard-splits as a last resort. It tracks fenced code blocks and never splits inside one.

### DM Pairing

When pairing is enabled, unknown senders on any channel receive a pairing code instead of an AI response:

```text
Access requires pairing.

Your pairing code: ABCD1234

Ask the admin to run:
tinyclaw pair approve ABCD1234

Code expires in 1 hour.
```

The admin approves from the CLI and the sender is added to the allowlist. This stops strangers from spending the agent's API credits.

## Memory: Hybrid Search

Memory uses SQLite with FTS5 full-text search and optional vector search (sqlite-vec with OpenAI embeddings). Queries run both searches and merge the results with weighted scoring:

```typescript
// Hybrid scoring: 0.7 cosine similarity + 0.3 BM25
// BM25 is unbounded, so it is min-max normalized to 0-1 across the candidates first
const COSINE_WEIGHT = 0.7;
const BM25_WEIGHT = 0.3;
```

The normalization matters: raw BM25 scores are unbounded while cosine similarity sits between -1 and 1, so without it the weights do not mean what they say. BM25 (the ranking function FTS5 provides) is good at exact keyword matches. Cosine similarity on embeddings captures semantic relationships. Together they handle both "find the message where I mentioned the database password" (keyword) and "what did we discuss about authentication" (semantic). [Agent Memory Architectures](/writing/agent-memory-architectures/) covers the wider design space.

The database runs in WAL mode so reads can proceed during writes, and triggers keep the FTS5 index in sync:

```sql
CREATE TABLE memories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content TEXT NOT NULL,
  embedding BLOB,
  created_at INTEGER DEFAULT (unixepoch()),
  tags TEXT DEFAULT '[]'
);
CREATE VIRTUAL TABLE memories_fts USING fts5(content, content=memories, content_rowid=id);
```

## The Config System

Almost every behavior is config-driven. The config schema is defined with Zod, which gives runtime validation and TypeScript type inference from one definition:

```typescript
export const TinyClawConfigSchema = z.object({
  agent: AgentSchema.optional(),
  gateway: GatewaySchema.optional(),
  channels: ChannelsSchema.optional(),
  security: SecuritySchema.optional(),
  memory: MemorySchema.optional(),
  plugins: PluginsSchema.optional(),
  pipeline: PipelineSchema.optional(),
  // ... 18 top-level sections
});

export type TinyClawConfig = z.infer<typeof TinyClawConfigSchema>;
```

All config types in the codebase are inferred from the Zod schema, so a new field is typed everywhere as soon as it is added. Invalid config produces a structured error with the exact path and expected type.

Config lives at `~/.config/tinyclaw/config.json5` (JSON5 allows comments and trailing commas). Environment variables override the file:

```bash
TINYCLAW_MODEL=openai/gpt-4o
TINYCLAW_PORT=3000
ANTHROPIC_API_KEY=sk-ant-...
```

## Model Resolution: Aliases, Fallbacks, and Local Providers

TinyClaw auto-detects local model providers by name:

```typescript
const LOCAL_PROVIDERS: Record<string, { baseUrl: string }> = {
  ollama:   { baseUrl: "http://127.0.0.1:11434/v1" },
  lmstudio: { baseUrl: "http://127.0.0.1:1234/v1" },
  vllm:     { baseUrl: "http://127.0.0.1:8000/v1" },
  litellm:  { baseUrl: "http://127.0.0.1:4000/v1" },
};
```

Set `"provider": "ollama"` and no base URL is needed. Model aliases let users type `sonnet` instead of `anthropic/claude-sonnet-5-5`. Fallback chains define what happens when the primary model fails:

```json
{
  "agent": {
    "provider": "anthropic",
    "model": "claude-sonnet-5-5",
    "fallbacks": ["openai/gpt-4o", "ollama/llama3.1"]
  }
}
```

If Claude fails with an auth error, TinyClaw creates a new session with GPT-4o. If that fails too, it falls back to a local Ollama model.

## Plugins and Skills

### Plugin System

Plugins register via a typed API with 10 registration methods:

```typescript
export default function init(api: TinyClawPluginApi) {
  api.registerTool(/* AgentTool */);
  api.registerHook("message_inbound", handler);
  api.registerChannel(/* ChannelDef */);
  api.registerHttpRoute("/my-endpoint", "POST", handler);
  api.registerService("my-service", startFn, stopFn);
}
```

Plugins are discovered from 4 origins: bundled, config-specified, the user directory (`~/.config/tinyclaw/plugins/`) and the workspace (`.tinyclaw/plugins/`). A plugin can add tools, hooks, channels, HTTP routes and background services.

### Skills

Skills are Markdown files that become slash commands. A `.md` file in the skills directory becomes `/skillname`:

```markdown
---
description: Summarize a pull request
tags: [git, review]
---

Review the pull request and provide:
1. A one-paragraph summary
2. Key changes
3. Potential issues
```

When a user types `/summarize-pr #123`, the skill content is injected as context. The agent sees the instructions and the user's arguments and carries them out with its tools.

## Hook System: Transform and Abort

Hooks run at 14 pipeline events (boot, shutdown, pre_run, post_run, message_inbound, message_outbound and others). A hook can observe, transform data, or abort the pipeline:

```typescript
export async function runHooks(event: string, data: Record<string, unknown>): Promise<HookResult | void> {
  const matching = hooks.filter(h => h.event === event || h.event === "*");
  for (const hook of matching) {
    const result = await Promise.race([
      hook.handler(event, data),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
    ]);
    if (result?.abort) return result;       // Stop pipeline
    if (result?.transform) Object.assign(data, result.transform); // Modify data
  }
}
```

Hooks run sequentially by priority, and each sees the transforms of the ones before it. A 5-second timeout stops a hung hook from blocking the pipeline.

## System Prompt Assembly

The system prompt is assembled from 18 sections, depending on what is enabled in config:

1. **Identity**: agent name, emoji, agent ID
2. **Available tools**: dynamically generated from registered tools
3. **Tool usage guidelines**: read-before-write, prefer edits over creates
4. **Safety constraints**: no self-preservation, no power-seeking
5. **Workspace**: working directory path
6. **Runtime**: OS, arch, Node version, model, thinking level
7. **Security policy**: tool policy mode, exec approval, SSRF status
8. **Memory instructions**: if memory is enabled
9. **Browser instructions**: if browser is enabled
10. **Cron instructions**: if cron is enabled
11. **TTS instructions**: if TTS is enabled
12. **Channel context**: connected messaging channels
13. **Multi-agent info**: if multiple agents configured
14. **Skills summary**: available slash commands
15. **Directives**: `++think`, `++model`, `++exec`
16. **Commands**: `/new`, `/compact`, `/model`
17. **Group chat context**: if responding in a group
18. **Bootstrap content**: SOUL.md, AGENTS.md, or other project files

Bootstrap files are loaded from the workspace root in priority order: `SOUL.md` → `IDENTITY.md` → `USER.md` → `TOOLS.md` → `TINYCLAW.md` → `CLAUDE.md` → `AGENTS.md` → `BOOTSTRAP.md`. `SOUL.md` is prepended with "Embody the persona and tone described below" to establish personality.

## Design Patterns

**Monolithic files.** Each subsystem lives in one file: types, implementation and exports together. The pipeline is one file, the security engine is one file, the hook system is one file. A subsystem can be read top to bottom, at the cost of larger files.

**Lazy imports.** Heavy dependencies (gateway, channels, TUI, plugins) use `await import()` so the CLI stays fast. Running `tinyclaw "Hello"` does not load discord.js or grammY.

**Config-driven behavior.** Almost everything is a config toggle. Injection detection is on by default. Docker sandboxing and multi-agent routing are enabled in config. Adding a feature is often a new schema field and a check in the pipeline.

**One state directory.** Sessions, memory, auth state, exec allowlists and plugin data all live under `~/.config/tinyclaw/`, through helpers in `config/paths.ts`.

Of these, the single pipeline matters most. One dispatch function that every message passes through is what makes dedup, security and processing consistent across sources. [Anatomy of an Agent Loop](/writing/anatomy-of-an-agent-loop/) strips the same system down to the core loop.

## Running It

[TinyClaw is on GitHub](https://github.com/chasedovey/tinyclaw). Each subsystem is a single file that can be read independently.

```bash
git clone https://github.com/chasedovey/tinyclaw.git
cd tinyclaw && npm install
export ANTHROPIC_API_KEY=sk-ant-...
npx tinyclaw "What is 2+2?"
```
