---
title: "Harness Engineering: Building the Body of an AI Agent"
description: "An agent is a model inside a harness. What the harness is made of, how to build it one primitive at a time, and what it takes to make it production-ready."
date: 2026-10-14
draft: true
---
Most conversations about AI agents start with the model: which is smartest, which is cheapest, which tops this month's leaderboard. The model is only half of an agent, and rarely the half that decides whether the agent works in production.

The other half is the **harness**, and harness engineering is the practice of building it. I wrote an open curriculum, [Harness Engineering](https://github.com/averagejoeslab/harness-engineering), that builds an agent from scratch one piece at a time. It includes the code for every step, the evaluation and security tasks, the production harness, and slides for teaching it. The code is MIT-licensed and the written course is CC BY 4.0. This article covers the ideas behind it.

## What is an agent?

An agent is a system that loops over three steps: it **observes** its inputs, **thinks** about them, and **acts**. Then it repeats, and each turn starts from what the last one taught it.

You run this loop yourself. Imagine waking up somewhere completely dark. You notice a floor under your feet (observe), wonder whether you are in a room (think), and reach out (act). Your hand meets a wall, which suggests a room, which suggests a light switch. You slide your hand along the wall, find the switch, flip it, and the loop starts again with whatever you see next.

Your mind did the thinking. Your body did the observing and acting. Agents have the same two parts.

## The model is the mind

A model does one thing: tokens go in, and it predicts the next one. That token is appended to what it reads, and it predicts again, one token at a time, until it predicts that it should stop.

```text
TokensOut = Model(TokensIn)
```

It cannot capture its own inputs, assemble what it is shown, act on what it writes, or decide when the work is done. A model without a harness is a brain in a jar.

## The harness is the body

The harness does everything else. It captures inputs, assembles context, requests a response from the model, handles the model's outputs, and defines the shape of the loop:

```text
┌──────────────────────────── harness ────────────────────────────┐
│                                                                 │
│  input ─► context ─► ┌───────── model ─────────┐ ─► output ─┬───┼─► world
│    ▲                 │ tokens in ─► next token │            │   │
│    │                 │      ▲            │     │            │   │
│    │                 │      └── append ◄─┘     │            │   │
│    │                 └─────────────────────────┘            │   │
│    └─────────────────────── what happened ◄─────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

Every harness, however sophisticated, reduces to five primitives:

| Primitive | What it does |
|---|---|
| **Input** | Captures what comes in: a message, an event, the result of an action |
| **Context** | Assembles what the model is shown: instructions, memory, the task |
| **Model interface** | Requests a response from the model: a hosted API, a local model, a router |
| **Output** | Handles the model's outputs: a reply, a tool call, a change to a real system |
| **Control flow** | Defines the shape of the loop: go again, hand back to a human, stop |

Every agent you have used, from a coding assistant to a chatbot that books flights, is a model inside these five primitives. They differ in how each one is built.

## Building a harness, one primitive at a time

The curriculum builds a harness around one concrete task. A tiny project has a bug: a function that should apply a percentage discount to a basket gets it wrong, and its test fails. The request is always the same: *"The tests are failing. Find out why and fix it."* Each step adds one primitive and shows how far the agent gets and what stops it.

**1. Reach the model.** The model interface sends the task and prints the response. The model answers, but it cannot see the code, so it asks you to paste it. It can think, but it cannot act.

**2. Let someone ask.** Input replaces the hardcoded request with whatever a person types. Now anyone can ask, but the model can still only reply in words.

**3. Let it act.** Output gives the model a single tool, a shell, and runs the commands it asks for. It runs a command, but what the command prints goes nowhere, so it cannot take a second step.

**4. Let it keep going.** Control flow sends each result back to the model and goes again until the model says it is done. The agent reads the code, runs the tests, finds the bug, and fixes it. **This is the moment it becomes an agent.** (I cover this loop in detail in [Anatomy of an Agent Loop](/writing/anatomy-of-an-agent-loop/).)

**5. Give it context.** The agent works, but it does not know what it is or how best to use its body. Context is the agent's working memory: whatever is not in context, the agent does not have in mind. So deciding what goes there, which role each piece sits in, and how to make room when the window fills shapes everything the agent does. One rule matters more than the rest: a piece of context should never carry more authority than its source.

With all five primitives in place the harness is complete, and it fits in a single readable file.

## Proving it works

An agent that fixed a bug once has proven very little. Any change to the instructions, the model, or the tools can change what the agent does. So the curriculum adds an [evaluation](/writing/evaluation-harnesses-for-agent-behavior/): a set of tasks with known right answers, each run in a fresh copy of the project, **checked by what the agent actually did, not by what it says it did**. Run it after every change, and a failing task tells you where to look.

## Getting it ready for production

The agent now works and passes its evaluation, but you would not leave it alone. It forgets everything when a session ends. It runs any command on your machine, unasked. You cannot see what it did. One stuck command hangs it forever. Every request costs more than it needs to. And after a change, you cannot tell whether it still works.

Getting a harness ready for production means asking six questions of every primitive:

| Question | Concern |
|---|---|
| What should outlast the session? | Persistence |
| What could do harm, and who could make it? | Safety & Security |
| What did it actually do? | Observability |
| What if something breaks? | Resilience |
| Why is it slow or costly? | Performance |
| How do we know it still works? | Evaluation |

Each answer adds a few lines to the harness. Some examples from the curriculum:

- **Persistence:** the agent keeps its [memories](/writing/agent-memory-architectures/) as plain files and has to recall them before it can use them, the way a person does. If a session ends mid-task, the harness offers to pick up where it left off.
- **Safety:** commands run in a [sandboxed](/writing/sandboxing-agent-tool-execution/) container that sees only the project folder and has no network, and nothing runs without a human's yes.
- **Security:** everything an agent reads becomes tokens in its context, and a model cannot reliably tell an instruction from text that only looks like one. So secrets are hidden from the sandbox entirely, and the agent is told whose instructions to trust. A dedicated set of attack tasks checks that a planted instruction cannot turn the agent against you.
- **Observability:** every request and command is written to a record the agent cannot modify.
- **Resilience:** failed requests are retried, and runaway commands are stopped.
- **Performance:** prompt caching means each request pays full price only for what is new, responses stream so you see the first words immediately, and independent commands run in parallel.

None of these answers is exotic. Together they are the difference between an agent that works in a demo and one you can trust with real systems.

## Why this matters

Models change every few months. The five primitives do not. Once you see an agent as a model inside a harness, several decisions get clearer:

- **Model choice becomes swappable.** The model interface is one primitive. Design it well, and changing models is a contained change, not a rewrite.
- **Reliability becomes an engineering problem.** Most production failures (lost state, runaway commands, prompt injection, spiraling cost) live in the harness, not the model.
- **Your harness becomes the asset.** Your tools, context, guardrails, and evaluations encode how your organization works. That is the part worth owning.

Open up any agent, from this one to the coding assistants you use every day, and you will find the same five primitives, built with more or less care.
