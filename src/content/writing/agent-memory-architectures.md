---
title: "Agent Memory Architectures"
description: "How to give an agent memory that outlasts the context window: working, episodic and semantic memory, write-time fact extraction, and hybrid retrieval."
date: 2026-06-05
---
In [Anatomy of an Agent Loop](/writing/anatomy-of-an-agent-loop/) I said an agent's state is just its message history: the conversation array is the memory. That is also the problem. The context window is finite, every API call resends the whole history, and when you compact or truncate to fit, the agent forgets. An agent whose only memory is the context window is sharp within a session and blank across sessions.

Most of my work on agent runtimes ends up being memory work. The goal is memory that survives compaction, restarts, and time, without polluting the context or filling it with stale facts.

## Three Kinds of Memory

Borrowing loosely from cognitive science, I split agent memory into three systems with different lifetimes and access patterns:

| Type | Holds | Lifetime | Analogy |
|------|-------|----------|---------|
| Working memory | The current task's active context | The current session, until compaction | What you are thinking about right now |
| Episodic memory | A log of events and interactions | Long term, time-stamped | Remembering what happened last Tuesday |
| Semantic memory | Distilled, durable facts | Long term, deduplicated | Knowing your colleague prefers Python |

Naive implementations collapse all three into "put everything in a vector database and retrieve the top-k." That conflates a log of events with a set of facts. The architecture works better when each system has its own write path, retrieval, and eviction policy.

## Working Memory: the Context Window Is a Budget

Working memory is the context window, and it should be managed as a budget. Every token spent on history is a token not available for the task, and models tend to recall a fact less reliably when it is buried in the middle of a long context. The goal is to keep the most relevant tokens and evict the rest, not to fit as much as possible.

Three strategies, usually combined:

- **Sliding window.** Keep the last N turns verbatim. Simple, but it forgets the start of a long task.
- **Compaction.** When the history approaches the limit, replace older turns with a summary. This preserves continuity at the cost of detail.
- **Externalization.** Move detail out of the window into episodic or semantic memory, and pull it back on demand through retrieval. The window holds pointers and summaries. The stores hold the full record.

Before you summarize older turns away, extract anything durable from them into long-term memory. Compaction and the write path to memory are the same event.

## Episodic Memory: Remembering What Happened

Episodic memory is an append-only log of events: messages, tool calls, decisions, outcomes. Each episode is stored with a timestamp, the session, the actors, and an embedding of the content for similarity search.

The retrieval question is "which past events are relevant to what I am doing now." That is rarely pure semantic similarity. Recency matters too, so a useful episodic scorer blends them:

```python
def episodic_score(query_emb, episode):
    similarity = cosine(query_emb, episode.embedding)   # relevance
    recency = decay(now() - episode.timestamp)          # in (0, 1], newer is higher
    return 0.7 * similarity + 0.3 * recency
```

Here `decay` is any function that falls from 1 toward 0 with age, such as an exponential with a chosen half-life. Pure similarity will surface a relevant event from a year ago and ignore what happened five minutes back. The recency term fixes that. The weights are not sacred. The point is that relevance for an event log is a function of content and time.

## Semantic Memory: Distilling Facts

Episodic memory remembers that a conversation happened. Semantic memory remembers what was true. "The user's production database is Postgres 15" is a fact. Using it should not require re-reading the conversation where it was mentioned, and it should not be one of fifty near-duplicate chunks competing in retrieval.

The main architectural decision is when to extract.

**Read-time extraction** stores raw text and works out the facts at retrieval, usually by passing retrieved chunks to the model and letting it synthesize. It is cheap to write, and expensive and imprecise to read.

**Write-time extraction** runs a small extraction step when information arrives, pulls structured facts out of the raw text, and stores those. It costs a model call on the write path and pays off on every read.

