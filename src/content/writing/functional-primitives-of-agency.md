---
title: "Functional Primitives of Agency"
description: "A proposal that all agency reduces to five irreducible functions, and that an agent is a harness applied to a decision maker: Agent = Harness(Model)."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
---

I propose that agency has five functional primitives: input handling, context assembly, decision making, output handling, and control flow.

Every agent performs all five. A thermostat does, and so does a plant turning toward a window, an animal crossing open ground, a single neuron, and an AI agent fixing a failing test. The five are irreducible: none can be removed, none can be built from the others, and nothing further is needed. Agents differ only in the mechanism behind each function.

I also propose a way to write down how an agent is put together. The common statement is that an agent is a model plus a harness. I think that is the wrong operator. An agent is a harness applied to a model:

**Agent = Harness(Model)**

This essay makes the argument for both claims. It is a proposal to the people who build and study agents, and especially to those of us who build agent harnesses, about how agency should be framed.

## Why a proposal is needed

The field has agreed on a problem and not yet on the terms for solving it.

The background is older than harnesses. [AI Agents That Matter](https://arxiv.org/abs/2407.01502) found a lack of standardization in how agents are evaluated, leading to what its authors call a pervasive lack of reproducibility.

The sharper version of the problem is about the harness. [Stop Comparing LLM Agents Without Disclosing the Harness](https://arxiv.org/abs/2605.23950) argues that for long-horizon tasks, across models of comparable frontier capability, the harness is often a stronger determinant of performance than the model it wraps. Controlled studies that hold the model fixed and change the harness have begun to test this. Their results are mixed, and I return to them below. What several of them conclude, and one states directly, is that the unit to evaluate is the model and harness together.

So the call is to disclose the harness. That raises the next question: disclose it in what terms?

There are answers on offer. The same paper proposes a Harness Card built on seven layers. A source-code study of eleven harnesses proposes seven subsystems. Another paper defines a harness by four necessary elements. These are careful pieces of work, and I draw on them below. But the lists differ in number and in how they divide the system, and each is built from the AI agents of the present, mostly coding agents. None of them is meant to describe an agent that is not built on a language model.

I think a shared vocabulary should start one level lower, with what any agent has to do. If that level is fixed, descriptions of particular systems can be compared against it, and they can change as the systems do.

## Function and mechanism

A function is what a part is for. A mechanism is how that part is built.

A heart's function is to move blood. Its mechanism is muscle and valves. A mechanical pump has the same function and a different mechanism, which is why one can stand in for the other during surgery. Biology and engineering both work this way: name the function first, then ask how a given system carries it out.

The distinction does two jobs in this proposal.

First, it tells us what should stay fixed in a description of agents. Mechanisms vary across agents and across time. If functions are chosen well, they do not.

Second, it lets very different systems be compared. A relay and a muscle have nothing in common as mechanisms. As functions, both carry a decision into the world.

A primitive, as I use the word, is a function that cannot be broken into simpler functions of the same kind and cannot be left out.

## What an agent is

An agent is a system in an environment that senses and acts in pursuit of a goal, and keeps doing so.

Three things about this definition matter for what follows.

The goal can be simple, and it can be set from outside. A thermostat's goal is a temperature that someone else chose. Nothing in the definition requires an agent to choose its own goals or to know that it has them.

The action has to depend on the sensing. A machine that does the same thing whatever happens around it is not pursuing anything.

And the pursuit continues. A goal is approached over repeated cycles of sensing and acting, each one starting from the result of the last.

The whole argument rests on this sentence. If the definition is rejected, the rest can be rejected with it. It is the traditional definition from artificial intelligence, under which a thermostat qualifies. Current usage in the field is often narrower and reserves the word for systems built on language models. I am using the broad one deliberately, because the claim is about agency in general.

## The five primitives

| Primitive | Function |
|---|---|
| **Input handling** | Capture what comes in from the environment |
| **Context assembly** | Gather what the decision needs |
| **Decision making** | Select what to do, given that context |
| **Output handling** | Carry the decision into the environment |
| **Control flow** | Determine what happens next |

<div class="figure"><svg class="fp" role="img" aria-label="The five functional primitives as a cycle. The environment feeds input handling, then context assembly, decision making and output handling, which acts on the environment. Control flow encloses the four and runs the next cycle." viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg></div>

### Input handling

Input handling captures what comes in from the environment and makes it available to the rest of the agent.

Two things are worth noticing. Input includes the results of the agent's own actions: what it did comes back to it, and that return is how any agent learns the effect of what it did. And input can arrive at any time, not only at the start of a task. How an agent handles input that arrives in the middle of its work is a large part of how capable it is.

### Context assembly

Context assembly gathers what the decision will be made from.

Input is what just arrived. Context is everything the decision rests on: the new input, the goal, the current state, and whatever history is relevant. These are different things. Most of what a decision depends on did not arrive a moment ago.

This is where memory lives. A memory is a store, and context assembly is the function that draws from it. An agent with a large memory and poor assembly decides as though it remembered nothing.

### Decision making

Decision making selects one response over the others, given the assembled context.

The word claims nothing about awareness, deliberation, or choice in any rich sense. A comparator makes a decision in the sense meant here, and so does a brain. What the function requires is that more than one response is possible and that the context determines which one occurs. Neuroscience and robotics call this action selection.

### Output handling

Output handling carries the decision into the environment.

A decision changes nothing until something acts on it. Between the selection and its effect there is always a mechanism, and that mechanism can limit, transform, delay, or refuse what was selected.

### Control flow

Control flow determines what happens after an output: whether the cycle runs again, when, and with what.

It is the function that makes the others into a cycle. It is also where an agent is stopped, paused, or resumed.

## Agent = Harness(Model)

In an AI agent, decision making is performed chiefly by a language model. What surrounds the model is the harness. The harness handles input, assembles the context the model is shown, handles the model's output, and controls the flow from one cycle to the next.

The usual formula is Agent = Model + Harness. It was stated that way in [a LangChain post from March 2026](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness), alongside the line "If you're not the model, you're the harness," and it has been taken up since, including in research. The same post says that a model needs machinery that wraps it, so my disagreement is not with what its author means. It is with the notation, because the notation is what gets repeated. The plus sign suggests three things. Two of them I think are wrong, and the third is an open question that the formula should not settle by default.

<div class="figure"><svg class="fp" role="img" aria-label="Two ways to draw an AI agent. Model plus harness: two boxes side by side, each touching the environment. Harness of model: the model sits inside the harness, and only the harness touches the environment." viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ttl" x="180" y="34" text-anchor="middle">Model + Harness</text><text class="lab" x="180" y="54" text-anchor="middle">two peers, side by side</text><rect class="key" x="50" y="84" width="110" height="70" rx="10"/><text x="105" y="123.5" text-anchor="middle">Model</text><text x="180" y="124" text-anchor="middle" style="font-size:18px">+</text><rect class="box" x="200" y="84" width="110" height="70" rx="10"/><text x="255" y="123.5" text-anchor="middle">Harness</text><rect class="env" x="30" y="214" width="300" height="50" rx="12"/><text class="lab" x="180" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M105,158 L105,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="a" d="M255,158 L255,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="wrap" d="M360,20 L360,270"/><text class="ttl" x="540" y="34" text-anchor="middle">Harness(Model)</text><text class="lab" x="540" y="54" text-anchor="middle">one inside the other</text><rect class="box" x="420" y="72" width="240" height="96" rx="12"/><text x="436" y="93">Harness</text><rect class="key" x="485" y="102" width="110" height="50" rx="10"/><text x="540" y="131.5" text-anchor="middle">Model</text><rect class="env" x="390" y="214" width="300" height="50" rx="12"/><text class="lab" x="540" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M540,172 L540,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/></svg></div>

**It suggests the parts sit side by side.** They do not. The model never touches the environment. Everything it receives was captured and assembled by the harness, and everything it produces is carried out, or not carried out, by the harness. The disclosure paper puts this formally: the model has no direct access to the state of the world, only to the projection of it that the harness chooses to expose. The model is inside. The relation is containment.

**It suggests the contributions add.** If they added, a better model would improve every harness by about the same amount, and a better harness would improve every model by about the same amount. Whether that is true is an empirical question, and the evidence is divided. I want to state it fairly.

For addition:

- One study fitted a statistical model to leaderboard results from four coding benchmarks, giving each model one ability score and each harness another, and simply summing them. It predicted task outcomes about as well as a version with a separate score for every pairing. Its authors conclude that agent ability decomposes additively into independent model and harness abilities, with no interaction terms. They add two cautions: most harnesses in their data appeared only once, and the independence may stop holding as models are trained alongside particular harnesses.
- A controlled comparison of vendor harnesses with a neutral one, on two frontier models, could not resolve any difference in tasks solved, and found no interaction between model and harness. In a later look at its own data, it found the harness effect depended on the kind of task.

For interaction:

- One study ran three models in three harnesses on a hundred coding tasks. A different model came first in each harness, and scores varied more across harnesses than across models. The margins were small and no significance tests were reported.
- A study on banking conduct rules found that the harness changed one model's compliance by more than eleven points and another's not at all. Its test for an interaction fell just short of significance, and its author calls the result suggestive.
- A study of small local models found very large differences between harnesses, from single runs, with a harness its authors wrote among those compared.

So the question is open. The summing model works on a scale of odds, not of tasks solved, and it rests on observational data. The experiments that point to interaction are small. My own expectation is that the two interact most where models are weakest, but I hold that loosely, and the rest of this proposal does not depend on it.

**It suggests the parts are peers.** They are not the same kind of thing. The harness is a structure with a place in it for a decision maker. The model is what fills that place.

Function application says what the plus sign cannot. The harness is a function. It takes a decision maker and returns an agent. Apply the same harness to a different model and you get a different agent. Apply a different harness to the same model and you also get a different agent.

Two qualifications keep this honest.

First, the model is not the only thing in an AI agent that decides. A harness can settle some matters by rule, and it can contain smaller models of its own, such as one that approves or blocks an action. How much of the deciding is given to the main model is itself a design choice. This does not disturb the five functions. Decision making is a function, and it can be carried out by more than one mechanism in the same agent.

Second, real harnesses are often tuned to particular models, with different prompts and tools for each. So swapping the model is not always clean in practice.

The notation also generalises. A thermostat's housing, sensor, and relay are a harness around a comparator. A body is a harness around a nervous system. In each case the other functions surround decision making, and the agent is what you get when the surrounding structure is applied to something that decides.

This is why I describe my work as harness engineering. It is the engineering of the functions around a decision maker that someone else built, including the choice of what that decision maker is asked to decide.

## The argument for irreducibility

To call the five irreducible I have to show three things: that each is necessary, that each is distinct from the others, and that together they are enough.

### Each is necessary

Remove one function at a time and see what is left.

| Remove | What remains | Example |
|---|---|---|
| Input handling | A machine that acts without regard to its surroundings | A music box |
| Context assembly | A signal passed straight through, weighed against nothing | A doorbell |
| Decision making | A system with only one possible response | A pipe |
| Output handling | An observer that changes nothing | A thermometer |
| Control flow | A single evaluation that never continues | A calculation |

None of these is an agent.

The clearest pair is the thermometer and the thermostat. Both sense temperature. Only one acts on what it senses, and only that one is an agent. The difference between them is output handling and the functions that connect it to the sensor.

Each removal breaks a different clause of the definition. Without input handling the system does not sense. Without output handling it does not act. Without decision making its action cannot depend on what it sensed, because only one action is possible. Without context assembly there is no goal or state for the decision to be made against. Without control flow it does not keep going, and a goal is not pursued in a single step.

Because each removal breaks a different clause, no function is doing another's job.

### Each is distinct

If two of the five could never come apart, in any agent, they would really be one function. So for each neighbouring pair there must be cases where one works and the other fails, or where one can be changed while the other stays.

**Input handling and context assembly.** An agent can receive a fact and still decide without it, because the fact was never brought to the decision. An AI agent that reads a file and, ten steps later, acts as though it had not, received the input and failed to assemble it. A person who was told something and did not recall it at the moment it mattered has done the same.

**Context assembly and decision making.** The same context can be handed to different decision makers, and the same decision maker gives different answers on different context. This independence is why a model can be swapped while the harness stays, and why one model can do well in one harness and badly in another.

**Decision making and output handling.** A decision can be made and not carried out. An AI agent asks to run a command and is refused. An animal selects a movement and an injured limb does not perform it. Selecting and doing are separate.

**Output handling and control flow.** An output can be carried out perfectly and the agent can still stop when it should have continued, or continue when it should have stopped. What was done and what happens next are different questions.

**Decision making and control flow.** This is the pair most easily confused, because "go again or stop" sounds like a decision. The line is this: decision making selects the output, and control flow acts on what that output is. When a model's output contains a request to use a tool, the model made the decision, and control flow ran the next cycle because of it. A step limit that halts a runaway agent shows the two apart: the decision maker chose to continue, and control flow stopped it anyway.

There is a second kind of evidence. In the agents I have examined, the mechanism for one function can be replaced while the others keep working: a new sensor, a different model, a stricter executor, a different loop. The best results often come from tuning them together, but parts that can be replaced one at a time are separate parts.

### Together they are enough

With all five present, a system senses, joins what it sensed to its goal and state, selects a response, acts, and continues. That is the definition, satisfied clause by clause. Nothing in it is left unprovided.

The usual candidates for a sixth primitive each turn out to be an implementation of one of the five.

- **Memory** is a store that context assembly draws from.
- **The goal** is supplied by context assembly, as a setpoint or an instruction, or it is built into the decision mechanism.
- **Planning** is a way of making decisions.
- **Tools** are a way of handling output, and their results are input.
- **Learning** is a change to a mechanism over time. An agent can have it or lack it. A thermostat does not learn and is still an agent.

Systems made of several agents need nothing new. One agent's output is another's input, and the five repeat at each level.

## Five agents

If the argument holds, any agent should come apart into these five and nothing else. Here are five, chosen to be as unlike each other as possible.

### A thermostat

| Primitive | Mechanism |
|---|---|
| Input handling | A temperature sensor |
| Context assembly | The current reading alongside the setpoint |
| Decision making | A comparator: too cold, or not |
| Output handling | A relay that switches the furnace |
| Control flow | A continuous cycle |

In the simplest agents a function can be almost nothing. Context assembly here is two numbers on two wires. The function is still present: remove the setpoint and the device has nothing to compare against, and what is left is a thermometer wired to a switch.

### A plant bending toward light

| Primitive | Mechanism |
|---|---|
| Input handling | Light-sensitive proteins in the shoot tip |
| Context assembly | The direction of light, combined with gravity and the plant's internal state |
| Decision making | Growth hormone shifting to the shaded side |
| Output handling | Cells on the shaded side lengthening, which bends the shoot |
| Control flow | Continuous, until the light falls evenly |

There is no nervous system here and no awareness is claimed. Given the signals it has combined, the plant produces one response and not another. Grow toward the light, and not away from it. That is decision making in the sense this proposal uses.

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

The animal's decision maker is built from billions of these. So the primitives repeat at each level of scale: an agent's decision making can itself be made of agents, each with all five functions.

### An AI agent

| Primitive | Mechanism |
|---|---|
| Input handling | The user's request, the results of tools, interruptions |
| Context assembly | Instructions, the conversation, files, memories |
| Decision making | A language model predicting what comes next |
| Output handling | Text shown to the user, or a tool call that is executed |
| Control flow | Go again, hand back to the user, or stop |

In the usual arrangement, four of these rows are the harness and one is the model.

## Objections

**"A thermostat is not really an agent."** If it is not, the line has to be drawn somewhere, and I do not know a principled place to draw it. Every proposed line, such as learning, planning, or language, excludes some animals that are plainly agents. I think it is better to say that agency comes in degrees, and that the degree lies in the richness of the mechanisms, not in which functions are present. A thermostat is a very simple agent. That is a useful thing for it to be, because it lets the simplest case be studied.

**"This is just sense, think, act."** The loop is old and I am not claiming to have found it. What the familiar three-step loops leave out is what this proposal makes explicit. They do not separate what arrived from what the decision was made from, so context assembly disappears into sensing or into thinking. They do not separate selecting from doing, so output handling disappears into acting. And they draw the loop itself as an arrow, not as a function with a mechanism that can be changed. For language agents, CoALA already makes several of these separations, and I say so below. What I have not found elsewhere is all five named as functions, held apart from one another, and claimed of every agent.

**"Decision making and control flow are the same thing."** They can be performed by the same mechanism, and in simple agents they are. They are still different functions, because one can override the other. A limit on steps, a timeout, and a human pressing stop are all control flow acting against what the decision maker selected.

**"A framework this general cannot be useful."** Generality is the point of a primitive. Its use shows up in the particular case, which for me is the building of harnesses.

## Harness engineering

I built four of these functions for years before I built them around a model. In operations and cloud infrastructure I worked on systems that captured events, gathered what was needed to act on them, carried out actions under limits, and ran in cycles. What decided, in the middle, was a rule or a script. When language models arrived, the mechanism in the middle changed. The architecture did not. That is what convinced me the architecture is the real subject.

Harness engineering already has a definition: the discipline of designing and evolving the runtime around the model. The proposal adds what that runtime is for. It is the design of input handling, context assembly, output handling, and control flow around a decision maker, together with the path by which the harness reaches that decision maker.

Existing descriptions of a harness can be read against the five. One definition describes the harness as the layer that governs context construction, tool interaction, orchestration, and verification. Context construction is context assembly. Tool interaction is output handling, with the tool's result returning through input handling. Orchestration is control flow. Verification is the cycle used on itself: an output is checked, the result returns as input, and control flow acts on it.

The fuller taxonomies contain things the five do not name, and I do not want to claim otherwise. The harness's connection to the model, with its protocols, retries, and choice of model, is the harness's side of decision making. Permissions and sandboxes are output handling under limits. But logging and audit, governance, user interfaces, and the plugin and extension surfaces that now dominate real products are not functions of agency. They are properties of a harness as software that people have to operate, trust, and extend. An agent needs the five to be an agent. A product needs a good deal more to be a product.

## What I am proposing we do

- **Describe agents by these five.** When an agent or a harness is presented, say how it implements each function. Comparisons between systems then line up part against part. A disclosure format such as the Harness Card could be organised this way.
- **Write the composition as Harness(Model).** It states that the harness contains the model and that the model is replaceable, and it leaves open how their effects combine.
- **Report results for the pair.** State the harness in its parts alongside the model, and the kind of task. A score for a model alone is a score for an unnamed harness.
- **Vary one function at a time.** To learn why one agent beats another, hold four functions fixed and change one. Without shared names for the parts, that experiment cannot be described.
- **Locate failures in a function.** The fact never arrived. It arrived and was not shown to the model. It was shown and the choice was wrong. The choice was right and the action failed. Or the cycle stopped at the wrong time. Each is a different fault with a different fix.
- **Build one function at a time.** Each step leaves something that runs.

## Earlier work

The pieces of this are old, and the proposal would deserve less trust if they were not.

Cybernetics described purposeful behaviour as a loop of sensing, comparing, and acting in the 1940s, and used the thermostat as its standard example. The standard textbook of artificial intelligence defines an agent as something that perceives its environment through sensors and acts on it through actuators, and sorts agents by how they decide, from simple reflexes to systems that learn. Robotics has sense, plan, act. Military strategy has observe, orient, decide, act, in which "orient" is close to what I call context assembly.

[Cognitive Architectures for Language Agents](https://arxiv.org/abs/2309.02427), known as CoALA, observes that the field lacks a framework for organising agents and proposes one, drawing on cognitive science and symbolic artificial intelligence. It defines a language agent by three things: its memory, a set of internal and external actions, and a decision making procedure. It is closer to this proposal than a list of modules would be. It separates what is observed from the working memory a decision is made from, it separates selecting an action from executing it, and it treats the decision procedure as a program that can be changed. It also argues, as I do, that standard terms allow systems to be compared. Its scope is language agents. It does not separate decision making from control flow, and it does not argue that its parts are irreducible.

Since then a literature on harnesses has grown quickly.

[One paper](https://arxiv.org/abs/2606.10106) defines an agent harness by necessary and sufficient conditions. It names four elements, an agent loop, a tool interface, context management, and control mechanisms, and it argues for each by removing it and showing what is left. That is the same form of argument I use above, and it was made first. The difference is the question. That paper asks what makes a piece of software a trustworthy harness for a language model. I am asking what makes any system an agent.

[A source-code study of eleven harnesses](https://arxiv.org/abs/2609.00006) opens with the statement that an agent is a model plus a harness, and describes the harness as the runtime that couples a model to the world through a loop, tools, context management, safety controls, orchestration, and extension surfaces. It maps seven subsystems, gives each a stated role apart from its implementations, and offers them as a reference anatomy for coding agents.

The disclosure paper cited earlier proposes its own seven layers and a card for reporting them.

What this proposal adds to that work is three things. The composition is written Harness(Model). The parts are five functions, argued to be necessary, distinct, and sufficient. And the claim is about agency as such, so it covers a thermostat, a plant, and a neuron as well as an AI agent. The function is the purpose of the primitive. The mechanism is its implementation.

## What would show this wrong

The proposal fails if any part of the argument fails.

- **Necessity:** a system that is plainly an agent and lacks one of the five.
- **Distinctness:** two of the five that never come apart in any agent, so that they are really one function.
- **Sufficiency:** a part of some agent that is required for its agency and has no home in the five.
- **Composition:** evidence that the model is not contained by the harness, or that the two are parts of the same kind.

I have looked for each and not found it.

One question I have deliberately left open is whether model and harness effects add or interact. If they turn out to add, the notation still stands, because it rests on containment. But I would then have to give up the expectation, stated above, that the two interact.

I am publishing the proposal so that others can look harder.
