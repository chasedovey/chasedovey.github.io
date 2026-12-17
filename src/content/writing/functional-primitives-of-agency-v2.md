---
title: "Functional Primitives of Agency (working draft)"
description: "Working draft of the next version. Hidden from the site until it replaces the published essay."
date: 2026-12-14
draft: true
---

<!-- Approved parts are added here one at a time. When all are approved, this replaces functional-primitives-of-agency.md and this file is deleted. -->

## The proposal

Frontier AI has outrun its vocabulary, and we can't properly compare agents without one.[^1] I'm proposing five functional primitives of agency to fix that: input handling, context assembly, decision making, output handling, and control flow.

I worked them out while building and using agent harnesses, to get past my own trouble comparing agents. I suspect they'll let us compare agents scientifically: hold four primitives constant, change the mechanisms in the fifth, and measure what happens.

I also believe they go a level deeper than AI and describe agency in all its variations, from a thermostat to a person to a coding agent, with only the mechanisms differing. If I'm wrong, they still give agent builders a common vocabulary.

I'll start with what an agent is and what I mean by function and mechanism. Then I'll define the five primitives one at a time. I'll close with a counterargument, a summary, and next steps.

[^1]: Kapoor et al. (2025), [Holistic Agent Leaderboard](https://arxiv.org/abs/2510.11977), on harnesses changing results while rarely being compared. Zhang et al. (2026), [arXiv:2605.23950](https://arxiv.org/abs/2605.23950), on every benchmark score being produced by a model and a harness together.
