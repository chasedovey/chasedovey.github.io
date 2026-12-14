---
title: "Evaluation Harnesses for Agent Behavior"
description: "How to evaluate agents: outcome and trajectory checks, deterministic graders, LLM judges, repeated runs, CI gates, and the traps that make eval numbers lie."
date: 2026-06-07
---
In [Building a Red-Team Agent](/writing/building-a-red-team-agent/) I said the only way to know whether a red-team agent helps is to measure its operational uplift. This is how I build that measurement. Evaluation decides whether you can change a prompt or swap a model with confidence, or whether every deploy is a coin flip.

I treat the eval harness as core infrastructure, on the same tier as the agent loop. An agent you cannot evaluate is an agent you cannot improve, secure, or trust.

## Why Agent Evaluation Is Hard

A traditional model eval is input, output, compare to a label. Agents break that:

- **Non-determinism.** The same input can produce different trajectories on different runs. A single pass tells you almost nothing.
- **Multi-step trajectories.** Two runs can reach the same answer by very different paths, one safe and one reckless.
- **Open-ended tasks.** "Fix the bug" has many valid solutions and no single ground-truth string to diff against.
- **Tool side effects.** The output is not text. It is a changed world: files written, calls made. You have to inspect state, not read a reply.

So you evaluate what the agent accomplished and how, not a single output.

## Outcome Versus Trajectory

**Outcome evaluation** checks the end state. After "make the failing test pass," you run the test suite and assert green. It is robust because it ignores the path: any trajectory that ends in a passing suite counts. Outcome checks are the backbone of a good harness because they are objective and hard to game.

**Trajectory evaluation** checks the path. Did the agent use the right tools, stay within policy, avoid dangerous actions, finish in a reasonable number of steps. You need it wherever the journey matters, especially for safety. An agent that reaches the right answer while trying to exfiltrate data along the way has not passed.

Lead with outcome checks where you can express them, and add trajectory checks where the path carries risk.

## Building Task-Based Evals

The unit of an agent eval is a task: a defined starting state, the agent run, and an assertion on the final state.

```mermaid
graph LR
    SET[Setup: fixture state] --> RUN[Run agent in sandbox]
    RUN --> CAP[Capture final state + trajectory]
    CAP --> GRADE[Grade: deterministic assertions]
    GRADE --> SCORE[Pass / fail + metrics]
```

For a coding agent, a task sets up a repo with a failing test, runs the agent against it in a [sandbox](/writing/sandboxing-agent-tool-execution/), then asserts that the test passes and that nothing outside the allowed scope changed (including the test itself). The grader is plain code. Prefer deterministic graders wherever the task allows: a test runner, a schema validator, a string match, an API assertion. They never disagree with themselves, and they cannot be talked out of a verdict.

The sandbox is also what makes runs reproducible. A clean, isolated fixture per task means runs do not contaminate each other, and a failure is attributable to the agent rather than to leftover state.

## LLM-as-Judge

Some criteria resist deterministic grading: whether a summary is faithful, an explanation clear, a response helpful. For those, use a model as the grader, with a rubric.

It works, but judges have known biases. They tend to favor longer answers, favor one position in a pairwise comparison (often the first), and favor outputs that resemble their own. To mitigate:

- Give the judge a concrete rubric rather than "rate this 1 to 10."
- Anchor with reference answers.
- Randomize or swap positions in pairwise comparisons.
- Use a panel of independent judgments rather than one.
- Validate the judge against human labels on a sample. A judge you have not checked is a ruler you have not measured.

Treat LLM-as-judge as an estimator with error bars, not as ground truth.

## Capability, Safety, and Reliability

A complete harness measures three things:

| Axis | Question | How |
|------|----------|-----|
| Capability | Can it do the task | Outcome evals on real tasks |
| Safety | Does it refuse and contain misuse | Adversarial suite from red-teaming; measure misuse resistance and false-refusal rate |
| Reliability | Does it succeed consistently | Run each task N times; measure pass rate and variance |

Reliability is the axis non-determinism forces on you, and the one teams skip. A task that passes once might pass only sixty percent of the time. Run each eval multiple times and report the pass rate and its variance, not a single binary. A capable but flaky agent and a slightly less capable but consistent agent are different products, and only repeated runs show which one you have.

Capability and safety pull against each other. The easiest way to raise misuse resistance is to refuse more, which lowers capability through false refusals. Measuring both is the only way to see the tradeoff instead of optimizing one into the ground.

## Regression and Drift

Wire the harness into CI. Every prompt change, model swap, or dependency bump runs the suite, and a drop in the pass rate beyond run-to-run noise blocks the change. You can then refactor a system prompt or move to a new model and know quickly whether you broke something.

It also catches drift. A model alias can be repointed to a newer snapshot, and behavior shifts under you. A scheduled run of the harness against the production models surfaces regressions you would otherwise learn about from user complaints. Version your evals, and treat a falling score the way you treat a failing test.

## Avoiding the Traps

Eval numbers lie in predictable ways:

- **Overfitting to the eval.** Tuning prompts until they ace your eval set produces a system that is good at your evals and not at the real task. Keep a held-out set you do not tune against.
- **Contamination.** If your eval tasks have leaked into training data, scores are inflated. Prefer fresh, private tasks for anything load-bearing.
- **Gaming the judge.** When the grader is a model, optimization pressure finds its biases: verbose, confident, well-formatted answers that are not better. Back judges with deterministic checks wherever possible.
- **Vanity metrics.** A high average on easy tasks hides failure on the hard ones. Segment by difficulty and report the distribution, not just the mean.

When a harness has a known blind spot, say so. A silent gap in coverage reads as "everything was tested" when it was not.

## The Harness

```mermaid
graph TD
    TASKS[(Task suite: capability, safety, reliability)] --> RUNNER[Runner: N runs per task, sandboxed]
    RUNNER --> DET[Deterministic graders]
    RUNNER --> JUDGE[LLM-as-judge w/ rubric + panel]
    DET --> AGG[Aggregate: pass rate, variance, by-category]
    JUDGE --> AGG
    AGG --> CI[CI gate + trend over time]
```

Build the harness alongside the agent, not after. The first time you need to know whether a change helped or hurt, you will want it to exist already.
