---
title: "Functional Primitives of Agency"
description: "A proposal for comparing agents: five functions every agent performs, from a thermostat to a coding agent. What differs is how each one is built."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
---

## The problem

We can't compare one agent to another, and we can't tell how much a harness changes what a model can do. The reason is simple: nobody describes agents in the same terms.

In AI we compare models all day. But a model on its own doesn't do anything. It runs inside a harness, which is everything around the model that lets it take in a request, remember things, run tools, and keep going. And the harness changes the results.

People have started measuring that. [AI Agents That Matter](https://arxiv.org/abs/2407.01502) showed that the way agents get evaluated isn't standardized and the results don't reproduce. [Another paper](https://arxiv.org/abs/2605.23950) argues the harness often matters more than the model, at least on long tasks with models that are close in ability. Other studies found a huge harness effect with small models and very little with the best ones. How much it matters, and when, isn't settled. That it matters isn't in question.

So the ask going around is: if you report a score, tell us what harness you used. I agree. But tell us in what terms?

## Why the current answers fall short

There are answers out there, and they're good work.

- One paper breaks a harness into [seven layers](https://arxiv.org/abs/2605.23950).
- Another breaks it into [seven subsystems](https://arxiv.org/abs/2609.00006), and they aren't the same seven.
- Another says there are [four things every harness needs](https://arxiv.org/abs/2606.10106).

The trouble is they don't line up with each other, and they all describe the same thing: the coding agents we have right now. Those change every few months. And none of them is meant to describe an agent that isn't built on a language model.

I think we need to go a level lower. Before we describe how one kind of agent is built, we should agree on what any agent has to do.

## The proposal

Every agent does the same five things:

| Primitive | What it's for |
|---|---|
| **Input handling** | Taking in what comes from the world |
| **Context assembly** | Pulling together what the decision needs |
| **Decision making** | Picking what to do |
| **Output handling** | Carrying that out |
| **Control flow** | Deciding what happens next: go again, or stop |

<div class="figure"><svg class="fp" role="img" aria-label="The five functional primitives as a cycle. The environment feeds input handling, then context assembly, decision making and output handling, which acts on the environment. Control flow encloses the four and runs the next cycle." viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg></div>

I call these the functional primitives of agency. By an agent I mean a system that senses and acts toward a goal, and keeps doing it.

The word that matters is functional. There are two questions you can ask about any part: what is it for, and how is it built? A heart is for moving blood, and it's built out of muscle. A mechanical pump is for the same thing and built completely differently. What a part is for is its **function**. How it's built is its **mechanism**.

The five are functions. They stay the same from one agent to the next. Everything you choose when you build one is mechanism.

## What each one is for

**Input handling** takes in what's coming at the agent. That's more than the outside world. An agent senses the world (exteroception), its own state (interoception), and its own actions (proprioception). When a model calls a tool and gets an answer back, that's the agent finding out what its own action did. Physiology calls that loop reafference.

**Context assembly** pulls together what the decision is going to be made from. What just came in is only part of it. There's also the goal, what's going on right now, and whatever from the past is relevant.

**Decision making** picks what to do. I'm not claiming awareness. A thermostat comparing two numbers is deciding in the sense I mean.

**Output handling** carries the decision out. Picking and doing are separate. An agent can pick an action and have it limited, changed, or refused on the way out.

**Control flow** decides what happens after: go around again, wait, or stop. People mix this up with decision making. If an agent hits a step limit and gets shut off, the decision was to keep going and control flow said no. Two different jobs.

Take any one of the five away and what's left isn't an agent.

| Take away | You're left with |
|---|---|
| Input handling | A music box. It does its thing no matter what's going on around it. |
| Context assembly | A doorbell. Signal in, signal out, nothing to weigh it against. |
| Decision making | A pipe. Only one thing can happen. |
| Output handling | A thermometer. It knows the temperature and does nothing about it. |
| Control flow | A calculator. One answer, then it's done. |

## Mechanisms make the difference

If every agent has the same five, why is a thermostat so different from a person? Because of how each one is built. The mechanisms are where all the variety comes from.

Memory is the best example.

You can build context assembly dead simple: take the instructions, take what the user just typed, hand both over. That's a working agent.

Or you can build it rich: episodic memory for what happened, semantic memory for what it knows, procedural memory for how to do things. That's a much more capable agent.

Both are doing context assembly. Memory isn't a sixth part. It's one way of building the second one.

The same goes for everything else. Tools are a way of handling output. Planning is a way of making decisions. Every design choice lands inside one of the five.

That's also why agency comes in degrees. Allen Newell and Herbert Simon wrote a thermostat as a handful of if-then rules back in 1972, as about the simplest thing you could call an agent. Start there and go up:

| Primitive | Thermostat | Plant leaning to light | Person | Coding agent |
|---|---|---|---|---|
| Input handling | Temperature sensor | Light-sensitive proteins | Senses | What you typed, tool results |
| Context assembly | Reading next to the set temperature | Light, gravity, its own state | Attention and memory | Instructions, conversation, files, memory |
| Decision making | Too cold, or not | Growth hormone shifting sides | Brain | Language model |
| Output handling | Switch on the furnace | Cells stretching, stem bends | Muscles | Showing text, running a tool |
| Control flow | Keeps checking | Keeps going until the light is even | Act, see what happened, act again | Go again, hand back, or stop |

Same five in every column. What changes is how much is going on inside each one.

## Back to the problem

So here's how this answers the question I started with.

**It gives us the terms.** To describe any agent, say how it does each of the five. Now two agents line up part against part, no matter who built them or what they're built on.

**It tells us what a harness is.** In an AI agent, the model is the mechanism for decision making. The harness is the mechanisms for the other four. The model never takes anything in or does anything on its own. Everything goes through the harness. That's why I'd write it as a harness wrapped around a model, and not the two side by side:

**Agent = Harness(Model)**

<div class="figure"><svg class="fp" role="img" aria-label="Two ways to draw an AI agent. Model plus harness: two boxes side by side, each touching the environment. Harness of model: the model sits inside the harness, and only the harness touches the environment." viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ttl" x="180" y="34" text-anchor="middle">Model + Harness</text><text class="lab" x="180" y="54" text-anchor="middle">two peers, side by side</text><rect class="key" x="50" y="84" width="110" height="70" rx="10"/><text x="105" y="123.5" text-anchor="middle">Model</text><text x="180" y="124" text-anchor="middle" style="font-size:18px">+</text><rect class="box" x="200" y="84" width="110" height="70" rx="10"/><text x="255" y="123.5" text-anchor="middle">Harness</text><rect class="env" x="30" y="214" width="300" height="50" rx="12"/><text class="lab" x="180" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M105,158 L105,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="a" d="M255,158 L255,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="wrap" d="M360,20 L360,270"/><text class="ttl" x="540" y="34" text-anchor="middle">Harness(Model)</text><text class="lab" x="540" y="54" text-anchor="middle">one inside the other</text><rect class="box" x="420" y="72" width="240" height="96" rx="12"/><text x="436" y="93">Harness</text><rect class="key" x="485" y="102" width="110" height="50" rx="10"/><text x="540" y="131.5" text-anchor="middle">Model</text><rect class="env" x="390" y="214" width="300" height="50" rx="12"/><text class="lab" x="540" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M540,172 L540,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/></svg></div>

The side-by-side version, Agent = Model + Harness, has been going around since [a LangChain post in March 2026](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness). That same post says a model needs machinery that wraps it, so I don't think we disagree. I just think the way we write it should say so.

**It lets us test one thing at a time.** Hold four of the five still and change one. That's how we find out which memory system is best for which kind of job. You can't even describe that experiment without agreeing where memory lives.

**It tells us where something broke.** The agent never got the fact. It got it and the model never saw it. The model saw it and chose wrong. It chose right and the tool failed. Or it quit too early. Five different problems, five different fixes.

**It lets us build for the job.** Once we know which mechanisms work for which tasks, we can design agents on purpose, with each of the five chosen for the work.

And when somebody reports a score, they can report it for the pair: this model, in a harness that does the five this way.

## Earlier work

None of the pieces here are new, and I'd trust it less if they were.

- **The loop.** Sensing, comparing, and acting as a loop goes back to cybernetics in the 1940s. The standard AI textbook defines an agent as something that senses its environment and acts on it.
- **The thermostat.** Newell and Simon, 1972.
- **Reafference.** Erich von Holst and Horst Mittelstaedt named it in 1950.
- **Language agents.** [CoALA](https://arxiv.org/abs/2309.02427) laid out a framework built from memory, actions, and a decision procedure, borrowing from cognitive science. It already separates a lot of what I'm separating. It's about language agents, and it doesn't split deciding from control flow.
- **Harnesses.** The [seven-layer](https://arxiv.org/abs/2605.23950) and [seven-subsystem](https://arxiv.org/abs/2609.00006) papers describe today's coding agents carefully. The [four-element paper](https://arxiv.org/abs/2606.10106) uses the same test I use above: pull a part out and see what breaks. It asks what makes a good harness for a language model. I'm asking what any agent has to do.
- **Whether model and harness just add up.** [One study](https://arxiv.org/abs/2604.00594) found a model's ability and a harness's ability mostly add together. Other studies found the two affect each other. That's still open.

What I'm adding is a level underneath all of that: five functions that hold for any agent, with the mechanisms left open.

## Challenge it

This is a proposal, and I want it tested. Any one of these would break it:

- An agent that's missing one of the five.
- Two of the five that turn out to be the same job.
- A part of some agent that it truly needs and that doesn't fit in any of the five.

I've looked and haven't found one. If you do, I want to hear it.
