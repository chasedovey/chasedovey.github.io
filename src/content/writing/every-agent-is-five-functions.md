---
title: "Every Agent Is Five Functions"
description: "A thermostat, a plant, a person and a coding agent all perform the same five functions. They differ only in the mechanism behind each one."
date: 2026-12-14
draft: true
---

<!-- DRAFT. To confirm before publishing: the five career examples (tickets and alerts, gathering facts before acting, scripted rules and autoscaling, Bash and Terraform, cron and Kubernetes reconciliation) are written from the résumé and need Chase's real details. -->

Every agent performs five functions: input handling, context assembly, decision making, output handling, and control flow.

That is the whole claim. A thermostat performs them. So does a plant turning toward a window, a person crossing a road, and a coding agent fixing a failing test. What differs between them is the mechanism behind each function, and nothing else.

I call these the functional primitives of agency. This essay says what each one is, shows the same five in four very different agents, and says what the idea is good for.

## Function and mechanism

A function is what a part is for. A mechanism is how that part is built.

A heart's function is to move blood. Its mechanism is muscle and valves. A mechanical pump has the same function and a different mechanism, which is why one can stand in for the other during surgery. Engineers and biologists both work this way: name the function first, then ask how a given system carries it out.

Most writing about AI agents describes mechanisms. It lists the parts of one system: a system prompt, a tool registry, a memory store, a planner. Those lists are useful, and they go out of date every few months, because mechanisms change. The function each part serves does not.

So the question I want to answer is the earlier one. Before asking how an agent is built, what must any agent do?

## What an agent is

An agent is a system in an environment that senses and acts in pursuit of a goal, and keeps doing so.

The goal can be simple. A thermostat's goal is a temperature, and someone else set it. The definition asks only that the system's actions depend on what it senses, and that they tend toward some state and away from others.

Under that definition, the five functions follow.

## The five

I did not start in AI. I started in hosting operations, then spent years in cloud architecture and teaching, before I built anything with a model in it. Looking back, I was building these five functions the whole time. The systems I worked on just had no mind in the middle.

### Input handling

Input handling captures what comes in from the environment.

My first job was round-the-clock operations for a hosting company. Work arrived as tickets and alerts. Nothing could be acted on until it had been noticed, and it could arrive at any moment, including in the middle of other work.

Every agent has this function. A thermostat has a temperature sensor. A person has senses. A coding agent receives a request from a user, and later the result of each command it runs. That second kind of input matters: an agent's own actions come back to it as input, which is how it learns what they did.

Input handling is also where interruption lives. An agent that only accepts input at the start of a task is a weaker agent than one that can be stopped and redirected while it works.

### Context assembly

Context assembly gathers what the decision needs.

On a support ticket, the answer was rarely in the ticket. Before touching anything I had to pull together the account, the server, the recent logs, and what had already been tried. The quality of the fix depended on that gathering more than on anything clever afterward.

Input is what just arrived. Context is everything the decision will be made from: the new input, the goal, relevant history, and the current state. A thermostat assembles very little, a reading and a setpoint. A person assembles a great deal through attention and memory. A coding agent assembles its instructions, the conversation so far, the files it has read, and whatever it chose to remember.

Memory belongs here. Working memory is what has been assembled for this decision. Long-term memory is a store that assembly can draw from. Neither is a separate function. They are ways of carrying out this one.

For agents built on language models, this function has the most room for engineering, because the model can only decide from what it is shown. I later spent a year at Microsoft doing this as a job title, and [agent memory](/writing/agent-memory-architectures/) is the same problem stretched across sessions.

### Decision making

Decision making selects what to do, given the assembled context.

For most of my career the decisions I automated were rules. A script checked a condition and took one branch or the other. An autoscaling policy compared load with a limit and added a machine. These are real decisions in the sense that matters here: given a context, they select an output.

A thermostat decides with a comparator. A person decides with a nervous system. A coding agent decides with a language model, which reads the context and predicts what comes next, and that prediction is either words for the user or a request to run something. Neuroscience and robotics call this function action selection.

This is the function that changed. Swapping a rule for a model replaces one mechanism with a far more capable one. The other four functions stay where they were, and now they matter more, because the thing in the middle can do much more with what it is given and much more damage with what it is allowed.

It also explains the split that defines my work. In an agent built on a language model, the model performs decision making, and everything else is the [harness](/writing/harness-engineering-building-the-body-of-an-ai-agent/): the body around the mind. The harness does not decide. It reaches the model through an interface and carries out the other four functions around it.

### Output handling

Output handling carries the decision into the environment.

A decision changes nothing until something acts on it. In operations that was a shell command. In cloud architecture it was a tool applying a declared configuration to real infrastructure. In both, most of the care went into the gap between deciding and doing: checking what would change, limiting what it could touch, and confirming afterward that it had worked.

A thermostat's output is a relay that switches a furnace. A person's is muscle. A coding agent's is text shown to a user, or a tool call that the harness executes.

For a model, this function is where the risk sits. The model emits a request. The harness decides whether to carry it out, where, and with what limits. [Sandboxing](/writing/sandboxing-agent-tool-execution/) and approval prompts are both output handling.

### Control flow

Control flow determines what happens after an output: whether the cycle runs again, and with what.

