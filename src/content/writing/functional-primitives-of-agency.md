---
title: "Functional Primitives of Agency"
description: "A proposal for comparing agents: five functions every agent performs, from a thermostat to a coding agent. What differs is how each one is built."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
---

I want to propose something simple. Every agent does the same five things: it takes something in, it pulls together what it needs, it decides, it acts, and it figures out what happens next. I call those input handling, context assembly, decision making, output handling, and control flow. Together they're the functional primitives of agency.

A thermostat does all five. So does a plant, a person, and a coding agent. What changes from one to the next is how each of the five is built, and nothing else.

I'm a builder. I build agents and the harnesses they run in, and before that I spent years in operations and cloud infrastructure building systems that did these same five jobs without a model in the middle. I'm writing this because the field I work in has a problem it keeps running into, and I think the fix sits one level lower than where most people are looking.

## The problem

We can't compare one agent to another, and we can't tell how much a harness changes what a model can do, because nobody describes agents in the same terms.

In AI we compare models all day. But a model on its own doesn't do anything. It runs inside a harness, which is everything around the model that lets it take in a request, remember things, run tools, and keep going. And the harness changes the results.

This isn't a new complaint. [AI Agents That Matter](https://arxiv.org/abs/2407.01502) showed that the way agents get evaluated isn't standardized and the results don't reproduce. More recently, [a paper with a blunt title](https://arxiv.org/abs/2605.23950) argued that the harness often matters more than the model, at least on long tasks with models that are close in ability. Other studies have found a huge harness effect with small models and very little with the best ones. How much it matters, and when, isn't settled. That it matters isn't in question.

So the ask going around is reasonable: if you report a score, tell us what harness you used. But tell us in what terms?

