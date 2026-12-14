---
title: "Functional Primitives of Agency"
description: "A proposal that all agency reduces to five irreducible functions, with the argument for why. Building an agent harness is building the same architecture."
date: 2026-12-14
draft: true
---

I propose that agency has five functional primitives: input handling, context assembly, decision making, output handling, and control flow.

The claim has two parts. Every agent performs all five, whether it is a thermostat, a plant, an animal, a neuron, or an AI agent. And the five are irreducible: none can be removed, none can be built from the others, and nothing further is needed. Agents differ only in the mechanism behind each function.

This essay makes the argument for that claim. It is a proposal to the people who build and study agents, and to those of us who build agent harnesses in particular, about how the work should be framed.

## Function and mechanism

A function is what a part is for. A mechanism is how that part is built.

A heart's function is to move blood. Its mechanism is muscle and valves. A mechanical pump has the same function and a different mechanism, which is why one can stand in for the other during surgery.

Most descriptions of agents describe mechanisms. They list the parts of one system: sensors and relays, or neurons and muscles, or prompts and tools. Those descriptions do not carry over from one kind of agent to another, and in AI they go out of date within months. A description by function carries over and lasts.

A primitive, as I use the word, is a function that cannot be broken into simpler functions of the same kind and cannot be left out.

## What an agent is

An agent is a system in an environment that senses and acts in pursuit of a goal, and keeps doing so.

The goal can be simple, and it can be set from outside. A thermostat's goal is a temperature that someone else chose. The definition asks only that the system's actions depend on what it senses, and that they tend toward some states and away from others.

Everything below follows from that sentence. If you reject the definition, you can reject the rest.

## The five primitives

| Primitive | Its function |
|---|---|
| **Input handling** | Capture what comes in from the environment |
| **Context assembly** | Gather what the decision needs |
| **Decision making** | Select what to do, given that context |
| **Output handling** | Carry the decision into the environment |
| **Control flow** | Determine what happens next |

**Input handling** captures what comes in. That includes the results of the agent's own actions, which return to it as input.

**Context assembly** gathers what the decision will be made from: the new input, the goal, the current state, and whatever history is relevant.

**Decision making** selects one response over the others, given the assembled context. The word claims nothing about awareness. A comparator makes a decision in this sense, and so does a brain. Neuroscience and robotics call this function action selection.

**Output handling** carries the decision into the environment.

**Control flow** determines what happens after an output: whether the cycle runs again, and with what.

## The argument

To call these irreducible I have to show three things: that each is necessary, that each is distinct from the others, and that together they are enough.

### Each is necessary

Remove one function at a time from an agent and see what is left.

| Remove | What remains | Example |
|---|---|---|
| Input handling | A machine that acts without regard to its surroundings | A music box |
| Context assembly | A signal passed straight through, with nothing to weigh it against | A doorbell |
| Decision making | A system with only one possible response | A pipe |
| Output handling | An observer that changes nothing | A thermometer |
| Control flow | A single evaluation that never continues | A calculation |

None of these is an agent. The clearest pair is the thermometer and the thermostat. Both sense temperature. Only one acts on it, and only that one is an agent.

Each removal breaks a different clause of the definition. Without input handling the system does not sense. Without output handling it does not act. Without decision making its action cannot depend on what it sensed. Without context assembly there is no goal or state for the decision to be made against. Without control flow it does not keep doing so, and a goal is not pursued in a single step.

### Each is distinct

A primitive that could be expressed as a combination of the others would not be a primitive. So for each neighbouring pair, there must be a case where one is present and the other fails or changes independently.

**Input handling and context assembly.** Input is what just arrived. Context includes things that did not just arrive: the goal, the current state, what is remembered. An agent can receive a fact and still decide without it, because it was never brought to the decision. Anyone who has watched an AI agent ignore a file it read ten steps earlier has seen these two come apart.

**Context assembly and decision making.** The same context can be handed to different decision makers, and the same decision maker gives different answers on different context. That independence is why a model can be swapped while everything around it stays, and why the same model can perform well in one harness and badly in another.

