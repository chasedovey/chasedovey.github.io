---
title: "Building Effective Agents in Practice"
description: "The workflow and agent patterns from Anthropic's 'Building Effective Agents', what each looks like in practice, and how to choose the simplest one that works."
date: 2026-06-05
---
In [Anatomy of an Agent Loop](/writing/anatomy-of-an-agent-loop/) I built the bare mechanism: call the model, run the tools it asks for, feed the results back, repeat. That loop is the most autonomous end of a spectrum. Most systems that ship and stay reliable sit closer to the other end, where the control flow is mostly fixed and the model fills in the hard parts.

Anthropic's [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) (December 2024) draws the line: workflows are systems where LLMs and tools are orchestrated through predefined code paths, and agents are systems where LLMs dynamically direct their own processes and tool usage. The essay calls both "agentic systems." They are not the same thing, and confusing them is how you end up with a fragile, unpredictable system doing a job a simple chain would have done reliably. The essay describes five workflow patterns and then the autonomous agent. Below are all six, from simplest to most autonomous, and when each earns its complexity.

## Workflows Versus Agents

The most useful design principle here is the essay's: find the simplest solution that works, and add complexity only when it measurably improves outcomes. Sometimes that means no agentic system at all, just a single well-prompted call with retrieval. Autonomy buys flexibility and costs predictability, latency, and money. A workflow with fixed steps is easier to test, cheaper to run, and easier to debug than a model improvising its own path.

So the question for any task is how much can be fixed code and how little needs to be left to the model. The patterns below are points on that gradient.

## The Building Block: The Augmented LLM

Every pattern is composed of the same unit: a model augmented with retrieval, tools, and memory. Get this unit clean (a clear tool interface, well-described tools, scoped memory) and the patterns are ways of wiring units together.

```mermaid
graph LR
    IN[Input] --> LLM[Augmented LLM]
    LLM --> RET[(Retrieval)]
    LLM --> TOOL[Tools]
    LLM --> MEM[(Memory)]
    LLM --> OUT[Output]
```

## Pattern 1: Prompt Chaining

Decompose a task into a fixed sequence of steps, each a model call that works on the output of the previous one, with optional programmatic gates between them.

```mermaid
graph LR
    IN[Input] --> S1[Step 1] --> G{Gate} -->|pass| S2[Step 2] --> S3[Step 3] --> OUT[Output]
    G -->|fail| FIX[Correct / exit]
```

Use it when the task splits cleanly into subtasks you know in advance: outline, then draft, then polish; or extract, then validate, then format. The gate checks the intermediate result in code and bails early if it is wrong. Chaining trades latency for accuracy, because each step is a simpler problem than the whole.

## Pattern 2: Routing

Classify the input, then dispatch to a specialized handler.

```mermaid
graph TD
    IN[Input] --> R[Router: classify]
    R -->|billing| H1[Billing handler]
    R -->|technical| H2[Tech handler]
    R -->|refund| H3[Refund handler]
```

Use routing when inputs fall into distinct categories that are better served by different prompts, tools, or models. The router can send easy cases to a small, cheap model and hard ones to a more capable model. The win is separation of concerns: each handler stays simple because it handles one kind of input, and you can tune them independently.

## Pattern 3: Parallelization

Run multiple model calls at once and aggregate the results in code. There are two variants. Sectioning splits a task into independent subtasks that run concurrently. Voting runs the same task several times to get diverse outputs.

```mermaid
graph TD
    IN[Input] --> A[Subtask A]
    IN --> B[Subtask B]
    IN --> C[Subtask C]
    A --> AGG[Aggregate]
    B --> AGG
    C --> AGG --> OUT[Output]
```

Sectioning is for independent work: evaluate a document against five criteria in parallel rather than asking for all five in one overloaded prompt. Voting is for multiple looks at the same hard question, such as several independent passes flagging whether code is vulnerable, where you trust the aggregate more than any single pass. The cost is more calls. The benefit is speed and focus for sectioning, and confidence for voting.

## Pattern 4: Orchestrator-Workers

When you cannot predict the subtasks in advance, let a model decide them. An orchestrator breaks the task into pieces at runtime, delegates each to a worker, and synthesizes the results.

```mermaid
graph TD
    IN[Task] --> ORCH[Orchestrator: decompose]
    ORCH --> W1[Worker 1]
    ORCH --> W2[Worker 2]
    ORCH --> W3[Worker N]
    W1 --> SYN[Synthesize]
    W2 --> SYN
    W3 --> SYN --> OUT[Result]
```

This fits tasks like "make this change across the codebase," where the number and nature of the subtasks depend on the input and cannot be hardcoded. The difference from parallelization is that the model determines the subtasks, not you. The essay still classes it as a workflow, because the decompose, delegate, synthesize shape is fixed. It is harder to predict and test than the earlier patterns, so use it when the dynamism is required.

## Pattern 5: Evaluator-Optimizer

One call generates a result, a second evaluates it against criteria and gives feedback, and the loop repeats until it passes.

```mermaid
graph LR
    IN[Input] --> GEN[Generate]
    GEN --> EVAL{Evaluator}
    EVAL -->|needs work + feedback| GEN
    EVAL -->|good enough| OUT[Output]
```

This works when you have clear evaluation criteria and iteration measurably helps: literary translation, complex search, code that must pass tests. The evaluator's feedback goes into the next generation, the way an editor's notes improve a draft. The trap is looping forever or chasing a moving target, so cap the iterations and make the pass condition concrete.

## When to Go Fully Agentic

The autonomous loop from [Anatomy of an Agent Loop](/writing/anatomy-of-an-agent-loop/) is the right tool when the path cannot be predicted: open-ended tasks, an unknown number of steps, and a need for the model to adapt to what it finds. Coding agents are the canonical example, because the plan emerges from the code the agent reads.

The model controls the plan, so you cannot enumerate the paths in advance, so safety has to come from containment rather than control flow. That is why [sandboxing](/writing/sandboxing-agent-tool-execution/), stopping conditions such as a step limit, and human checkpoints matter. When you give up control over what the agent will do, you compensate with hard limits on what it can do.

## Choosing a Pattern

| Task shape | Pattern |
|------------|---------|
| Fixed, decomposable steps | Prompt chaining |
| Distinct input categories | Routing |
| Independent subtasks, or need consensus | Parallelization |
| Subtasks unknown until runtime | Orchestrator-workers |
| Clear criteria, iteration helps | Evaluator-optimizer |
| Open-ended, unpredictable path | Autonomous agent loop |

Five of the six are workflows. In my view most production "AI agents" are, and should be, workflows with a model in the loop. Autonomy is the exception you reach for when the task demands it.

The skill is building the least autonomous system that still solves the problem, then proving it does.
