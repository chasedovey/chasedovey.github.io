---
title: "Building a Red-Team Agent"
description: "An agent architecture for authorized red-team engagements, with scope enforcement, human gates and containment as the core of the design."
date: 2026-06-06
---
Most of this series treats agents as the thing under attack: how they get [injected](/writing/prompt-injection-direct-vs-indirect/), how to [sandbox](/writing/sandboxing-agent-tool-execution/) them, how to harden them. This article flips the direction. A red-team engagement is a long, adaptive, tool-heavy process: discover what is there, work out what is weak, validate it, move, and report. That is an agent loop.

I build red-team tooling, and the offensive capability is the easy part. The hard part, and what separates a useful red-team agent from a liability, is scope enforcement, containment, and human control. This article covers the agent architecture that maps to a real engagement and the guardrails that keep it inside the rules of engagement. Everything here assumes you are testing systems you own or are explicitly authorized to test.

## Why Red Teaming Is an Agent Problem

An engagement is not a fixed script. The operator observes (recon), orients (what does this tell me), decides (the highest-value next move), and acts (run a tool), then loops on whatever came back. The steps cannot be listed in advance because they depend on what you find. That is the profile of an [agent loop](/writing/anatomy-of-an-agent-loop/): a model that plans, calls tools, reads results, and continues until an objective is met. Of the [agent patterns](/writing/building-effective-agents-in-practice/), red teaming sits at the autonomous end, an orchestrator over an open loop, because the subtasks are discovered, not predefined.

That is also why it is hard to do safely. An open-ended agent holding offensive tools is unpredictable, so safety has to come from containment and control, not from a fixed workflow.

## Scope and Authorization Are the Architecture

This comes before any capability. The agent needs:

- **Rules of engagement as enforced config.** An explicit target allowlist (domains, IP ranges, accounts), permitted tactics, time windows, and excluded systems. A hard gate, not a prompt instruction the model can be talked out of.
- **A scope guard on every action.** Every tool call is checked against the allowlist before it runs. An action against an out-of-scope target is denied at the runtime layer, the same way a [policy engine](/writing/building-an-ai-agent-platform-from-scratch/) gates tool calls. It is never left to the model's judgment.
- **Human approval gates** for anything destructive or high-impact. The agent proposes; an operator approves.
- **A kill switch and a full audit log.** Every action, target, and result is recorded, and the engagement can be stopped instantly.

The model decides what to try. The runtime decides what is allowed. Keep those separate and a tool call against an out-of-scope target is refused however the model is prompted and whatever a tool returns.

## The Architecture

A red-team agent is an orchestrator over phase workers that share an engagement knowledge base. Every tool call passes through the scope guard and, where required, a human gate.

```mermaid
graph TD
    ROE[Rules of engagement: scope, tactics, windows] --> ORCH[Orchestrator: plan the engagement]
    ORCH --> RECON[Recon and enumeration]
    ORCH --> VULN[Vulnerability analysis]
    ORCH --> EXPLOIT[Exploitation: gated]
    ORCH --> LATERAL[Post-exploitation: gated]
    ORCH --> REPORT[Reporting]
    RECON --> KB[(Engagement knowledge base)]
    VULN --> KB
    EXPLOIT --> KB
    LATERAL --> KB
    KB --> ORCH
    RECON --> GUARD{Scope guard + approval}
    VULN --> GUARD
    EXPLOIT --> GUARD
    LATERAL --> GUARD
    GUARD --> TOOLS[Sandboxed tool layer]
```

The orchestrator owns the plan and decides which phase to advance. Each phase is a worker agent with a focused toolset and prompt. Findings flow into the knowledge base, which later phases query.

## The Capability Layer

The tools are where the offensive capability lives and where most of the safety engineering goes. Organize them by phase, each a scoped, sandboxed interface that returns structured findings:

- **Reconnaissance:** asset and service discovery, returning a structured inventory of hosts, ports, and technologies.
- **Enumeration:** deeper probing of discovered services for configuration and version detail.
- **Vulnerability analysis:** correlating findings against known-issue data to rank what is worth attention.
- **Exploitation (gated):** attempting to validate a finding, behind an approval gate and confined to scope.
- **Post-exploitation (gated):** controlled validation of impact, with destructive actions disabled by default.
- **Reporting:** turning the knowledge base into a structured, evidence-backed report.

Two rules matter here. Tools return structured data, not free text, so the orchestrator reasons over findings instead of parsing prose. And the dangerous tools sit behind the scope guard and approval gate by construction, so the model cannot invoke them out of bounds. The agent decides what is worth trying and chains findings together. The tools and gates decide what is permitted.

This is the architecture of such a system, not a how-to for any individual exploit. The specifics of validating a given vulnerability belong to the vetted tools a professional already uses under authorization, not to an autonomous agent's discretion.

## Planning With a Standard Taxonomy

Red teams already share a language for tactics: [MITRE ATT&CK](https://attack.mitre.org/). Using it as the planning taxonomy gives the orchestrator a structured space to reason over (reconnaissance, initial access, privilege escalation, lateral movement, exfiltration, impact, among others) and gives the report a mapping defenders already understand. The plan becomes "advance coverage across these tactics, within scope", and every finding is tagged to a technique, which is what a blue team needs to act on it.

## The Engagement Knowledge Base

As phases run, findings accumulate: hosts, services, discovered credentials, vulnerabilities, and the relationships between them. This is the [agent memory](/writing/agent-memory-architectures/) problem where the store is the engagement state and later phases query it ("which hosts expose this service", "what could reach this segment"). Structured, queryable memory lets the agent turn a recon finding into a hypothesis for the exploitation phase, which is how an operator works.

## Containment and Honesty

Even fully authorized, the agent must be contained:

- **Sandbox the agent's own execution** and route egress through a controlled path, so it cannot reach beyond the engagement network. The same [sandboxing](/writing/sandboxing-agent-tool-execution/) that protects a host from an agent keeps a red-team agent in its lane.
- **Dry-run by default.** Impactful actions are proposed and logged before they can run, and need explicit approval to execute.
- **No silent failure.** If the agent could not complete a step, the report says so instead of inventing a result. A red-team agent that hallucinates vulnerabilities is worse than none.
- **Evidence for every finding.** Each claim ties to captured output, so a human can verify it.

## Measuring Whether the Agent Helps

The point of a red-team agent is operational uplift, and that has to be measured. On a known target with known issues, track coverage (how much of the scope it exercised), finding quality (true positives versus noise), false-positive rate, time-to-first-finding, and how often a human had to intervene. An agent that surfaces ten findings, eight of them noise, can have negative value, because triage costs more than the findings save. I cover building that measurement in [Evaluation Harnesses for Agent Behavior](/writing/evaluation-harnesses-for-agent-behavior/).

Done right, an agentic red-team system multiplies the output of an operator who is already authorized to do the work. It does not substitute for authorization or judgment.
