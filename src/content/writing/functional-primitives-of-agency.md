---
title: "Functional Primitives of Agency"
description: "Every agent, from a thermostat to a coding agent, does the same five things. What changes is how each one is built. A plain proposal for comparing agents."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
---

Here's what I'm proposing. Every agent does the same five things:

1. **Input handling.** It takes something in.
2. **Context assembly.** It pulls together what it needs to decide.
3. **Decision making.** It picks what to do.
4. **Output handling.** It does it.
5. **Control flow.** It figures out what happens next.

I call these the functional primitives of agency. A thermostat does all five. So does a plant, a person, and a coding agent. The only thing that changes from one to the next is how each of the five is built.

That's the whole idea. The rest of this is why I think it's true and why it's useful.

## The problem I'm trying to solve

Right now nobody has a good way to compare one agent to another.

We compare models all day. But a model on its own doesn't do anything. It sits inside a harness, which is everything around the model that lets it take in a request, remember things, run tools, and keep going. And the harness changes the results.

People have started measuring this. One group ran the same models in different harnesses and [argued the harness often matters more than the model](https://arxiv.org/abs/2605.23950), at least on long tasks with models that are close in ability. Other studies found the harness made a huge difference with small models and very little difference with the best ones. So it's not settled how much it matters, or when. But nobody's arguing it doesn't matter.

So folks are saying: if you report a score, tell us what harness you used. I agree. But tell us in what terms?

That's where it falls apart. One paper breaks a harness into [seven layers](https://arxiv.org/abs/2605.23950). Another breaks it into [seven subsystems](https://arxiv.org/abs/2609.00006), and they're not the same seven. Another says there are [four things every harness needs](https://arxiv.org/abs/2606.10106). They're all good work. But they're all describing today's coding agents, and they don't line up with each other.

I think we need to go a level lower. Before we describe how a coding agent is built, we should agree on what any agent has to do. Then every one of those descriptions has something to line up against.

## What it's for, and how it's built

There are two questions you can ask about any part of anything: what is it for, and how is it built?

A heart is for moving blood. It's built out of muscle. A mechanical pump is for the same thing and it's built completely differently. That's why a machine can stand in for your heart during surgery.

What a part is for is its **function**. How it's built is its **mechanism**.

Most of what gets written about agents is about mechanisms: this one has a tool registry, that one has a memory store, this one uses a planner. That stuff changes every few months. What those parts are for doesn't change.

So the five primitives are functions. Everything you choose when you build one is mechanism.

## The five

By an agent I mean a system that senses and acts toward a goal, and keeps doing it. The goal can be simple, and somebody else can set it.

| Primitive | What it's for |
|---|---|
| **Input handling** | Taking in what comes from the world |
| **Context assembly** | Pulling together what the decision needs |
| **Decision making** | Picking what to do |
| **Output handling** | Carrying that out in the world |
| **Control flow** | Deciding what happens next: go again, or stop |

<div class="figure"><svg class="fp" role="img" aria-label="The five functional primitives as a cycle. The environment feeds input handling, then context assembly, decision making and output handling, which acts on the environment. Control flow encloses the four and runs the next cycle." viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg></div>

Two of these get mixed up, so let me separate them. Decision making picks the action. Control flow is what happens after: whether you go around again. If an agent hits a step limit and gets shut off, the model wanted to keep going and control flow said no. Those are two different jobs.

## From a thermostat to a coding agent

Back in 1972, Allen Newell and Herbert Simon wrote a thermostat as a handful of if-then rules to show about the simplest thing you could call an agent. I like starting there too, because if the five hold for a thermostat and for a coding agent, they hold for a lot in between.

**A thermostat.**

| Primitive | How it's built |
|---|---|
| Input handling | A temperature sensor |
| Context assembly | The reading next to the temperature you set |
| Decision making | A comparison: too cold, or not |
| Output handling | A switch that turns the furnace on |
| Control flow | It just keeps checking |

That's barely an agent, and it still does all five. Take away the temperature you set and it's got nothing to compare against.

**A plant leaning toward a window.**

| Primitive | How it's built |
|---|---|
| Input handling | Light-sensitive proteins in the tip of the shoot |
| Context assembly | Where the light is, plus gravity, plus what state the plant is in |
| Decision making | Growth hormone moving to the shaded side |
| Output handling | Cells on that side stretching, which bends the stem |
| Control flow | Keeps going until the light is even |

I'm not saying a plant thinks. I'm saying it takes in signals and ends up doing one thing and not another. That's all I mean by deciding.

**A person.**

| Primitive | How it's built |
|---|---|
| Input handling | Your senses |
| Context assembly | What you're paying attention to, plus what you remember |
| Decision making | Your brain |
| Output handling | Your muscles |
| Control flow | Do something, see what happened, do the next thing |

**A coding agent.**

| Primitive | How it's built |
|---|---|
| Input handling | What you typed, what its tools returned, you interrupting it |
| Context assembly | Its instructions, the conversation, the files it read, what it remembers |
| Decision making | A language model |
| Output handling | Showing you text, or running a tool |
| Control flow | Go again, hand it back to you, or stop |

Same five every time. A thermostat has a little bit of agency and a person has a lot. The difference isn't which of the five they have. It's how much is going on inside each one.

## Why you can't drop one

Take any one away and what's left isn't an agent.

| Take away | You're left with |
|---|---|
| Input handling | A music box. It does its thing no matter what's going on around it. |
| Context assembly | A doorbell. Signal in, signal out, nothing to weigh it against. |
| Decision making | A pipe. Only one thing can happen. |
| Output handling | A thermometer. It knows the temperature and does nothing about it. |
| Control flow | A calculator. One answer, then it's done. |

A thermometer and a thermostat both read the temperature. Only one of them does something about it.

I didn't invent this kind of argument. [One of those harness papers](https://arxiv.org/abs/2606.10106) does the same thing for its four parts of a harness: pull one out, see what breaks. The difference is the question. That paper asks what makes a good harness for a language model. I'm asking what makes anything an agent.

## Memory is the best example

Here's the example that I think makes the whole thing click.

People talk about memory like it's its own part of an agent. I don't think it is. Memory is one way of doing context assembly.

You can build context assembly dead simple: take the instructions, take what the user just typed, hand both to the model. Done. That's a working agent.

Or you can build it the way a person works. You can give it episodic memory for what happened, semantic memory for what it knows, and procedural memory for how to do things. That's a much more capable agent.

Both of those are context assembly. One is a simple mechanism and one is a fancy mechanism for the exact same function.

And that's what makes them comparable. If I want to know which memory design is best for a certain kind of job, I keep the other four the same, swap that one piece, and measure. I can't even describe that experiment unless we agree that memory lives inside context assembly.

Same goes for the rest. Tools are a way of handling output. Planning is a way of making decisions. Every design choice lands inside one of the five.

## The mind and the body

This runs right into the old mind-body question, and I think it's the most important part.

People tend to talk like an agent is a mind plus a body. Two things, side by side. In AI the version of that is a formula that's been going around since [a LangChain post in March 2026](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness): Agent = Model + Harness.

I think the plus sign is wrong. Here's how I'd write it:

**Agent = Harness(Model)**

<div class="figure"><svg class="fp" role="img" aria-label="Two ways to draw an AI agent. Model plus harness: two boxes side by side, each touching the environment. Harness of model: the model sits inside the harness, and only the harness touches the environment." viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ttl" x="180" y="34" text-anchor="middle">Model + Harness</text><text class="lab" x="180" y="54" text-anchor="middle">two peers, side by side</text><rect class="key" x="50" y="84" width="110" height="70" rx="10"/><text x="105" y="123.5" text-anchor="middle">Model</text><text x="180" y="124" text-anchor="middle" style="font-size:18px">+</text><rect class="box" x="200" y="84" width="110" height="70" rx="10"/><text x="255" y="123.5" text-anchor="middle">Harness</text><rect class="env" x="30" y="214" width="300" height="50" rx="12"/><text class="lab" x="180" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M105,158 L105,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="a" d="M255,158 L255,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="wrap" d="M360,20 L360,270"/><text class="ttl" x="540" y="34" text-anchor="middle">Harness(Model)</text><text class="lab" x="540" y="54" text-anchor="middle">one inside the other</text><rect class="box" x="420" y="72" width="240" height="96" rx="12"/><text x="436" y="93">Harness</text><rect class="key" x="485" y="102" width="110" height="50" rx="10"/><text x="540" y="131.5" text-anchor="middle">Model</text><rect class="env" x="390" y="214" width="300" height="50" rx="12"/><text class="lab" x="540" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M540,172 L540,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/></svg></div>

The mind doesn't sit next to the body. The mind is inside it. Your brain has never touched the world. Everything it knows came in through your body, and everything it's ever done went out through your body. The mind is something that produces decisions, and its only way in or out is the body wrapped around it.

A model is the same. It never sees the world. It sees what the harness shows it. It never acts. It asks, and the harness either does it or doesn't.

So an agent isn't a mind plus a body. It's a body wrapped around something that decides. The harness does four of the five. The model does the deciding. The folks who write the plus sign mostly agree with that, since the same post says a model needs machinery that wraps it. I just think the way we write it should say so.

One thing I'll be straight about. In a real harness the model isn't the only thing deciding. Some decisions are plain rules in the code, and sometimes there's a second, smaller model checking the first one. That's fine. Deciding is a function, and more than one part can do it.

## Why the body matters so much

Your nervous system has signals coming in and signals going out. Afferent is coming in. Efferent is going out. And when you do something and feel yourself doing it, that signal has its own name: reafference. It's your own action coming back to you.

An agent works the same way. When a model calls a tool and gets a result, that's reafference. It isn't news from the outside world. It's the agent feeling what its own hand just did.

You can take it further, loosely. A body has three kinds of sensing:

| Sense | In a person | In an agent |
|---|---|---|
| Sensing the outside world | Seeing, hearing | What the user said, what's on a web page |
| Sensing your own movement | Knowing where your hand is | What its own tools just did |
| Sensing your own insides | Hungry, tired | How full its memory is, how long it's been running |

The technical names are exteroception, proprioception, and interoception. A harness is all three woven together.

And this is why I think the harness has such a pull on what an agent can do. The better the body, the more the agent knows about what's going on around it and inside it. The more it knows, the more there is to assemble into context. And the model can only decide from what it's shown.

Give a great mind a poor body and it's deciding half blind.

## What this lets us do

- **Describe any agent the same way.** Say how it does each of the five. Now two agents line up part against part.
- **Report the pair.** A score belongs to a model and a harness together. A score for a model alone is a score for a harness nobody named.
- **Test one thing at a time.** Hold four still and change one. That's how we find out which memory system is best for which job, or which way of handling tool output works better.
- **Find where it broke.** It never got the fact. It got it and the model never saw it. The model saw it and chose wrong. It chose right and the tool failed. Or it quit too early. Those are five different problems with five different fixes.
- **Build for the job.** Once we know which mechanisms work for which tasks, we can design agents on purpose for the work they're going to do.

That last one is where I want this to go. Not one harness for everything. Designs that are purpose-built, where each of the five is chosen for the job.

## Where this fits with what's already out there

None of the pieces here are new, and I'd trust it less if they were.

The loop of sensing, comparing, and acting goes back to the 1940s. The standard AI textbook says an agent senses its environment and acts on it. Newell and Simon had the thermostat.

For language agents, [CoALA](https://arxiv.org/abs/2309.02427) laid out a framework built from memory, actions, and a decision procedure, borrowing from cognitive science. It's good, and it already separates a lot of what I'm separating. It's about language agents, and it doesn't split deciding from control flow.

The harness papers I mentioned describe today's coding agents carefully and in detail. And [one study](https://arxiv.org/abs/2604.00594) found that a model's ability and a harness's ability mostly just add up, which is fair evidence for the plus sign that I don't want to hide. Other studies found the two affect each other. That's still open.

What I'm adding is three things. I'm going a level lower, to what any agent has to do. I'm saying it's the same five whether you're looking at a thermostat, a plant, a person, or a coding agent. And I'm saying the model sits inside the harness, not beside it.

## How to prove me wrong

It'd take one of three things:

- An agent that's missing one of the five.
- Two of the five that turn out to be the same job.
- A part of some agent that it truly needs and that doesn't fit in any of the five.

I've looked and I haven't found one. I'm putting this out there so other people can look harder than I did.
