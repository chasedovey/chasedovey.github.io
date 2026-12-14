---
title: "Functional Primitives of Agency"
description: "A proposal: all agency, from thermostats and plants to animals and AI, deconstructs into the same five functions. Agents differ only in mechanism."
date: 2026-12-14
draft: true
---

I propose that all agency deconstructs into five functions: input handling, context assembly, decision making, output handling, and control flow.

A thermostat performs them. So does a plant turning toward a window, an animal crossing open ground, a single neuron, and an AI agent fixing a failing test. What differs between them is the mechanism behind each function, and nothing else.

I call these the functional primitives of agency, and I am proposing them as the architecture for describing any agent. Building an agent harness, which is my work, is building this same architecture around a model.

## Function and mechanism

A function is what a part is for. A mechanism is how that part is built.

A heart's function is to move blood. Its mechanism is muscle and valves. A mechanical pump has the same function and a different mechanism, which is why one can stand in for the other during surgery.

Most descriptions of agents describe mechanisms. They list the parts of one system: sensors and relays, or neurons and muscles, or prompts and tools. Those descriptions do not carry over from one kind of agent to another. The functions do.

## What an agent is

An agent is a system in an environment that senses and acts in pursuit of a goal, and keeps doing so.

The goal can be simple, and it can be set from outside. A thermostat's goal is a temperature that someone else chose. The definition asks only that the system's actions depend on what it senses, and that they tend toward some states and away from others.

## The five primitives

| Primitive | Its function |
|---|---|
| **Input handling** | Capture what comes in from the environment |
| **Context assembly** | Gather what the decision needs |
| **Decision making** | Select what to do, given that context |
| **Output handling** | Carry the decision into the environment |
| **Control flow** | Determine what happens next |

**Input handling** captures what comes in. That includes the results of the agent's own actions, which return to it as input. It is how an agent learns what it did.

**Context assembly** gathers what the decision will be made from: the new input, the goal, the current state, and whatever history is relevant. Input is what just arrived. Context is everything the decision rests on. Memory belongs to this function: it is a store that assembly draws from.

**Decision making** selects one response over the others, given the assembled context. The word claims nothing about awareness. A comparator makes a decision in this sense, and so does a brain. Neuroscience and robotics call this function action selection.

**Output handling** carries the decision into the environment. A decision changes nothing until something acts on it.

**Control flow** determines what happens after an output: whether the cycle runs again, and with what.

Decision making and control flow are easy to confuse, because "go again or stop" sounds like a decision. The line is this: decision making selects the output, and control flow acts on what that output is.

## Deconstructing agents

### A thermostat

| Primitive | Mechanism |
|---|---|
| Input handling | A temperature sensor |
| Context assembly | The current reading alongside the setpoint |
| Decision making | A comparator: too cold, or not |
| Output handling | A relay that switches the furnace |
| Control flow | A continuous cycle |

In the simplest agents a function can be almost nothing. Here context assembly is two numbers on two wires. The function is still present: remove the setpoint and the device has nothing to compare against.

### A plant bending toward light

| Primitive | Mechanism |
|---|---|
| Input handling | Light-sensitive proteins in the shoot tip |
| Context assembly | The direction of light, combined with gravity and the plant's internal state |
| Decision making | Growth hormone shifting to the shaded side |
| Output handling | Cells on the shaded side lengthening, which bends the shoot |
| Control flow | Continuous, until the light falls evenly |

There is no nervous system here and no awareness is claimed. Given the signals it has combined, the plant selects one response over the others. That is decision making in the sense this proposal uses.

### An animal

| Primitive | Mechanism |
|---|---|
| Input handling | Senses |
| Context assembly | Attention and memory |
| Decision making | The nervous system |
| Output handling | Muscles |
| Control flow | Act, perceive the result, act again |

This holds for a person crossing a road and for a bird landing on a branch. The mechanisms are far richer than a thermostat's. The functions are the same five.

### A neuron

| Primitive | Mechanism |
|---|---|
| Input handling | Dendrites receiving signals at synapses |
| Context assembly | Summing excitatory and inhibitory signals across the cell, over space and time |
| Decision making | The threshold at the start of the axon: fire, or do not |
| Output handling | The impulse travelling down the axon and releasing transmitter at its ends |
| Control flow | A brief recovery period, then ready to sum again |

The animal's decision maker is built from billions of these. The primitives repeat at each level: an agent can be made of agents, with one's output serving as another's input.

### An AI agent

| Primitive | Mechanism |
|---|---|
| Input handling | The user's request, the results of tools, interruptions |
| Context assembly | Instructions, the conversation, files, memories |
| Decision making | A language model predicting what comes next |
| Output handling | Text shown to the user, or a tool call that is executed |
| Control flow | Go again, hand back to the user, or stop |

When the model's output contains a tool call, the model made the decision, and control flow ran the next cycle because of it. A step limit that halts a runaway agent is control flow overriding the decision maker.

## Harness engineering

An AI agent has two parts: a model and a harness. The model is the mind. The harness is the body around it.

In the terms of this proposal, the model performs decision making. The harness performs the other four functions, and reaches the model to get each decision:

- it handles input,
- it assembles the context the model is shown,
- it handles the model's output, including running the tools it asks for,
- and it controls the flow from one cycle to the next.

Harness engineering is building those four functions around a decision maker. It is the same architecture as every other agent in this essay, with a language model in the decision making position.

This is why I think the proposal is useful and not only tidy. I built these four functions for years in operations and cloud infrastructure, around rules and scripts, before I built them around a model. The mechanism in the middle changed. The architecture did not.

It gives harness engineering three things:

- **A way to build.** An agent can be built one function at a time, and each step leaves something that runs.
- **A way to compare.** Two agents with the same model can perform very differently, so a result belongs to the model and harness together. To learn why, hold four functions fixed and vary one.
- **A way to debug.** A failure sits in a function. The agent never received the fact. It received it and the model was not shown it. The model was shown it and chose badly. The choice was right and the action failed. Or it stopped too early, or never stopped.

## Earlier work

The pieces of this are old, and the proposal would deserve less trust if they were not.

Cybernetics described the loop of sensing, comparing, and acting in the 1940s. The standard AI textbook defines an agent as something that perceives through sensors and acts through actuators. Robotics has sense, plan, act. Military strategy has observe, orient, decide, act, where "orient" is close to context assembly.

For AI agents specifically, [CoALA](https://arxiv.org/abs/2309.02427) proposes a cognitive architecture for language agents, borrowing its parts from cognitive science: kinds of memory, a space of actions, and a decision procedure. That is an architecture for one family of agents.

What I am proposing is different in kind. It is a fixed set of five functions that every agent has, on any substrate, with the mechanism left open. The function is the purpose of the primitive. The mechanism is its implementation.

## Testing the proposal

The proposal can be shown wrong in two ways: find a part of some agent that has no home in the five, or find a system that is plainly an agent and lacks one of them.

I have not found either. I am publishing this so that others can look.
