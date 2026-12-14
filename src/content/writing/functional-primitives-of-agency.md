---
title: "Functional Primitives of Agency"
description: "A proposal that all agency reduces to five irreducible functions, with the argument for why. Building an agent harness is building the same architecture."
date: 2026-12-14
---

I propose that agency has five functional primitives: input handling, context assembly, decision making, output handling, and control flow.

Every agent performs all five: a thermostat, a plant, an animal, a neuron, an AI agent. The five are irreducible. None can be removed, none can be built from the others, and nothing further is needed. Agents differ only in the mechanism behind each function.

This is a proposal for how agency, and the building of agent harnesses, should be framed.

## Function and mechanism

A function is what a part is for. A mechanism is how it is built.

A heart's function is to move blood. Its mechanism is muscle and valves. A mechanical pump has the same function and a different mechanism, which is why one can replace the other during surgery.

Most descriptions of agents list mechanisms: sensors and relays, neurons and muscles, prompts and tools. Those do not carry from one kind of agent to another. Functions do.

A primitive is a function that cannot be broken into simpler ones and cannot be left out.

## What an agent is

An agent is a system in an environment that senses and acts in pursuit of a goal, and keeps doing so.

The goal can be simple and set from outside. A thermostat's goal is a temperature someone else chose.

## The five primitives

| Primitive | Function |
|---|---|
| **Input handling** | Capture what comes in from the environment |
| **Context assembly** | Gather what the decision needs |
| **Decision making** | Select what to do, given that context |
| **Output handling** | Carry the decision into the environment |
| **Control flow** | Determine what happens next |

Two notes. Input includes the results of the agent's own actions. And decision making claims nothing about awareness: a comparator decides in this sense, and so does a brain.

## The argument

Irreducible means three things: each is necessary, each is distinct, and together they are enough.

### Each is necessary

Remove one and see what is left.

| Remove | What remains | Example |
|---|---|---|
| Input handling | A machine that acts without regard to its surroundings | A music box |
| Context assembly | A signal passed straight through, weighed against nothing | A doorbell |
| Decision making | A system with one possible response | A pipe |
| Output handling | An observer that changes nothing | A thermometer |
| Control flow | A single evaluation that never continues | A calculation |

None is an agent. A thermometer and a thermostat both sense temperature. Only one acts on it.

Each removal breaks a clause of the definition: sensing, acting, acting on what was sensed, having a goal to act toward, and continuing.

### Each is distinct

If two primitives could never come apart, they would be one. Each neighbouring pair does come apart.

- **Input handling and context assembly.** An agent can receive a fact and decide without it. An AI agent that ignores a file it read ten steps ago has done exactly that.
- **Context assembly and decision making.** The same context can go to different decision makers. This is why a model can be swapped while everything around it stays.
- **Decision making and output handling.** A decision can be made and not carried out. An agent asks to run a command and is refused.
- **Decision making and control flow.** Decision making selects the output. Control flow acts on what that output is. A step limit halts an agent whose decision maker chose to continue.

In every agent I have examined, the mechanism for one function can be replaced without touching the others.

### Together they are enough

With all five, a system senses, joins what it sensed to its goal and state, selects a response, acts, and continues. That satisfies the definition.

The usual candidates for a sixth are implementations of one of the five:

- **Memory** is a store that context assembly draws from.
- **The goal** is supplied by context assembly or built into the decision mechanism.
- **Planning** is a way of making decisions.
- **Tools** are a way of handling output.
- **Learning** changes a mechanism over time. A thermostat does not learn and is still an agent.

Several agents together need nothing new. One's output is another's input.

## Five agents

### A thermostat

| Primitive | Mechanism |
|---|---|
| Input handling | A temperature sensor |
| Context assembly | The reading alongside the setpoint |
| Decision making | A comparator: too cold, or not |
| Output handling | A relay that switches the furnace |
| Control flow | A continuous cycle |

Context assembly here is two numbers on two wires. It is still present: remove the setpoint and there is nothing to compare against.

### A plant bending toward light

| Primitive | Mechanism |
|---|---|
| Input handling | Light-sensitive proteins in the shoot tip |
| Context assembly | Light direction, combined with gravity and internal state |
| Decision making | Growth hormone shifting to the shaded side |
| Output handling | Cells on the shaded side lengthening, bending the shoot |
| Control flow | Continuous, until the light falls evenly |

### An animal

| Primitive | Mechanism |
|---|---|
| Input handling | Senses |
| Context assembly | Attention and memory |
| Decision making | The nervous system |
| Output handling | Muscles |
| Control flow | Act, perceive the result, act again |

### A neuron

| Primitive | Mechanism |
|---|---|
| Input handling | Dendrites receiving signals at synapses |
| Context assembly | Summing excitatory and inhibitory signals over space and time |
| Decision making | The threshold at the start of the axon: fire, or do not |
| Output handling | The impulse travelling the axon and releasing transmitter |
| Control flow | A brief recovery, then ready to sum again |

The animal's decision maker is built from billions of these. The primitives repeat at each level.

### An AI agent

| Primitive | Mechanism |
|---|---|
| Input handling | The user's request, tool results, interruptions |
| Context assembly | Instructions, the conversation, files, memories |
| Decision making | A language model predicting what comes next |
| Output handling | Text shown to the user, or a tool call executed |
| Control flow | Go again, hand back to the user, or stop |

## Harness engineering

An AI agent is a model and a harness. The model is the mind. The harness is the body.

The model performs decision making. The harness performs the other four and reaches the model for each decision.

Harness engineering is building four of the five primitives around a decision maker. It is the same architecture as every agent above, with a language model in the decision making position.

I built these four for years in operations and cloud infrastructure, around rules and scripts, before I built them around a model. The mechanism in the middle changed. The architecture did not.

## What I am proposing

- **Describe agents by these five.** Say how a system implements each function, so comparisons line up part against part.
- **Report results for the pair.** The same model performs differently in different harnesses. A result belongs to both.
- **Vary one function at a time.** Hold four fixed and change one to learn why one agent beats another.
- **Locate failures in a function.** The fact never arrived. It arrived and was not shown. It was shown and the choice was wrong. The choice was right and the action failed. Or the cycle stopped at the wrong time.
- **Build one function at a time.** Each step leaves something that runs.

## Earlier work

The pieces are old. Cybernetics described sensing, comparing, and acting in the 1940s. The standard AI textbook defines an agent by its sensors and actuators. Robotics has sense, plan, act. Military strategy has observe, orient, decide, act, where "orient" is close to context assembly.

[CoALA](https://arxiv.org/abs/2309.02427) proposes a cognitive architecture for language agents, with parts borrowed from cognitive science. That is an architecture for one family of agents.

This proposal is a fixed set of functions for every agent on any substrate, claimed to be irreducible, with the mechanism left open. The function is the purpose of the primitive. The mechanism is its implementation.

## What would show this wrong

- **Necessity:** an agent that lacks one of the five.
- **Distinctness:** two of the five that never come apart in any agent.
- **Sufficiency:** a part required for agency that has no home in the five.

I have looked for each and not found it. I am publishing this so others can look harder.