**Decision making and output handling.** A decision can be made and not carried out. An AI agent asks to run a command and is refused. An animal selects a movement and an injured limb does not perform it. Selecting and doing are separate.

**Decision making and control flow.** This is the pair most easily confused, because "go again or stop" sounds like a decision. Decision making selects the output. Control flow acts on what that output is. A step limit that halts a runaway agent shows the difference: the decision maker chose to continue, and control flow stopped it anyway.

There is a second kind of evidence for distinctness. In every agent I have examined, the mechanism for one function can be replaced without touching the others: a new sensor, a different model, a stricter executor, a different loop. Parts that can be replaced independently are separate parts.

### Together they are enough

With all five present, a system senses, brings what it sensed together with its goal and state, selects a response, acts, and continues. That is the definition, satisfied. Nothing in the definition is left unprovided.

The usual candidates for a sixth primitive each turn out to be an implementation of one of the five:

- **Memory** is a store that context assembly draws from.
- **The goal** is part of what context assembly supplies, as a setpoint or an instruction, or it is built into the decision mechanism.
- **Planning** is one way of making decisions.
- **Tools** are one way of handling output.
- **Learning** is a change to a mechanism over time. An agent can have it or lack it. A thermostat does not learn and is still an agent.

Systems made of several agents need nothing new either. One agent's output is another's input, and the five repeat at each level.

## The evidence: five agents

If the argument holds, any agent should come apart into these five and nothing else. Here are five, chosen to be as unlike each other as possible.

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

In the terms of this proposal, the model performs decision making. The harness performs the other four functions and reaches the model to get each decision. It handles input. It assembles the context the model is shown. It handles the model's output, including running the tools it asks for. And it controls the flow from one cycle to the next.

So harness engineering is building four of the five primitives around a decision maker. It is the same architecture as every other agent in this essay, with a language model in the decision making position.

I built these four functions for years in operations and cloud infrastructure, around rules and scripts, before I built them around a model. The mechanism in the middle changed. The architecture did not. That is what convinced me the architecture is the real subject.

## What I am proposing we do

- **Describe agents by these five.** When a harness or an agent is presented, say how it implements each function. Comparisons between systems then line up part against part.
- **Report results for the pair.** Two agents with the same model can perform very differently. A result belongs to the model and the harness together, and it means little unless the harness is stated in its parts.
- **Vary one function at a time.** To learn why one agent beats another, hold four functions fixed and change one. Without shared names for the parts, that experiment cannot be described.
- **Locate failures.** A failure sits in a function. The agent never received the fact. It received it and the model was not shown it. The model was shown it and chose badly. The choice was right and the action failed. Or it stopped too early, or never stopped.
- **Build one function at a time.** Each step leaves something that runs.

## Earlier work

The pieces of this are old, and the proposal would deserve less trust if they were not.

Cybernetics described the loop of sensing, comparing, and acting in the 1940s. The standard AI textbook defines an agent as something that perceives through sensors and acts through actuators. Robotics has sense, plan, act. Military strategy has observe, orient, decide, act, where "orient" is close to context assembly.

For AI agents specifically, [CoALA](https://arxiv.org/abs/2309.02427) proposes a cognitive architecture for language agents, borrowing its parts from cognitive science: kinds of memory, a space of actions, and a decision procedure. That is an architecture for one family of agents.

What I am proposing is different in kind. It is a fixed set of five functions that every agent has, on any substrate, with the claim that the set is irreducible and the mechanism left open. The function is the purpose of the primitive. The mechanism is its implementation.

## What would show this wrong

The proposal fails if any of the three parts of the argument fails:

- **Necessity:** a system that is plainly an agent and lacks one of the five.
- **Distinctness:** two of the five that can never be separated, in any agent, so that they are really one function.
- **Sufficiency:** a part of some agent that is required for its agency and has no home in the five.

I have looked for each and not found it. I am publishing the proposal so that others can look harder.
