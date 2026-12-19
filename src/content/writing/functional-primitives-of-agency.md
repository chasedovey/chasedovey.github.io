---
title: "Functional Primitives of Agency"
description: "Five things every agent has to do, worked out from the definition of an agent, and how agreeing on them lets us compare AI agents."
date: 2026-12-14
image: /writing/functional-primitives-of-agency/share.png
imageAlt: "Functional Primitives of Agency. A cycle of input handling, context assembly, decision making and output handling, enclosed by control flow."
---

## The proposal

Frontier AI struggles to compare agents, because we keep arguing over what to call their parts instead of focusing on the intent of the parts.[^1] I propose that we align on the intent, not the terms, and work backward from the definition of an agent to arrive at a common understanding.

An agent is a system that exists and interacts within an environment, sensing and taking actions in pursuit of a goal.[^2] If we assume that definition is accurate, we know five things an agent must do. It must accept inputs. It must assemble them into context that is high signal and low noise. It must decide how to act. It must carry its actions into the environment. And it must loop back and do it again.

I call these input handling, context assembly, decision making, output handling, and control flow. Use other names if you like, as long as we mean the same five things.

Agree on the five and we can compare agents one part at a time: keep four the same, change how the fifth is done, and measure. Below I go through the five, back them up, answer the best objection, and say what's next.

## The five parts

Together I call these the functional primitives of agency. Here's what each one is for and where it stops.

<figure class="figure"><svg class="fp" role="img" aria-labelledby="fp1-title fp1-desc" viewBox="0 0 720 326" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px"><title id="fp1-title">The five functional primitives of agency drawn as a cycle</title><desc id="fp1-desc">The environment feeds input handling. Input handling passes to context assembly, then decision making, then output handling, which acts on the environment. Control flow encloses the four and decides whether the cycle runs again or stops.</desc><defs><marker id="fp-a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="wrap" x="20" y="18" width="680" height="170" rx="14"/><text class="lab" x="38" y="42">CONTROL FLOW</text><path class="a" d="M594,88 L594,62 L114,62 L114,86" marker-end="url(#fp-a1)"/><text class="lab" x="354" y="54" text-anchor="middle">next cycle</text><rect class="box" x="44" y="88" width="140" height="56" rx="10"/><text x="114" y="120.5" text-anchor="middle">Input handling</text><rect class="box" x="204" y="88" width="140" height="56" rx="10"/><text x="274" y="120.5" text-anchor="middle">Context assembly</text><rect class="key" x="364" y="88" width="140" height="56" rx="10"/><text x="434" y="120.5" text-anchor="middle">Decision making</text><rect class="box" x="524" y="88" width="140" height="56" rx="10"/><text x="594" y="120.5" text-anchor="middle">Output handling</text><path class="a" d="M184,116 L202,116" marker-end="url(#fp-a1)"/><path class="a" d="M344,116 L362,116" marker-end="url(#fp-a1)"/><path class="a" d="M504,116 L522,116" marker-end="url(#fp-a1)"/><rect class="env" x="20" y="250" width="680" height="56" rx="14"/><text class="lab" x="360" y="282" text-anchor="middle">ENVIRONMENT</text><path class="a" d="M114,250 L114,146" marker-end="url(#fp-a1)"/><text class="lab" x="126" y="222">senses</text><path class="a" d="M594,144 L594,248" marker-end="url(#fp-a1)"/><text class="lab" x="606" y="222">acts</text></svg><figcaption>Figure 1. The five functional primitives of agency. An agent takes inputs in, acts on its environment, and loops back to do it again.</figcaption></figure>

**Input handling** takes inputs in, from the environment or from the agent itself. It stops once the input is inside.

**Context assembly** sets what came in beside the goal. Most of what comes in is noise, so this part pulls out what matters and gets it ready for a decision. It stops when that's ready.

**Decision making** decides how to act. It weighs what it was handed against the goal and the actions available, and picks one. It doesn't act.

**Output handling** carries the action into the environment. It's the reverse of input handling.

**Control flow** loops back. A goal usually takes more than one pass, so this part decides whether the agent goes again or stops.

In a language agent, the model is the decision making part and the harness is the other four.

## Taking agents apart

If the five are right, any agent should come apart into them. Here are three popular coding agents.[^3]

