---
title: "Anatomy of an Agent Loop"
description: "Building an AI coding agent from scratch in Python: the core loop, a tool registry, state, guardrails and error recovery."
date: 2026-03-15
---
The difference between a chatbot and an agent is one `while` loop.

A chatbot takes a message, calls the model, and returns the response. An agent takes a message, calls the model, **executes whatever tools the model asks for**, feeds the results back, and lets the model keep going until it decides the task is done. That inner loop is what turns a text generator into something that can read files, run commands and modify code.

After building [TinyClaw](/writing/building-an-ai-agent-platform-from-scratch/) and studying implementations like [nanodeepagent](https://github.com/chrispangg/nanodeepagent), I found the core pattern fits in a single file. The complexity in production agents comes from hardening it (retries, security, streaming, persistence), not from the pattern itself.

## The Core Loop

```mermaid
graph TD
    A[User Input] --> B[Append to conversation history]
    B --> C[Call LLM with tools + history]
    C --> D{Response has tool calls?}
    D -->|Yes| E[Execute each tool]
    E --> F[Append assistant message + tool results to history]
    F --> C
    D -->|No| G[Return text response to user]
```

As a Python sketch, with the helpers left undefined for now:

```python
def agent_loop(user_message: str, history: list, tools: dict) -> str:
    history.append({"role": "user", "content": user_message})

    while True:
        response = call_model(history, tools)
        tool_calls = extract_tool_calls(response)

        history.append({"role": "assistant", "content": response.content})

        if not tool_calls:
            return extract_text(response)

        results = [execute_tool(tools, tc) for tc in tool_calls]
        history.append({"role": "user", "content": results})
```

Claude Code, Cursor and Copilot's agent mode all run some version of this loop. The rest of this article fills in each piece against Anthropic's Messages API, where the model asks for tools with `tool_use` content blocks and the results go back as `tool_result` blocks in a `user` message. Other providers use different shapes for the same idea. OpenAI's Chat Completions API, for example, puts `tool_calls` on the assistant message and takes each result as a separate message with role `tool`.

## Building the Tool Registry

The tool registry maps tool names to an implementation and a schema:

```python
import json
import subprocess
from pathlib import Path

def tool_read(path: str, offset: int = 0, limit: int | None = None) -> str:
    """Read a file and return contents with line numbers."""
    text = Path(path).read_text()
    lines = text.splitlines()
    end = offset + limit if limit else len(lines)
    numbered = [f"{i+1:4}| {line}" for i, line in enumerate(lines[offset:end], start=offset)]
    return "\n".join(numbered)

def tool_write(path: str, content: str) -> str:
    """Create or overwrite a file."""
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(content)
    return "ok"

def tool_edit(path: str, old: str, new: str) -> str:
    """Replace a string in a file. Fails if the string isn't found or is ambiguous."""
    text = Path(path).read_text()
    if old not in text:
        return "error: string not found in file"
    if text.count(old) > 1:
        return f"error: string appears {text.count(old)} times, must be unique"
    Path(path).write_text(text.replace(old, new, 1))
    return "ok"

def tool_bash(cmd: str) -> str:
    """Run a shell command and return stdout + stderr."""
    try:
        result = subprocess.run(
            cmd, shell=True, capture_output=True, text=True, timeout=30
        )
        output = (result.stdout + result.stderr).strip()
        return output if output else "(no output)"
    except subprocess.TimeoutExpired:
        return "error: command timed out after 30s"

def tool_grep(pattern: str, path: str = ".") -> str:
    """Search files for a regex pattern."""
    try:
        result = subprocess.run(
            ["grep", "-rnE", "--include=*.py", "--include=*.ts",
             "--include=*.js", "--include=*.md", "-e", pattern, path],
            capture_output=True, text=True, timeout=10
        )
        lines = result.stdout.strip().splitlines()[:50]
        return "\n".join(lines) if lines else "no matches"
    except subprocess.TimeoutExpired:
        return "error: search timed out"
```

Each tool follows the same contract: **take arguments, return a string**. Expected failures come back as strings, not exceptions. The model reads the error message, works out what went wrong, and adapts. An uncaught exception would crash the loop.

### The Schema

The model needs to know what tools exist and how to call them. The schemas sit next to the implementations:

```python
TOOLS = {
    "read": {
        "fn": tool_read,
        "schema": {
            "name": "read",
            "description": "Read a file and return its contents with line numbers.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "path": {"type": "string", "description": "File path to read"},
                    "offset": {"type": "integer", "description": "Starting line (0-indexed)", "default": 0},
                    "limit": {"type": "integer", "description": "Max lines to return"},
                },
                "required": ["path"],
            },
        },
    },
    "write": {
        "fn": tool_write,
        "schema": {
            "name": "write",
            "description": "Create or overwrite a file with the given content.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "path": {"type": "string", "description": "File path to write"},
                    "content": {"type": "string", "description": "File content"},
                },
                "required": ["path", "content"],
            },
        },
    },
    "edit": {
        "fn": tool_edit,
        "schema": {
            "name": "edit",
            "description": "Find and replace a unique string in a file. The old string must appear exactly once.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "path": {"type": "string", "description": "File path to edit"},
                    "old": {"type": "string", "description": "Exact string to find"},
                    "new": {"type": "string", "description": "Replacement string"},
                },
                "required": ["path", "old", "new"],
            },
        },
    },
    "bash": {
        "fn": tool_bash,
        "schema": {
            "name": "bash",
            "description": "Run a shell command and return stdout and stderr. Times out after 30 seconds.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "cmd": {"type": "string", "description": "Shell command to execute"},
                },
                "required": ["cmd"],
            },
        },
    },
    "grep": {
        "fn": tool_grep,
        "schema": {
            "name": "grep",
            "description": "Search files for a regex pattern. Returns matching lines with file paths and line numbers.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "pattern": {"type": "string", "description": "Regex pattern to search for"},
                    "path": {"type": "string", "description": "Directory to search in", "default": "."},
                },
                "required": ["pattern"],
            },
        },
    },
}
```

The descriptions are what the model reads to choose a tool. Vague descriptions lead to wrong tool selection. Precise ones, like "The old string must appear exactly once" for `edit`, help the model get the call right the first time.

## State Management

An agent tracks more than the conversation. This class holds everything the loop needs:

```python
from dataclasses import dataclass, field
from time import time

@dataclass
class AgentState:
    history: list = field(default_factory=list)
    iterations: int = 0
    tool_calls_total: int = 0
    tokens_used: int = 0
    start_time: float = field(default_factory=time)
    max_iterations: int = 50
    max_tokens: int = 200_000

    def add_user(self, content):
        self.history.append({"role": "user", "content": content})

    def add_assistant(self, content):
        self.history.append({"role": "assistant", "content": content})

    def add_tool_results(self, results: list):
        self.history.append({"role": "user", "content": results})

    def should_stop(self) -> str | None:
        if self.iterations >= self.max_iterations:
            return f"Hit max iterations ({self.max_iterations})"
        if self.tokens_used >= self.max_tokens:
            return f"Hit token budget ({self.max_tokens:,})"
        return None
```

Two guardrails:

**Max iterations** stops runaway loops. Without it, a model that keeps calling tools in a cycle (read, edit, read, edit) runs forever. Fifty model calls per task is generous. If the model hasn't finished by then, something is wrong.

**Token budget** caps cost. Every API call sends the full conversation history, so a long session with many tool calls accumulates tokens fast. Tracking cumulative usage across the session and stopping at a budget keeps costs predictable.

## Calling the Model

The API call sends the conversation history and tool definitions and returns the model's response:

```python
import httpx

API_URL = "https://api.anthropic.com/v1/messages"

def call_model(state: AgentState, tools: dict, api_key: str) -> dict:
    tool_schemas = [t["schema"] for t in tools.values()]

    response = httpx.post(
        API_URL,
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        },
        json={
            "model": "claude-sonnet-5-5",
            "max_tokens": 8192,
            "system": f"You are a coding assistant. Working directory: {Path.cwd()}",
            "messages": state.history,
            "tools": tool_schemas,
        },
        timeout=120,
    )
    response.raise_for_status()
    data = response.json()

    # Track token usage
    usage = data.get("usage", {})
    state.tokens_used += usage.get("input_tokens", 0) + usage.get("output_tokens", 0)

    return data
```

The response has a `content` array of `text` and `tool_use` blocks, plus a `stop_reason`. The main values:

- `"end_turn"`: the model finished its response
- `"tool_use"`: the model wants to use tools and is waiting for results
- `"max_tokens"`: the model hit the output limit mid-response

## Executing Tool Calls

When the model returns `tool_use` blocks, execute each one and package the results:

```python
def execute_tool_calls(response: dict, tools: dict, state: AgentState) -> list:
    results = []
    for block in response["content"]:
        if block["type"] != "tool_use":
            continue

        name = block["name"]
        args = block["input"]
        tool_id = block["id"]
        state.tool_calls_total += 1

        print(f"  > {name}({next(iter(args.values()), '')!s:.60})")

        if name not in tools:
            output = f"error: unknown tool '{name}'"
        else:
            try:
                output = tools[name]["fn"](**args)
            except Exception as e:
                output = f"error: {e}"

        # Truncate massive outputs to protect the context window
        if len(output) > 30_000:
            output = output[:30_000] + "\n\n[truncated]"

        results.append({
            "type": "tool_result",
            "tool_use_id": tool_id,
            "content": output,
        })

        preview = output.splitlines()[0][:80] if output else "(empty)"
        print(f"    {preview}")

    return results
```

Three details:

**Output truncation.** A single `grep` or `bash` call can return megabytes of text, enough to fill the context window in one turn. Truncating to 30K characters stops one tool result from crowding out the rest of the conversation.

**Exception catching.** Tools return error strings for the failures they expect, but a missing file, a permissions error or a bad argument name from the model still raises. The `try/except` turns those into strings the model can read.

**Tool ID matching.** Each `tool_use` block has a unique `id`, and each `tool_result` must reference it so the model knows which call the result belongs to. Every `tool_use` in an assistant message needs a matching `tool_result` in the next user message, or the API rejects the request.

## The Complete Agent

```python
import os, sys
from pathlib import Path

def run_agent(user_input: str, state: AgentState, tools: dict, api_key: str) -> str:
    state.add_user(user_input)
    state.iterations = 0  # the iteration cap is per task; the token budget is per session

    while True:
        # Check guardrails
        stop_reason = state.should_stop()
        if stop_reason:
            message = f"[Agent stopped: {stop_reason}]"
            print(message)
            return message

        # Call the model
        response = call_model(state, tools, api_key)
        state.iterations += 1

        # Extract text for display
        for block in response["content"]:
            if block["type"] == "text" and block["text"].strip():
                print(f"\n{block['text']}")

        # Execute tool calls
        tool_results = execute_tool_calls(response, tools, state)

        # Add assistant response to history
        state.add_assistant(response["content"])

        # If no tools were called, the model is done
        if not tool_results:
            text_parts = [b["text"] for b in response["content"] if b["type"] == "text"]
            return "\n".join(text_parts)

        # Feed results back and continue the loop
        state.add_tool_results(tool_results)


def main():
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        print("Set ANTHROPIC_API_KEY environment variable")
        sys.exit(1)

    state = AgentState()
    print(f"Agent ready | {Path.cwd()} | type 'exit' to quit\n")

    while True:
        try:
            user_input = input("> ").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if not user_input:
            continue
        if user_input in ("exit", "/q"):
            break
        if user_input == "/clear":
            state = AgentState()
            print("Session cleared.\n")
            continue

        try:
            run_agent(user_input, state, TOOLS, api_key)
        except Exception as e:
            print(f"Error: {e}")
        print()


if __name__ == "__main__":
    main()
```

The loop keys off the presence of `tool_use` blocks, not `stop_reason`. The assistant message is appended to history exactly as returned, including any blocks the loop does not recognise, which is what the API expects on the next call.

## What Happens at Runtime

Given "Add a docstring to every function in utils.py", the agent does something like this:

```mermaid
sequenceDiagram
    participant U as User
    participant L as Agent Loop
    participant M as Claude
    participant T as Tools

    U->>L: "Add a docstring to every function in utils.py"

    L->>M: Call 1 (user message + tool schemas)
    M->>L: tool_use: read({path: "utils.py"})
    L->>T: read("utils.py")
    T->>L: "   1| def parse(text):..."

    L->>M: Call 2 (history + tool result)
    M->>L: tool_use: edit({path: "utils.py", old: "def parse(text):", new: "def parse(text):\n    \"\"\"Parse input text...\"\"\" "})
    L->>T: edit(...)
    T->>L: "ok"

    L->>M: Call 3 (history + tool result)
    M->>L: tool_use: edit({path: "utils.py", old: "def validate(data):", new: "def validate(data):\n    \"\"\"Validate input data...\"\"\" "})
    L->>T: edit(...)
    T->>L: "ok"

    L->>M: Call 4 (history + tool result)
    M->>L: tool_use: read({path: "utils.py"})
    L->>T: read("utils.py")
    T->>L: "   1| def parse(text):\n   2|     \"\"\"Parse input text...\"\"\""

    L->>M: Call 5 (history + tool result)
    M->>L: text: "Done. I've added docstrings to all 2 functions in utils.py."
    Note over L: No tool_use blocks so the loop exits

    L->>U: "Done. I've added docstrings to all 2 functions..."
```

Five API calls, four tool executions, no human intervention. The model chose the plan (read, edit each function, verify), executed it, and reported back.

## The Conversation History

After that task, the history looks like this:

```python
[
    {"role": "user", "content": "Add a docstring to every function in utils.py"},

    {"role": "assistant", "content": [          # Call 1 response
        {"type": "tool_use", "id": "t1", "name": "read", "input": {"path": "utils.py"}}
    ]},
    {"role": "user", "content": [               # Tool result
        {"type": "tool_result", "tool_use_id": "t1", "content": "   1| def parse(text):..."}
    ]},

    {"role": "assistant", "content": [          # Call 2 response
        {"type": "text", "text": "I see two functions. I'll add docstrings to each."},
        {"type": "tool_use", "id": "t2", "name": "edit", "input": {"path": "...", "old": "...", "new": "..."}}
    ]},
    {"role": "user", "content": [
        {"type": "tool_result", "tool_use_id": "t2", "content": "ok"}
    ]},

    # ... more turns ...

    {"role": "assistant", "content": [          # Final response (text only)
        {"type": "text", "text": "Done. I've added docstrings to all 2 functions in utils.py."}
    ]},
]
```

Tool results go back with role `user`, as `tool_result` blocks. When the model makes several tool calls in one response, all their results go in one user message.

Every API call sends the **full history**. The model sees every previous tool call and result, which is how it chains operations: it knows what it read, what it changed and what it verified. The conversation array is the agent's memory, and managing it is the main scaling problem. A long session fills the context window, and eventually older turns have to be truncated or summarized. [Agent Memory Architectures](/writing/agent-memory-architectures/) covers the options.

## Why This Pattern Works

The loop works because of what it leaves out.

**No decision tree.** The code has no `if task == "add docstrings": read(); edit(); verify()`. The model decides the plan at runtime from the request and the tool results it sees. The same loop handles "fix this bug", "add a feature", "refactor this module" and "explain this code".

**No explicit error recovery.** When `edit` returns `"error: string not found in file"`, the model reads that, reads the file again, and retries with the correct text. Recovery falls out of the loop. Nothing in the code programs it.

**No fixed step count.** Simple tasks finish in one turn. Complex ones take ten or more. The loop runs until the model responds without tool calls.

## From Here to Production

Production agents add hardening around the same loop:

| Concern | This agent | Production agent |
|---------|-----------|-----------------|
| Loop termination | Max iterations + token budget | Same, plus time limits and cost caps |
| Error handling | Try/except returns error string | Error classification, retries, model fallbacks |
| Context management | Full history every call | Compaction, summarization, sliding window |
| Security | None | Tool policy engine, sandboxing, SSRF protection |
| Output | Print to terminal | SSE streaming, WebSocket events |
| Persistence | In-memory only | Session files, crash recovery, file locking |
| Tools | Sequential execution | Parallel execution of independent calls |

This agent runs `bash` with `shell=True` and no restrictions, so only run it in a directory and on a machine you are willing to let a model modify. [Sandboxing Agent Tool Execution](/writing/sandboxing-agent-tool-execution/) covers the security row. [Building an AI Agent Platform](/writing/building-an-ai-agent-platform-from-scratch/) covers most of the rest.

The core pattern (call model, execute tools, feed results back, repeat) is the same in all of them. The agent here is about 300 lines of Python with one dependency, an HTTP client. Streaming, security, persistence and retry logic are additions to the loop, not replacements for it.