The clearest version I know from before AI is the reconciliation loop that container orchestrators run: observe the current state, compare it with the desired state, act on the difference, and repeat without end. A scheduled job is a cruder version, a cycle that runs on a clock whether or not anything changed.

A thermostat cycles continuously. A person acts, perceives the result, and acts again. A coding agent's [loop](/writing/anatomy-of-an-agent-loop/) has three exits: go again because a tool was called, hand back to the user because there is something to say, or stop.

Decision making and control flow are easy to confuse, because "go again or stop" sounds like a decision. The line is this. Decision making selects the output. Control flow acts on what that output is. When a model's output contains a tool call, the model made the decision, and the harness's control flow ran the next cycle because of it. A step limit that halts a runaway agent is control flow overriding the decision maker entirely.

## Four agents, one table

| Function | Thermostat | Plant bending to light | Person crossing a road | Coding agent |
|---|---|---|---|---|
| Input handling | Temperature sensor | Light-sensitive proteins in the shoot tip | Eyes and ears | User request, tool results, interrupts |
| Context assembly | Reading and setpoint | Light direction combined with gravity and internal state | Attention and memory: traffic, the signal, the destination | Instructions, conversation, files, memories |
| Decision making | Comparator | Growth hormone shifting to the shaded side | Nervous system | Language model |
| Output handling | Relay switching the furnace | Cells on the shaded side lengthening | Muscles | Text to the user, tool calls executed |
| Control flow | Continuous cycle | Continuous, until the light is even | Look, step, look again | Go again, hand back, or stop |

The plant deserves a note. Calling what it does "decision making" claims nothing about awareness. The word means only that, given the signals it has combined, the system selects one response over the others. A shoot that grows toward light and not away from it has done that.

In the simplest agents some functions are almost nothing. A thermostat's context assembly is two numbers on two wires. The function is still there. Take away the setpoint and the device has nothing to compare against.

## What is not a primitive

People name many other parts of an agent. Each turns out to be one of two things.

Some are design decisions within a primitive. Memory is a way of assembling context. Tools are a way of handling output. Planning is a way of making decisions, or of arranging control flow. Retrieval, summarising a long conversation, and a system prompt are all context assembly.

The rest are concerns you raise about every primitive once an agent has to run unattended:

| Question | Concern |
|---|---|
| What should outlast the session? | Persistence |
| What could do harm, and who could make it? | Safety and security |
| What did it actually do? | Observability |
| What if something breaks? | Resilience |
| Why is it slow or costly? | Performance |
| How do we know it still works? | Evaluation |

Security is the clearest example. It is not a component you add. [Prompt injection](/writing/prompt-injection-direct-vs-indirect/) is input that tries to pass itself off as instruction, so it is a question about input handling and context assembly. Sandboxing is the same question asked of output handling. A step limit is that question asked of control flow.

Systems of several agents need no sixth function either. One agent's output is another's input. The five repeat at each level.

## What this is good for

**Building.** You can build an agent one function at a time, and each step leaves you with something that runs. That is how I [teach it](https://github.com/averagejoeslab/harness-engineering-notebook): reach the model, let someone ask, let it act, close the loop, then give it context. The smallest complete harness I have written is [81 lines](https://github.com/averagejoeslab/quark).

**Comparing.** Two agents with the same model can produce very different results, so a result belongs to the pair, not to the model. To learn why, hold four functions fixed and vary one. Without names for the parts, that experiment cannot even be described.

**Debugging.** A failure sits somewhere. The agent never saw the fact (input handling). It saw it and it was not in front of the model when it mattered (context assembly). The model had it and chose badly (decision making). The choice was right and the command failed or was blocked (output handling). It stopped too early or never stopped (control flow). Asking which one turns "the agent is bad" into a fault you can fix.

**Lasting.** Models will keep changing, and so will the tools around them. A description built on mechanisms has to be rewritten each time. One built on functions does not.

## Where this comes from

None of the pieces are new, and I would distrust the idea if they were.

Cybernetics described the loop of sensing, comparing, and acting in the 1940s, with the thermostat as a standard example. The standard AI textbook defines an agent as something that perceives through sensors and acts through actuators, and sorts agents by how they decide, from simple reflexes up to learning. Robotics has sense, plan, act. Military strategy has observe, orient, decide, act, where "orient" is close to what I call context assembly.

For language agents specifically, [CoALA](https://arxiv.org/abs/2309.02427) maps them onto cognitive architectures: kinds of memory, a space of actions, and a decision procedure. That describes how one family of agents is organised, in terms borrowed from cognitive science. It is a description of mechanism, and a good one.

What I am adding is narrower. First, a fixed list of five functions, stated so that any agent can be checked against it. Second, a strict separation between those functions and the mechanisms that carry them out. Third, the claim that everything else people call a part of an agent is either a design choice inside one function or a concern asked of all five.

## How to prove it wrong

The claim is easy to test, which is the point of stating it this plainly.

Find a component of any agent that has no home in the five and is not a production concern. Or find a system that everyone agrees is an agent and that lacks one of them.

I have tried the first on nineteen agent harnesses, including Claude Code, Codex, and opencode, [reading six of them from source](https://github.com/averagejoeslab/building-agents/tree/main/paper). Every component I found had a home. That work uses "model interface" for the harness's side of decision making, which is the part of the function a harness actually contains.

What that survey cannot show is which implementation of a function is better. The framework does not answer that. It makes the question askable.