| Part | Claude Code | Codex | Hermes |
|---|---|---|---|
| Input handling | Command line | Command line and terminal | Command line, web, and 28 other channels |
| Context assembly | A memory folder per project | Memory kept by a background agent | Two small memory files |
| Decision making | Anthropic models | OpenAI models | Models from many providers |
| Output handling | 43 tools, three layers of permission | 25 to 30 tools, four layers of permission, sandbox | 69 tools, rules that can't be switched off |
| Control flow | Stops when the model says it's done | Stops when the model says it's done | A 90-step limit, and a check that can send the model back to work |

All three have all five, and each builds them differently. A thermostat has them too.[^4] It reads the temperature, checks it against the setting, picks heat or no heat, switches the furnace, and checks again.

## What the research shows

Three things back this up.

Other researchers have listed the parts of an agent and come up with seven, six, and five.[^1] Nearly everything on their lists fits under one of these five.

The lines between the five show up when agents fail. In one study, a tool sent back an image and the model never saw it.[^5] Input handling worked and context assembly dropped it. In another, 21 of 66 runs that ran out of time had already done the job right.[^6] The model said it was done, and nothing stopped the run. Decision making was right and control flow failed.

And changing one part at a time works. That same study kept everything the same and changed only how the agent kept track of its work. One way raised the score from 44.4 to 58.3. Another dropped it to 36.1.[^6]

## The counterargument

The best objection is that harnesses should do less as models get better, so these lines won't last. Microsoft's Freehand gives the model one shell, its own memory, and a running count of what it has used, and lets the model decide the rest. It beat each model maker's own harness.[^7]

I agree with the result. I don't think it erases the lines. Freehand still takes inputs in, still keeps a history to assemble context from, still has a model deciding, still runs commands, and still loops. Its authors say it "adds no new component to the agent loop; what it changes is who makes the decisions inside it." The model got good at using a harness, the way an athlete trains until the body does what's asked without thinking. The body still does the running. The five parts didn't go anywhere.

## Summary

Frontier AI can't compare agents until it agrees on what an agent's parts are for. Working back from the definition of an agent gives five: input handling, context assembly, decision making, output handling, and control flow. With those agreed, any agent can be described the same way, and agents can be compared one part at a time.

## What's next

The five also show where the work is. For language agents, I think most of the open work is in context assembly. It comes down to three problems: how to format context, how to handle memory, and how to manage what's in the context window when space runs out. For that last one alone, an agent can slide the window, compact it into a summary, or let the model drop what it no longer needs, as Freehand does.[^7]

So that's where I'm starting. I'm building the simplest language agent I can, with the bare minimum in each of the five. Then I'll test different kinds of memory, one change at a time.

If you'd draw the lines differently, I want to hear it.

[^1]: Barbaste et al. (2026), [arXiv:2609.00006](https://arxiv.org/abs/2609.00006), describe seven subsystems. Meng et al. (2026), [Agent Harness survey](https://github.com/Gloriaameng/Awesome-Agent-Harness/blob/3f58c5daa8f47a023f68b9ac4c91c66010db095c/README.md), name six functions. Bowne-Anderson (2026), ["Stop Overengineering Your Agent Harness"](https://www.oreilly.com/radar/stop-overengineering-your-agent-harness/), lists five parts.

[^2]: This follows Franklin and Graesser (1996), ["Is It an Agent, or Just a Program?"](https://www.cs.memphis.edu/~franklin/AgentProg.html), who define an agent as "a system situated within and a part of an environment that senses that environment and acts on it, over time, in pursuit of its own agenda and so as to effect what it senses in the future."

[^3]: The details of Claude Code, Codex, and Hermes come from Barbaste et al. (2026), who read the source code of eleven harnesses as of mid-2026. Claude Code is from a March 2026 snapshot.

[^4]: Franklin and Graesser (1996) count it as an agent: "A thermostat? Yes, a thermostat satisfies all the requirements of the definition, as does a bacterium."

[^5]: Melissa Pan et al. (2026), [arXiv:2612.05657](https://arxiv.org/abs/2612.05657), traced a failed task to an image that a tool returned and that "never reached the model," because a step in between kept only the text.

[^6]: Linyue Pan et al. (2026), [Natural-Language Agent Harnesses](https://arxiv.org/abs/2603.25723). The scores are from their module tests on a computer-use benchmark. Of the 66 timed-out runs, they write that "the task state satisfied the verifier but the controller still failed to stop" in 21.

[^7]: Zeng et al. (2026), [Freehand: The Bitter Lesson Comes to Agent Harnesses](https://arxiv.org/abs/2612.02442). Across 11 settings it scored 5.1 points higher on average than each model maker's own harness, at 45% lower cost. The conversation history is a file the model can edit, so the model prunes its own context.