That's where it comes apart. That same paper breaks a harness into seven layers. [A study of eleven coding agents](https://arxiv.org/abs/2609.00006) breaks it into seven subsystems, and they aren't the same seven. [Another paper](https://arxiv.org/abs/2606.10106) says there are four things every harness needs. It's all careful work. But the lists don't line up, and they all describe the same thing, which is the coding agents we have right now. Those change every few months. None of them is meant to describe an agent that isn't built on a language model.

I think we need to go a level lower. Before we describe how one kind of agent is built, we should agree on what any agent has to do.

## Five things every agent does

By an agent I mean a system that senses and acts toward a goal, and keeps doing it. The goal can be simple, and somebody else can set it.

| Primitive | What it's for |
|---|---|
| **Input handling** | Taking in what comes from the world |
| **Context assembly** | Pulling together what the decision needs |
| **Decision making** | Picking what to do |
| **Output handling** | Carrying that out |
| **Control flow** | Deciding what happens next: go again, or stop |

<div class="figure"><svg class="fp" role="img" aria-label="The five functional primitives as a cycle. The environment feeds input handling, then context assembly, decision making and output handling, which acts on the environment. Control flow encloses the four and runs the next cycle." viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg></div>

The word that matters is functional. There are two questions you can ask about any part of anything: what is it for, and how is it built? A heart is for moving blood, and it's built out of muscle. A mechanical pump is for the same thing and built completely differently, which is why a machine can stand in for your heart during surgery. What a part is for is its function. How it's built is its mechanism. The five are functions. They stay the same from one agent to the next. Everything you choose when you build one is mechanism.

Input handling takes in what's coming at the agent, and that's more than the outside world. An agent senses the world, which physiology calls exteroception. It senses its own state, which is interoception. And it senses its own actions, which is proprioception. When a model calls a tool and gets an answer back, that's the agent finding out what its own action did. Erich von Holst and Horst Mittelstaedt named that loop reafference back in 1950.

Context assembly pulls together what the decision is going to be made from. What just came in is only part of it. There's also the goal, what's going on right now, and whatever from the past is relevant.

Decision making picks what to do. I'm not claiming awareness. A thermostat comparing two numbers is deciding in the sense I mean.

Output handling carries the decision out. Picking and doing are separate. An agent can pick an action and have it limited, changed, or refused on the way out.

Control flow decides what happens after: go around again, wait, or stop. People mix this up with decision making, so here's the difference. If an agent hits a step limit and gets shut off, the decision was to keep going and control flow said no. Those are two different jobs.

Why these five? Because if you take any one away, what's left isn't an agent. Take away input handling and you've got a music box, doing its thing no matter what's going on around it. Take away context assembly and you've got a doorbell: signal in, signal out, nothing to weigh it against. Take away decision making and you've got a pipe, where only one thing can happen. Take away output handling and you've got a thermometer, which knows the temperature and does nothing about it. Take away control flow and you've got a calculator: one answer, then it's done.

I didn't come up with that test. The four-element paper I mentioned does the same thing for its parts of a harness: pull one out and see what breaks. The difference is the question. That paper asks what makes a good harness for a language model. I'm asking what any agent has to do.

## Mechanisms make the difference

If every agent has the same five, why is a thermostat so different from a person? Because of how each one is built. The mechanisms are where all the variety comes from.

Memory is the best example I know. You can build context assembly dead simple: take the instructions, take what the user just typed, hand both over. That's a working agent. Or you can build it rich, with episodic memory for what happened, semantic memory for what it knows, and procedural memory for how to do things. That's a much more capable agent. But both are doing context assembly. Memory isn't a sixth part. It's one way of building the second one.

The same goes for everything else. Tools are a way of handling output. Planning is a way of making decisions. Every design choice lands inside one of the five.

That's also why agency comes in degrees. Back in 1972, Allen Newell and Herbert Simon wrote a thermostat as a handful of if-then rules, as about the simplest thing you could call an agent. Start there and go up.

| Primitive | Thermostat | Plant leaning to light | Person | Coding agent |
|---|---|---|---|---|
| Input handling | Temperature sensor | Light-sensitive proteins | Senses | What you typed, tool results |
| Context assembly | Reading next to the set temperature | Light, gravity, its own state | Attention and memory | Instructions, conversation, files, memory |
| Decision making | Too cold, or not | Growth hormone shifting sides | Brain | Language model |
| Output handling | Switch on the furnace | Cells stretching, stem bends | Muscles | Showing text, running a tool |
| Control flow | Keeps checking | Keeps going until the light is even | Act, see what happened, act again | Go again, hand back, or stop |

Same five in every column. A thermostat has a little agency and a person has a lot, and the difference isn't which of the five they have. It's how much is going on inside each one.

I'm not the first to try to organize this for AI. [CoALA](https://arxiv.org/abs/2309.02427) laid out a framework for language agents built from memory, actions, and a decision procedure, borrowing from cognitive science, and it already separates a lot of what I'm separating. It's about language agents, though, and it doesn't split deciding from control flow. What I'm after is the layer underneath, the part that would still be true if you swapped the language model for a rule or a brain.

## What a harness is

This gives us a plain answer to what a harness is. In an AI agent, the model is the mechanism for decision making. The harness is the mechanisms for the other four.

The model never takes anything in on its own, and it never does anything on its own. Everything goes through the harness. That's why I'd write it as a harness wrapped around a model, and not the two side by side.

**Agent = Harness(Model)**

<div class="figure"><svg class="fp" role="img" aria-label="Two ways to draw an AI agent. Model plus harness: two boxes side by side, each touching the environment. Harness of model: the model sits inside the harness, and only the harness touches the environment." viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ttl" x="180" y="34" text-anchor="middle">Model + Harness</text><text class="lab" x="180" y="54" text-anchor="middle">two peers, side by side</text><rect class="key" x="50" y="84" width="110" height="70" rx="10"/><text x="105" y="123.5" text-anchor="middle">Model</text><text x="180" y="124" text-anchor="middle" style="font-size:18px">+</text><rect class="box" x="200" y="84" width="110" height="70" rx="10"/><text x="255" y="123.5" text-anchor="middle">Harness</text><rect class="env" x="30" y="214" width="300" height="50" rx="12"/><text class="lab" x="180" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M105,158 L105,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="a" d="M255,158 L255,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="wrap" d="M360,20 L360,270"/><text class="ttl" x="540" y="34" text-anchor="middle">Harness(Model)</text><text class="lab" x="540" y="54" text-anchor="middle">one inside the other</text><rect class="box" x="420" y="72" width="240" height="96" rx="12"/><text x="436" y="93">Harness</text><rect class="key" x="485" y="102" width="110" height="50" rx="10"/><text x="540" y="131.5" text-anchor="middle">Model</text><rect class="env" x="390" y="214" width="300" height="50" rx="12"/><text class="lab" x="540" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M540,172 L540,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/></svg></div>

The side-by-side version, Agent = Model + Harness, has been going around since [a LangChain post in March 2026](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness). That same post says a model needs machinery that wraps it, so I don't think we really disagree. I just think the way we write it should say so.

There's one question the plus sign raises that I want to be straight about. Do a model's ability and a harness's ability simply add up? [One study](https://arxiv.org/abs/2604.00594) found they mostly do. Others found the two affect each other, so the best model in one harness isn't the best in another. That's still open, and nothing I'm proposing depends on which way it goes.

It also explains why the harness pulls so hard on what an agent can do. The better the harness, the more the agent knows about what's happening around it and to it. The more it knows, the more there is to assemble. And a model can only decide from what it's shown.

## What we get from this

Go back to where I started. We couldn't compare agents because we had no shared terms. Now we have five.

To describe any agent, you say how it does each of the five. Two agents then line up part against part, no matter who built them or what they're built on. When somebody reports a score, they can report it for the pair: this model, in a harness that does the five this way.

It also gives us a way to actually run the experiments. Hold four of the five still and change one. That's how we find out which memory system is best for which kind of job. You can't even describe that experiment without agreeing on where memory lives.

And it tells us where something broke. Maybe the agent never got the fact. Maybe it got it and the model never saw it. Maybe the model saw it and chose wrong, or chose right and the tool failed, or the whole thing quit too early. Those are five different problems with five different fixes, and right now we mostly call all of them "the agent messed up."

Where I really want this to go is purpose-built design. Once we know which mechanisms work for which tasks, we can stop building one harness for everything and start building agents on purpose, with each of the five chosen for the work it's going to do.

None of the pieces here are new. The loop of sensing, comparing, and acting goes back to cybernetics in the 1940s, and the standard AI textbook defines an agent as something that senses its environment and acts on it. What I'm adding is the claim that it comes down to these five, for any agent, with the mechanisms left open.

That's a claim, and it could be wrong. It would take an agent that's missing one of the five, or two of the five that turn out to be the same job, or a part some agent truly needs that doesn't fit in any of them. I've looked and haven't found one. I'm putting this out so other people can look harder than I did, and if you find one, I want to hear it.
