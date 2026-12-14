---
title: "LLM Inference Gateways"
description: "The architecture of an LLM gateway: one endpoint in front of many providers, with routing, fallbacks, guardrails, quotas, caching and observability."
date: 2026-06-05
---
[How LLM Inference Engines Work](/writing/how-llm-inference-engines-work/) covered what happens inside one model serving one request. This is the layer above: what you put in front of many models serving many applications. Once more than one app calls more than one provider, every app reinvents the same plumbing (auth, retries, fallbacks, cost tracking, redaction), and the result is inconsistent and unobservable. The fix is a gateway: a single chokepoint that every LLM call flows through.

A gateway sounds like a thin proxy. It is not. Done right, it is where routing, safety, governance and observability for all of your AI traffic live.

## The problem a gateway solves

Without a gateway, the topology is N applications times M providers, and every cell of that matrix duplicates work:

```mermaid
graph TD
    A1[App 1] --> P1[OpenAI]
    A1 --> P2[Anthropic]
    A2[App 2] --> P1
    A2 --> P3[Bedrock]
    A3[App 3] --> P2
    A3 --> P4[Local model]
```

Every app handles its own keys, retry logic, provider-specific request format and cost accounting. There is no central place to enforce a policy, see total spend, or swap a provider. A gateway collapses N times M integrations into N plus M: apps talk to one endpoint, the gateway talks to every provider.

```mermaid
graph TD
    A1[App 1] --> GW[LLM Gateway]
    A2[App 2] --> GW
    A3[App 3] --> GW
    GW --> P1[OpenAI]
    GW --> P2[Anthropic]
    GW --> P3[Bedrock]
    GW --> P4[Local model]
```

## One endpoint, many providers

The foundation is a provider abstraction. The gateway exposes one stable request and response shape, usually the OpenAI chat completions format since that is the de facto standard, and translates internally to each provider's native API: Anthropic's Messages API, Bedrock, Vertex, or a local server like Ollama or vLLM. Applications write to one interface and never learn the quirks of seven SDKs.

Because every call goes through one shape at one point, there is exactly one place to add routing, safety and metering. Everything below depends on that.

## Routing and fallbacks

With all traffic centralized, the gateway decides where each request goes:

- **Model aliases.** Apps request `fast` or `smart`, and the gateway maps those to concrete models. Re-pointing an alias moves every app to a new model at once, with no app code changes.
- **Policy routing.** Route by cost, latency, capability or context length. Cheap models for cheap tasks, frontier models only where needed.
- **Fallback chains.** When the primary provider fails, fail over automatically. As I described in [Building an AI Agent Platform](/writing/building-an-ai-agent-platform-from-scratch/), the key is classifying the error: rate limits back off and rotate keys, auth and billing failures jump to a different provider, timeouts retry, malformed requests fail fast. The gateway is the natural home for that logic because it sees every error from every provider.
- **Key rotation.** A pool of keys per provider with health tracking and cooldowns, so one rate-limited key does not take down an app.

## Guardrails at the gateway

Every request and response passes through the gateway, so guardrails placed there cannot be bypassed by any application:

- **Input screening.** PII detection and redaction before prompts leave your boundary, and injection screening on untrusted content (see [Detecting Prompt Injection](/writing/detecting-prompt-injection/)).
- **Output filtering.** Scan responses for leaked secrets, PII or policy violations before they reach the user.
- **Content policy.** Centralized rules applied uniformly, rather than each app implementing its own and getting it subtly wrong.

I have built this, a gateway deployment with PII guardrails inline, and the lesson is that centralizing redaction is what makes it trustworthy. A guardrail that lives in one app is a guardrail the next app forgets.

## Quotas and access control

The gateway issues per-application credentials and enforces what each one can do:

- **Per-app keys and budgets.** Each consumer gets its own credential, rate limit and spend cap. One runaway batch job cannot drain the account.
- **Access policies.** IAM-style rules for which apps can use which models. This is how you keep a low-trust internal tool off a frontier model, or keep regulated data away from a particular provider.
- **Quotas.** Hard ceilings that protect both cost and upstream rate limits.

This is the difference between "we have an OpenAI key in an env var" and governed, attributable, capped access to AI across the organization.

## Observability

Because every call flows through the gateway, it is the one place to capture complete telemetry: request and response logs (with redaction), token and cost accounting per app and per model, latency and error rates, and traces that tie a model call back to the user request that caused it. When spend spikes or quality drops, the gateway logs tell you which app, which model and which prompt. Every consumer gets this without each team having to add tracing.

## Caching

A gateway can cache, which cuts both cost and latency. Exact-match caching returns a stored response for an identical request. Semantic caching matches near-duplicate prompts by embedding similarity, which gets more hits but risks returning a subtly wrong answer for a prompt that only looked similar. Use exact-match freely. Use semantic caching deliberately, with a tight similarity threshold, and never for requests where correctness depends on small wording differences.

## The full picture

```mermaid
graph TD
    APP[Applications] --> AUTH[Auth + per-app quota]
    AUTH --> GIN[Input guardrails: PII, injection]
    GIN --> CACHE{Cache hit?}
    CACHE -->|yes| RET[Return cached]
    CACHE -->|no| ROUTE[Route: alias, policy, fallback]
    ROUTE --> PROV[Provider adapters]
    PROV --> GOUT[Output guardrails]
    GOUT --> OBS[Log, trace, cost-account]
    RET --> OBS
    OBS --> RESP[Response]
```

Every box is something each application would otherwise build, badly, on its own. The gateway builds it once.

A gateway starts as a convenience and becomes load-bearing. Build it before you have ten apps each solving these problems differently: retrofitting governance onto a sprawl is far harder than routing through one door from the start.