```mermaid
graph LR
    MSG[New interaction] --> EX[Extract facts at write time]
    EX --> DEDUP{Already known?}
    DEDUP -->|new| STORE[Store fact + embedding]
    DEDUP -->|contradicts| UPDATE[Update / supersede old fact]
    DEDUP -->|duplicate| DROP[Drop]
    STORE --> SEM[(Semantic memory)]
    UPDATE --> SEM
```

I favor write-time extraction, because precision at read time is what makes memory reliable instead of noisy. The extraction step is also where you handle the hard part, deduplication and contradiction. Check each new fact against what you already know. If it is new, store it. If it duplicates an existing fact, drop it. If it contradicts one, supersede the old version and keep provenance. Without this, memory becomes a growing pile of overlapping, sometimes contradictory chunks, which is worse than no memory.

## Retrieval: Hybrid Search

Both stores need retrieval, and neither vector search nor keyword search is enough alone. Vector search captures meaning but can miss exact tokens. A query for a specific error code, file path, or function name often does better with keyword search, because the embedding blurs the specificity you need.

So run both and merge the scores with weights:

```python
# Hybrid: semantic similarity plus lexical BM25.
# BM25 scores are unbounded and cosine similarity is bounded, so min-max
# normalize BM25 across the candidate set first; otherwise the weights
# are meaningless.
COSINE_WEIGHT = 0.7
BM25_WEIGHT = 0.3
bm25_norm = (bm25_score - bm25_min) / (bm25_max - bm25_min + 1e-9)
score = COSINE_WEIGHT * cosine_sim + BM25_WEIGHT * bm25_norm
```

If you would rather not tune score scales, reciprocal rank fusion merges the two result lists by rank instead of score: each document scores the sum of `1 / (k + rank)` over the lists it appears in, with `k` a constant (60 is the usual default).

BM25 handles "find where I mentioned the database password." Cosine similarity handles "what did we discuss about authentication." Real queries are a mix. For high-stakes retrieval you can add a reranking pass over the merged candidates, at the cost of latency. Rerank when precision matters more than speed.

## The Write Path and the Read Path

Agent memory is two pipelines.

```mermaid
graph TD
    subgraph Write Path
        A[Interaction or compaction event] --> B[Append episode to log]
        A --> C[Extract + dedup facts]
        C --> D[(Semantic store)]
        B --> E[(Episodic store)]
    end
    subgraph Read Path
        Q[Current task] --> R[Hybrid retrieve: episodic + semantic]
        R --> M[Merge, rank, budget]
        M --> W[Inject into working memory]
    end
```

The write path runs when information arrives or when the window compacts. The read path runs when the agent needs context. Keeping them separate lets you tune precision on the read side without bloating the write side, and bound growth on the write side without starving retrieval.

## Failure Modes

- **Stale facts.** A fact was true and no longer is. Without supersession, the agent acts confidently on outdated information.
- **Context pollution.** Retrieval pulls in loosely related memories that crowd out the task. Irrelevant context actively hurts.
- **Unbounded growth.** Every interaction adds episodes and facts. Without eviction and deduplication, retrieval slows and quality drops as the signal-to-noise ratio falls.
- **Retrieval misses.** The right memory exists but the query does not surface it. Often the cause is a keyword the embedding blurred away, which hybrid search fixes.
- **Contradiction.** Two stored facts disagree and retrieval returns both, leaving the model to guess. Resolve at write time, not read time.

## Design Principles

**Separate the three memory systems.** Collapsing working, episodic, and semantic memory into one vector store is the root cause of most "my agent's memory is noisy" complaints.

**Extract at write time.** Pay once on write to get precision on every read. Do deduplication and contradiction resolution there too.

**Make retrieval hybrid.** Exact tokens and fuzzy meaning are both real query types.

**Treat the context window as a budget.** Inject the smallest set of high-relevance memories, not the largest.

**Bound growth deliberately.** Eviction, deduplication, and supersession are features, not afterthoughts. Stale facts, contradictions, and irrelevant retrieved context can leave an agent worse off than having no memory.

The architecture, more than the model, decides whether an agent is useful for one session or improves the longer you work with it.
