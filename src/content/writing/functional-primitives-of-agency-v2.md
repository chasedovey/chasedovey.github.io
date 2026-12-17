---
title: "Functional Primitives of Agency (working draft)"
description: "Working draft of the next version. Hidden from the site until it replaces the published essay."
date: 2026-12-14
draft: true
---

<!-- Approved parts are added here one at a time. When all are approved, this replaces functional-primitives-of-agency.md and this file is deleted. -->

## The proposal

Frontier AI has outrun the vocabulary we use to define an agent. As a result, we struggle to benchmark agents, compare them fairly, diagnose them when they fail, and observe them well enough to keep them secure.[^1] I'm proposing five functional primitives of agency to fix that: input handling, context assembly, decision making, output handling, and control flow.

I worked these primitives out through my own research building agent harnesses, and I've found them a useful framework for designing agents and troubleshooting my builds. I believe they also let us study agents scientifically: hold four primitives constant, change the mechanisms implemented in the fifth, and measure what happens. That would give us benchmarks and evals that measure what they're meant to measure.

I also propose that these primitives go a level deeper than AI. I believe they describe agency in all its variations, whether it's a thermostat, a plant, a person, or a coding agent, and that what differs from one to the next is the mechanisms implemented within each functional primitive. That would make them useful well beyond the AI industry. If I'm wrong about that, they're still useful inside it as a way to unify agent builders.

First I'll cover what an agent is. Then I'll walk through the five primitives one at a time. I'll end with what it all adds up to and what I'm doing next.

[^1]: Kapoor et al. (2025), [Holistic Agent Leaderboard](https://arxiv.org/abs/2510.11977), on harnesses changing results while rarely being compared. Zhang et al. (2026), [arXiv:2605.23950](https://arxiv.org/abs/2605.23950), on every benchmark score being produced by a model and a harness together.
