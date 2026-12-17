---
title: "Functional Primitives of Agency"
description: "Five functions I propose every agent has, and how they give AI builders a common vocabulary for comparing agents."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
imageAlt: "Functional Primitives of Agency. A cycle of input handling, context assembly, decision making and output handling, enclosed by control flow."
---

## The proposal

Frontier AI struggles to compare agents because it lacks the vocabulary.[^1] I'm proposing five functional primitives of agency to fix that: input handling, context assembly, decision making, output handling, and control flow.

I worked them out while building and using agent harnesses, to get past my own trouble comparing agents. I suspect they'll let us compare agents scientifically: hold four primitives constant, change the mechanisms in the fifth, and measure what happens.

I also believe they go a level deeper than AI and describe agency in all its variations, from a thermostat to a person to a coding agent, with only the mechanisms differing. If I'm wrong, they still give agent builders a common vocabulary.

I'll start with what an agent is and what I mean by function and mechanism. Then I'll define the five primitives one at a time. I'll close with a counterargument, a summary, and next steps.

## What an agent is

An agent is a system that exists and interacts within an environment, sensing and taking actions in pursuit of a goal.[^2] Pick that definition apart and you can see what an agent does. It exists within an environment. It takes something in from that environment. It does something with it internally. And it acts back on the environment, all in pursuit of a goal. Nothing in that says an agent has to be smart, or alive, or the one who picked the goal. A thermostat qualifies.[^3] So does a person, and so does a coding agent.

## What I mean by function and mechanism

A function is a job that has to get done. A mechanism is how a particular agent is built to do it. A heart and a mechanical pump are built nothing alike, but they do the same job: same function, different mechanisms. Today we describe agents by their mechanisms, and every team's list is different.[^4] I describe them by their functions, because functions hold still while mechanisms change.

## The five functional primitives

A functional primitive is a function an agent can't do without. There are five, and each one comes out of the definition of an agent. Here they are in the order a signal moves through.

<figure class="figure"><svg class="fp" role="img" aria-labelledby="fp1-title fp1-desc" viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><title id="fp1-title">The five functional primitives of agency drawn as a cycle</title><desc id="fp1-desc">The environment feeds input handling. Input handling passes to context assembly, then decision making, then output handling, which acts on the environment. Control flow encloses the four and decides whether the cycle runs again or stops.</desc><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg><figcaption>Figure 1. The five functional primitives of agency. The agent senses and acts on its environment, and control flow decides whether there is a next cycle.</figcaption></figure>

### 1. Input handling

An agent senses, so something has to take the signal in. That's input handling. The signal can come from the world, from the agent's own state, or from the result of its own last action.[^5] Input handling ends once the signal is inside. What happens to it next is another job.

For a language agent, that settles whether a tool is sensing or acting. It's both. Sending the tool call out is output handling, and the result coming back is input handling.

The mechanisms differ in what an agent can take in. Claude Code takes input from a command line. Hermes takes it from a command line, the web, and 28 other channels, and marks tool results as untrusted.[^6] To compare input handling, send two agents the same signals and check what each one received.

### 2. Context assembly

An agent pursues a goal, so what came in has to be set beside the goal and whatever else the agent holds. That's context assembly. It begins where input handling ends, and it ends when the decision maker has what it will decide on. An agent can receive a file and still leave it out of what the model sees.[^7]

Memory lives here. It isn't a sixth primitive. It's a mechanism for context assembly, and so is learning, which a thermostat gets along without.

The mechanisms differ in what gets remembered and what gets shown. Claude Code keeps a memory folder per project. Codex has a background agent maintain its memory. Hermes keeps two small memory files.[^6] To compare them, hold everything else constant and swap the memory mechanism. In one study, keeping state in files raised a benchmark score from 44.4 to 58.3, and compressing context dropped it to 36.1.[^8]

### 3. Decision making

Something has to pick what to do. That's decision making, and it's only the picking. A thermostat comparing two numbers is deciding in the sense I mean. The decision maker never touches the world. It works only on signals: a signal comes in and a signal goes out. That's why the other four have to exist.

In a language agent, the model is the mechanism for decision making, and the harness is the mechanisms for the other four. I write that as **Agent = Harness(Model)**, because only the harness touches the world.[^9]

The mechanisms differ in what does the picking. Claude Code uses Anthropic's models, Codex uses OpenAI's, and Hermes can use models from many providers.[^6] This is the one comparison the industry already runs: keep the harness and change the model.

### 4. Output handling

An agent acts, so something has to carry the choice out. That's output handling. It's a separate job from picking, because a choice can be limited, changed, or refused on the way out. It begins when a choice is made and ends when the choice has taken effect or been stopped.

The mechanisms are tools, permission checks, and sandboxes. Claude Code has 43 tools and three layers of permission. Codex has 25 to 30 tools, four layers of permission, and a built-in sandbox. Hermes has 69 tools and command rules with a floor that can't be switched off.[^6] To compare output handling, hand two agents the same choices and check what ran.

