---
title: "Functional Primitives of Agency"
description: "An essay proposing the five functional primitives a system needs to have agency, in AI and beyond. The mechanisms built into each one account for the variation between agents."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
---

The AI industry says we can't compare agents fairly because the way they're built varies so much. I'd go a step further: we can't even compare the ways they're built, because we haven't agreed on what the parts are for. I'm proposing that agreement, and I think it reaches past AI to agency of any kind: five functional primitives that a system needs in order to have agency. They are input handling, context assembly, decision making, output handling, and control flow. The mechanisms built into each function account for the variation between agents. Memory, for example, can be built many ways, and that's why one agent recalls better or worse than another.

## The problem

A model on its own doesn't do anything. It runs inside a harness, which is everything around the model that lets it take in a request, remember things, run tools, and keep going. And the harness changes the results.

[AI Agents That Matter](https://arxiv.org/abs/2407.01502) showed that agent evaluations aren't standardized and don't reproduce. [A later paper](https://arxiv.org/abs/2605.23950) argued the harness often matters more than the model, at least on long tasks with models that are close in ability. Other studies found a huge harness effect with small models and very little with the best ones. How much it matters isn't settled. That it matters is.

So people are asking for the harness to be reported alongside the score. In what terms, though? That paper breaks a harness into seven layers. [A study of eleven coding agents](https://arxiv.org/abs/2609.00006) breaks it into seven subsystems, and they aren't the same seven. [Another](https://arxiv.org/abs/2606.10106) says there are four things every harness needs. It's careful work, but the lists don't line up, and they all describe today's coding agents, which change every few months.

That's the deeper problem. You can't compare two ways of building something until you agree on the job they're both doing.

## The five functional primitives

Two terms first. What a part is for is its **function**. How it's built is its **mechanism**. A heart and a mechanical pump have the same function and different mechanisms, which is why a machine can stand in for your heart during surgery.

For a system to have agency, it needs five functions.

| Primitive | What it's for |
|---|---|
| **Input handling** | Taking in what comes from the world |
| **Context assembly** | Pulling together what the decision needs |
| **Decision making** | Picking what to do |
| **Output handling** | Carrying that out |
| **Control flow** | Deciding what happens next: go again, or stop |

<div class="figure"><svg class="fp" role="img" aria-label="The five functional primitives as a cycle. The environment feeds input handling, then context assembly, decision making and output handling, which acts on the environment. Control flow encloses the four and runs the next cycle." viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg></div>

Three of these need a note.

Input is more than the outside world. A system senses the world (exteroception), its own state (interoception), and its own actions (proprioception). When a model calls a tool and gets an answer back, that's the agent finding out what its own action did. Erich von Holst and Horst Mittelstaedt named that loop reafference in 1950.

Decision making doesn't mean awareness. A thermostat comparing two numbers is deciding.

Control flow isn't decision making. If an agent hits a step limit and gets shut off, the decision was to keep going and control flow said no.

## Why agency requires these five

Start from what an agent is: a system that exists and interacts within an environment, sensing and taking actions in pursuit of a goal.

Each part of that sentence needs one of the five.

| The definition says | So the system needs |
|---|---|
| It senses | **Input handling.** If nothing comes in, it can't respond to its environment. |
| It pursues a goal | **Context assembly.** What it sensed means nothing until it's put next to the goal and the current state. |
| It pursues a goal | **Decision making.** There has to be more than one thing it could do, and something that picks the one that serves the goal. |
| It takes actions | **Output handling.** A decision changes nothing until it's carried out. |
| It interacts | **Control flow.** A goal isn't reached in one step. The system acts, senses what changed, and goes again, and something has to govern that. |

So the five aren't a list I picked. They're what the definition asks for. Leave one out and part of the definition goes unmet.

They also hold across very different systems. In 1972, Allen Newell and Herbert Simon wrote a thermostat as a handful of if-then rules, as about the simplest thing you could call an agent. Start there and go up.

| Primitive | Thermostat | Plant leaning to light | Person | Coding agent |
|---|---|---|---|---|
| Input handling | Temperature sensor | Light-sensitive proteins | Senses | What you typed, tool results |
| Context assembly | Reading next to the set temperature | Light, gravity, its own state | Attention and memory | Instructions, conversation, files, memory |
| Decision making | Too cold, or not | Growth hormone shifting sides | Brain | Language model |
| Output handling | Switch on the furnace | Cells stretching, stem bends | Muscles | Showing text, running a tool |
| Control flow | Keeps checking | Keeps going until the light is even | Act, see what happened, act again | Go again, hand back, or stop |

## Mechanisms cause the variance

The five are functions, so they don't change. Everything you choose when you build an agent is mechanism, and that's where the difference in capability comes from.

Memory is the best example. You can build context assembly dead simple: take the instructions and what the user typed, and hand both over. Or you can build it rich, with episodic, semantic, and procedural memory. The second one will recall far more than the first. Both are context assembly. Memory isn't a sixth primitive. It's a mechanism for the second one. Same with tools, which are a mechanism for output handling, and planning, which is a mechanism for decision making.

That's the whole difference between the thermostat and the person in the table above. Neither is missing a primitive. One has far more going on inside each.

## What this lets us do

**Say what a harness is.** In an AI agent, the model is the mechanism for decision making. The harness is the mechanisms for the other four. The model never takes anything in or does anything on its own. Everything goes through the harness.

**Agent = Harness(Model)**

<div class="figure"><svg class="fp" role="img" aria-label="Two ways to draw an AI agent. Model plus harness: two boxes side by side, each touching the environment. Harness of model: the model sits inside the harness, and only the harness touches the environment." viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ttl" x="180" y="34" text-anchor="middle">Model + Harness</text><text class="lab" x="180" y="54" text-anchor="middle">two peers, side by side</text><rect class="key" x="50" y="84" width="110" height="70" rx="10"/><text x="105" y="123.5" text-anchor="middle">Model</text><text x="180" y="124" text-anchor="middle" style="font-size:18px">+</text><rect class="box" x="200" y="84" width="110" height="70" rx="10"/><text x="255" y="123.5" text-anchor="middle">Harness</text><rect class="env" x="30" y="214" width="300" height="50" rx="12"/><text class="lab" x="180" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M105,158 L105,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="a" d="M255,158 L255,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="wrap" d="M360,20 L360,270"/><text class="ttl" x="540" y="34" text-anchor="middle">Harness(Model)</text><text class="lab" x="540" y="54" text-anchor="middle">one inside the other</text><rect class="box" x="420" y="72" width="240" height="96" rx="12"/><text x="436" y="93">Harness</text><rect class="key" x="485" y="102" width="110" height="50" rx="10"/><text x="540" y="131.5" text-anchor="middle">Model</text><rect class="env" x="390" y="214" width="300" height="50" rx="12"/><text class="lab" x="540" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M540,172 L540,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/></svg></div>

The usual way to write it is Agent = Model + Harness, from [a LangChain post in March 2026](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness). That post also says a model needs machinery that wraps it, so I don't think we disagree. I think the way we write it should say so. Whether the two simply add up is still open: [one study](https://arxiv.org/abs/2604.00594) found they mostly do, and others found the best model in one harness isn't the best in another. My proposal doesn't depend on the answer.

**Describe agents in the same terms.** Say how a system does each of the five. Two agents then line up part against part, and a score gets reported for the pair.

It works on the lists that already exist, too. Take the seven subsystems from the study of eleven coding agents.

| Their subsystem | Which primitive it serves |
|---|---|
| Agent loop | Control flow |
| LLM integration | Decision making |
| Tools and actions | Output handling, with results coming back as input |
| Memory and context | Context assembly |
| Safety and permissions | Output handling, under limits |
| Orchestration | Control flow |
| Extensibility | None. It's about the harness as a product, not about agency. |

Six of the seven land in the five, and two pairs of them land in the same one. That's what I mean by a level lower. Their list describes how today's harnesses are organized. The five describe what any of that is for. [The four-element paper](https://arxiv.org/abs/2606.10106) maps the same way, and [CoALA](https://arxiv.org/abs/2309.02427), which organizes language agents around memory, actions, and a decision procedure, already separates much of this, though it doesn't split deciding from control flow.

**Compare mechanisms.** Hold four still and change one. That's how we learn which memory system is best for which job, and it's the experiment we can't run cleanly today.

**Find where something broke.** It never got the fact, the model never saw it, the model chose wrong, the tool failed, or it quit too early. Those are five different problems with five different fixes.

**Build for the job.** Once we know which mechanisms work for which tasks, we can design each of the five on purpose.

## Where it's weakest

It rests on the definition. If you define an agent differently, you may get a different list. I've used the broad definition on purpose, the one under which a thermostat counts.

That's the objection I expect most: a thermostat doesn't have agency. Fair. But any line you draw higher up, at planning or language, cuts out animals that plainly do. I think it's more useful to say agency comes in degrees, and that the degree is set by the mechanisms.

And control flow is hard to point to in the simplest systems. In a thermostat it just runs. I still think it's a separate function, because in richer systems something clearly can override the decision, but that's where I'd push if I were arguing against me.

## Summary

We can't compare agents until we can compare how they're built, and we can't compare how they're built until we agree on what the parts are for. I'm proposing five functional primitives that a system needs to have agency. What makes agents differ in capability is the mechanism built into each one.

That could be wrong. It would take a system that has agency and is missing one of the five, two of the five that turn out to be the same job, or a part some agent needs that doesn't fit in any of them. I haven't found one. If you do, I want to hear it.
