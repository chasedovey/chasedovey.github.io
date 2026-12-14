---
title: "Functional Primitives of Agency"
description: "A proposal for telling mind from body in any agent: five functions every agent performs, from a thermostat to a coding agent, and a body wrapped around a mind."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
---

## The problem

We don't have a shared way to say what's mind and what's body in an agent. So we can't really compare one agent to another.

In AI we compare models all day. But a model on its own doesn't do anything. It sits inside a harness, which is everything around the model that lets it take in a request, remember things, run tools, and keep going. The model is the mind. The harness is the body. And the body changes the results.

People have started measuring that. [AI Agents That Matter](https://arxiv.org/abs/2407.01502) showed that the way agents get evaluated isn't standardized and the results don't reproduce. [Another paper](https://arxiv.org/abs/2605.23950) argues the harness often matters more than the model, at least on long tasks with models that are close in ability. Other studies found a huge harness effect with small models and very little with the best ones. How much it matters, and when, isn't settled. That it matters isn't in question.

So the ask going around is: if you report a score, tell us what harness you used. I agree. But tell us in what terms?

That's the part nobody agrees on. One paper breaks a harness into [seven layers](https://arxiv.org/abs/2605.23950). Another breaks it into [seven subsystems](https://arxiv.org/abs/2609.00006), and they aren't the same seven. Another says there are [four things every harness needs](https://arxiv.org/abs/2606.10106). It's all good work. But it all describes today's coding agents, and the lists don't line up.

I think we need to go a level lower. Before we describe how one kind of agent is built, we should agree on what any agent has to do, and which of those jobs belong to the mind and which belong to the body.

## A self in a world

Here's where I start. From the point of view of agency, there are only two things: a self, and the world it's in.

The self exists in the world and interacts with it. It senses the world and acts on it, toward some goal, and it keeps doing that. That's what I mean by an agent. The goal can be simple, and somebody else can set it.

Everything else in this proposal is about the line between the self and the world, and what crosses it.

## The mind is inside the body

A self has a mind and a body. The usual way to picture that is two things side by side: mind plus body.

I don't think that's right. The mind is inside the body.

Your brain has never touched the world. Everything it knows came in through your body. Everything it's ever done went out through your body. The mind produces decisions, and its only way in or out is the body wrapped around it.

A language model is the same. It never sees the world. It sees what the harness shows it. It never acts. It asks, and the harness either does it or doesn't.

In AI the side-by-side picture has a formula. It's been going around since [a LangChain post in March 2026](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness): Agent = Model + Harness. I'd write it differently:

**Agent = Harness(Model)**

<div class="figure"><svg class="fp" role="img" aria-label="Two ways to draw an AI agent. Model plus harness: two boxes side by side, each touching the environment. Harness of model: the model sits inside the harness, and only the harness touches the environment." viewBox="0 0 720 290" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ttl" x="180" y="34" text-anchor="middle">Model + Harness</text><text class="lab" x="180" y="54" text-anchor="middle">two peers, side by side</text><rect class="key" x="50" y="84" width="110" height="70" rx="10"/><text x="105" y="123.5" text-anchor="middle">Model</text><text x="180" y="124" text-anchor="middle" style="font-size:18px">+</text><rect class="box" x="200" y="84" width="110" height="70" rx="10"/><text x="255" y="123.5" text-anchor="middle">Harness</text><rect class="env" x="30" y="214" width="300" height="50" rx="12"/><text class="lab" x="180" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M105,158 L105,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="a" d="M255,158 L255,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/><path class="wrap" d="M360,20 L360,270"/><text class="ttl" x="540" y="34" text-anchor="middle">Harness(Model)</text><text class="lab" x="540" y="54" text-anchor="middle">one inside the other</text><rect class="box" x="420" y="72" width="240" height="96" rx="12"/><text x="436" y="93">Harness</text><rect class="key" x="485" y="102" width="110" height="50" rx="10"/><text x="540" y="131.5" text-anchor="middle">Model</text><rect class="env" x="390" y="214" width="300" height="50" rx="12"/><text class="lab" x="540" y="243" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M540,172 L540,210" marker-start="url(#fp-a2)" marker-end="url(#fp-a2)"/></svg></div>

A body wrapped around a mind. The folks who write the plus sign mostly agree, since that same post says a model needs machinery that wraps it. I just think the way we write it ought to say so.

## How the body senses and acts

The body is where the self meets the world, so it's worth being exact about what the body does.

It has signals coming in and signals going out. Physiology calls those afferent and efferent. Coming in is sensing. Going out is acting.

The sensing comes in three kinds:

| Kind | What it senses | In a person | In an AI agent |
|---|---|---|---|
| **Exteroception** | The world outside | Seeing, hearing | What the user said, what's on a web page |
| **Proprioception** | The body's own movement | Knowing where your hand is | What its own tools just did |
| **Interoception** | The body's own state | Hungry, tired | How full its memory is, how long it's been running |

Some of those paths loop back on themselves. When you move your arm, you feel it move. The signal went out and came back. Physiology calls that reafference: your own action returning to you as sensation.

That's what a tool result is. When a model calls a tool and gets an answer back, that isn't news from the outside world. It's the agent feeling what its own hand just did.

So the body isn't one pipe in and one pipe out. It's woven through with these fields of sensing, some pointed at the world, some pointed at itself, with action going out and coming back around.

## The five functional primitives

Put the mind and the body together and ask what jobs have to get done for a self to sense the world, act on it, and keep going. I count five.

| Primitive | What it's for | Mind or body |
|---|---|---|
| **Input handling** | Taking in what comes from the world and from the body itself | Body |
| **Context assembly** | Pulling together what the decision needs | Body |
| **Decision making** | Picking what to do | Mind |
| **Output handling** | Carrying that out | Body |
| **Control flow** | Deciding what happens next: go again, or stop | Body |

<div class="figure"><svg class="fp" role="img" aria-label="The five functional primitives as a cycle. The environment feeds input handling, then context assembly, decision making and output handling, which acts on the environment. Control flow encloses the four and runs the next cycle." viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg></div>

I call these the functional primitives of agency. Here's each one.

**Input handling** takes in everything arriving on those incoming paths: the outside world, the body's own state, and the results of what the self just did.

**Context assembly** pulls together what the decision is going to be made from. What just came in is only part of it. There's also the goal, what's going on right now, and whatever from the past is relevant. This is the body getting things ready for the mind.

**Decision making** picks what to do. This is the mind, and it's the only one of the five that is. I'm not claiming awareness here. A thermostat comparing two numbers is deciding in the sense I mean.

**Output handling** carries the decision out. The mind picks. The body does. And the body can limit it, change it, or refuse.

**Control flow** decides what happens after. Go around again, wait, or stop. People mix this up with decision making, so here's the difference. If an agent hits a step limit and gets shut off, the mind wanted to keep going and control flow said no. Two different jobs.

One honest note. In a real AI harness the main model isn't always the only thing deciding. Some decisions are plain rules in the code, and sometimes a second, smaller model checks the first. That doesn't change the five. Deciding is a job, and more than one part can do it.

### Why these five

Take any one away and what's left isn't an agent.

| Take away | You're left with |
|---|---|
| Input handling | A music box. It does its thing no matter what's going on around it. |
| Context assembly | A doorbell. Signal in, signal out, nothing to weigh it against. |
| Decision making | A pipe. Only one thing can happen. |
| Output handling | A thermometer. It knows the temperature and does nothing about it. |
| Control flow | A calculator. One answer, then it's done. |

That's also my answer to what isn't an agent. The world is full of things that aren't: a rock, a thermometer, a music box. Each one is missing at least one of the five.

## Function and mechanism

There are two questions you can ask about any part: what is it for, and how is it built?

A heart is for moving blood. It's built out of muscle. A mechanical pump is for the same thing and built completely differently, which is why a machine can stand in for your heart during surgery.

What a part is for is its function. How it's built is its mechanism. The five primitives are functions. Every choice you make when you build one is mechanism.

Memory is the best example I know.

People talk about memory like it's its own part of an agent. I don't think it is. Memory is one way of doing context assembly.

You can build context assembly dead simple: take the instructions, take what the user just typed, hand both to the model. That's a working agent.

Or you can build it more like a person: episodic memory for what happened, semantic memory for what it knows, procedural memory for how to do things. That's a much more capable agent.

Both are context assembly. One is a simple mechanism and one is a rich mechanism, for the same function.

That puts memory in the body, not the mind. I know that's a strong thing to say about people, where we usually count memory as part of the mind. But it follows from the picture: the mind decides, and the body gets it what it needs to decide. I'd like to hear the case against it.

The same goes for the rest. Tools are a way of handling output. Planning is a way of making decisions. Every design choice lands inside one of the five.

## Degrees of agency

Agency isn't on or off. It comes in degrees, and the degree depends on the mechanisms inside each function.

Back in 1972, Allen Newell and Herbert Simon wrote a thermostat as a handful of if-then rules, as about the simplest thing you could call an agent. I start there too.

**A thermostat.**

| Primitive | How it's built |
|---|---|
| Input handling | A temperature sensor |
| Context assembly | The reading next to the temperature you set |
| Decision making | A comparison: too cold, or not |
| Output handling | A switch that turns the furnace on |
| Control flow | It just keeps checking |

**A plant leaning toward a window.**

| Primitive | How it's built |
|---|---|
| Input handling | Light-sensitive proteins in the tip of the shoot |
| Context assembly | Where the light is, plus gravity, plus what state the plant is in |
| Decision making | Growth hormone moving to the shaded side |
| Output handling | Cells on that side stretching, which bends the stem |
| Control flow | Keeps going until the light is even |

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

Same five every time. A thermostat has a little agency and a person has a lot. The difference isn't which of the five they have. It's how much is going on inside each one.

This is also why I think the body matters so much. The better the body, the more the self knows about what's going on around it and inside it. The more it knows, the more there is to assemble. And the mind can only decide from what it's given. Give a great mind a poor body and it's deciding half blind.

## What this lets us do

- **Say what's mind and what's body.** In any agent, built out of anything.
- **Describe any agent the same way.** Say how it does each of the five. Now two agents line up part against part.
- **Report the pair.** A score belongs to a mind and a body together. A score for a model alone is a score for a harness nobody named.
- **Test one thing at a time.** Hold four still and change one. That's how we find out which memory system is best for which job.
- **Find where it broke.** It never got the fact. It got it and the model never saw it. The model saw it and chose wrong. It chose right and the tool failed. Or it quit too early. Five different problems, five different fixes.
- **Build for the job.** Once we know which mechanisms work for which tasks, we can design agents on purpose, with each of the five chosen for the work.

## A world of selves

Here's where I think this goes. I can't prove this part yet, so take it as a direction and not a finding.

If all there is, from the point of view of agency, is a self in a world, then we can build it from both ends. Make a world. Start putting selves in it. Give them different mechanisms, so they have different degrees of agency. Leave plenty of things in there that aren't agents at all.

One self's output is another self's input. So they start to affect each other, and things happen that nobody designed. That's how the universe already works: agents and non-agents, all degrees, interacting.

The five primitives don't need anything added for that. They just repeat, self after self.

## Earlier work

None of the pieces here are new, and I'd trust it less if they were.

- **The loop.** Sensing, comparing, and acting as a loop goes back to cybernetics in the 1940s. The standard AI textbook defines an agent as something that senses its environment and acts on it.
- **The thermostat.** Newell and Simon, 1972.
- **The body's senses.** Exteroception, proprioception, and interoception are standard terms from physiology. Reafference comes from Erich von Holst and Horst Mittelstaedt, who named the principle in 1950.
- **Language agents.** [CoALA](https://arxiv.org/abs/2309.02427) laid out a framework built from memory, actions, and a decision procedure, borrowing from cognitive science. It already separates a lot of what I'm separating. It's about language agents, and it doesn't split deciding from control flow.
- **Harnesses.** The [seven-layer](https://arxiv.org/abs/2605.23950) and [seven-subsystem](https://arxiv.org/abs/2609.00006) papers describe today's coding agents carefully. The [four-element paper](https://arxiv.org/abs/2606.10106) uses the same test I use above: pull a part out and see what breaks. It asks what makes a good harness for a language model. I'm asking what makes anything an agent.
- **Whether mind and body just add up.** [One study](https://arxiv.org/abs/2604.00594) found a model's ability and a harness's ability mostly add together, which is fair evidence for the plus sign. Other studies found the two affect each other. That's still open, and my case for wrapping doesn't depend on it.

What I'm adding is three things. I'm going a level lower, to what any agent has to do. I'm saying which of those jobs is the mind and which are the body. And I'm saying it's the same five for a thermostat, a plant, a person, or a coding agent.

## Prove me wrong

I'm putting this out as a proposal, and I want it challenged. Any one of these would do it:

- An agent that's missing one of the five.
- Two of the five that turn out to be the same job.
- A part of some agent that it truly needs and that doesn't fit in any of the five.
- A good reason the mind isn't inside the body, or that memory belongs to the mind.

I've looked for the first three and haven't found one. The fourth is where I expect the best arguments. If you've got one, I want to hear it.