### 5. Control flow

An agent does all this over time, so something has to decide when the work starts, whether it goes again, and when it stops. That's control flow. It's a separate job from decision making, because it can overrule the decision. A model can ask for one more turn and hit a step limit, or try to stop and get sent back to work.

The mechanisms differ in who gets the last word. Claude Code and Codex end a turn when the model says it's done. Hermes has a 90-step budget and a check that sends the model back to work if it changed code without testing it.[^6] To compare control flow, run the same model on the same tasks with a check like that turned on and off. It matters: in one study, 21 of 66 runs that timed out had already finished the job correctly, and the controller never stopped them.[^8]

## Counterargument

The strongest objection I know is that models are absorbing the harness, so these lines won't last. One team trained a harness's behavior into a model, took that harness away, and the model did better than it had with the harness attached.[^10]

I agree with the result and not with the word absorbing. The model is getting good at using a harness by training inside one, the way an athlete gets better by training in their own body until the two work as one. The body still does the running. That model still ran inside a harness, only a smaller one. The mechanism for decision making got better, and the five jobs stayed where they were.

## Summary

The five functional primitives of agency are input handling, context assembly, decision making, output handling, and control flow. They add up to three things.

The first is a shared way to describe any agent that exists.

| Primitive | Claude Code | Codex | Hermes |
|---|---|---|---|
| Input handling | Command line | Command line and terminal | Command line, web, and 28 other channels |
| Context assembly | A memory folder per project | Memory kept by a background agent | Two small memory files |
| Decision making | Anthropic models | OpenAI models | Models from many providers |
| Output handling | 43 tools, three layers of permission | 25 to 30 tools, four layers of permission, sandbox | 69 tools, command rules that can't be switched off |
| Control flow | Ends when the model says it's done | Ends when the model says it's done | 90-step budget and a check that can send the model back |

The second is a way to compare agents by primitive: hold four constant, change the mechanisms in the fifth, and measure what happens.

The third is a possible description of agency in all its variations, from a thermostat to a person to a coding agent.

## Next steps

I'm building a base agent, the bare minimum for a language agent, with the simplest mechanism I can find in each primitive. Then I'll study memory mechanisms in context assembly, one change at a time.

If you'd draw the lines somewhere else, I want to hear it.

[^1]: Kapoor et al. (2025), [Holistic Agent Leaderboard](https://arxiv.org/abs/2510.11977), found that harnesses change accuracy and cost and are rarely compared. Zhang et al. (2026), [arXiv:2605.23950](https://arxiv.org/abs/2605.23950), point out that every benchmark score is produced by a model and a harness together.

[^2]: This follows Franklin and Graesser (1996), ["Is It an Agent, or Just a Program?"](https://www.cs.memphis.edu/~franklin/AgentProg.html), who define an agent as "a system situated within and a part of an environment that senses that environment and acts on it, over time, in pursuit of its own agenda and so as to effect what it senses in the future."

[^3]: Franklin and Graesser (1996): "A thermostat? Yes, a thermostat satisfies all the requirements of the definition, as does a bacterium." They also count goals "designed in by some other agent."

[^4]: Barbaste et al. (2026), [arXiv:2609.00006](https://arxiv.org/abs/2609.00006), describe seven subsystems. Meng et al. (2026), [Agent Harness survey](https://github.com/Gloriaameng/Awesome-Agent-Harness/blob/3f58c5daa8f47a023f68b9ac4c91c66010db095c/README.md), name six functions. Bowne-Anderson (2026), ["Stop Overengineering Your Agent Harness"](https://www.oreilly.com/radar/stop-overengineering-your-agent-harness/), lists five parts.

[^5]: Physiology calls these three kinds of sensing exteroception, interoception, and proprioception, and calls an action's result coming back to the one who acted reafference.

[^6]: The details of Claude Code, Codex, and Hermes come from Barbaste et al. (2026), who read the source code of eleven harnesses as of mid-2026. Claude Code is from a March 2026 snapshot.

[^7]: Melissa Pan et al. (2026), [arXiv:2612.05657](https://arxiv.org/abs/2612.05657), traced a failed task to an image that a tool returned and that "never reached the model," because a step in between kept only the text.

[^8]: Linyue Pan et al. (2026), [Natural-Language Agent Harnesses](https://arxiv.org/abs/2603.25723). The scores are from their module tests on a computer-use benchmark. Of the 66 timed-out runs, they write that "the task state satisfied the verifier but the controller still failed to stop" in 21.

[^9]: The usual way to write it is "Agent = Model + Harness," from Trivedy (2026), ["The Anatomy of an Agent Harness"](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness).

[^10]: Ye et al. (2026), [Harness-Zero](https://arxiv.org/abs/2609.24974). Task success rose from 23.3% to 44.3% with the specialized harness removed, against 41.7% with it attached.
