---
title: "Research Methodology Basics for Cloud Engineers"
description: "SEARCH, a six-step framework for technical research, with a worked example choosing between DynamoDB and RDS for a microservice."
date: 2025-01-16
---
Cloud engineering involves a lot of research: evaluating a new AWS service, troubleshooting a production issue I have never seen before, comparing container orchestration platforms, working out the security implications of a deployment pattern. Without a method, that research turns into hours of going in circles. I use a framework I call **SEARCH**.

## The SEARCH framework

### S: Scope the problem

- **Define the question.** What exactly am I trying to learn or solve?
- **Set boundaries.** What is in scope and what is out?
- **Set success criteria.** How will I know I have enough information?

### E: Explore multiple sources

- **Official documentation.** Start here. It is the authoritative source.
- **Community forums.** Stack Overflow, Reddit, GitHub discussions.
- **Engineering blogs.** The AWS and Google Cloud blogs, and vendor write-ups.
- **Academic papers.** For the theory underneath.

### A: Analyze and synthesize

- **Compare perspectives.** Do not rely on a single source.
- **Look for patterns.** What do multiple sources agree on?
- **Identify gaps.** What is still unanswered?

### R: Record your findings

- **Document the process.** Which sources did I check?
- **Summarize the key insights.**
- **Note open questions** that still need investigation.

### C: Cross-reference and validate

- **Verify claims.** Can I reproduce the examples or test the scenario?
- **Check dates.** Is the information current?
- **Validate with peers.** Get a second opinion when possible.

### H: Hypothesize and test

- **Form a hypothesis.** Based on the research, what do I think will work?
- **Design an experiment.** How can I test the assumption safely?
- **Measure the result.** Which metrics tell me whether I am on the right track?

## Example: choosing a database for a microservice

A common decision: DynamoDB or RDS for a new microservice.

| Step | What it looks like |
| --- | --- |
| **Scope** | Question: DynamoDB or RDS PostgreSQL for a user profile service? Constraints: 10k+ concurrent users, sub-100 ms responses, reasonable cost. Success: a clear recommendation with pros, cons and cost estimates. |
| **Explore** | AWS documentation for both services, performance talks from AWS re:Invent, community discussions of NoSQL versus SQL trade-offs, case studies from similar companies. |
| **Analyze** | DynamoDB scales horizontally with little operational work, but queries are limited to the access patterns the keys and indexes were designed for. RDS is more familiar and handles complex queries, but carries more operational overhead. Either can meet the performance requirement with proper design. |
| **Record** | A comparison matrix of features, cost and operational complexity. The key decision factors and assumptions. Remaining questions about data access patterns. |
| **Cross-reference** | Check the cost estimates with the AWS Pricing Calculator. Confirm with the team how complex the queries need to be. Review similar decisions other teams have made. |
| **Hypothesize** | Hypothesis: DynamoDB suits a read-heavy service with simple key lookups. Test: prototype both with sample data. Measure: latency, cost and development velocity. |

## Pitfalls

- **Confirmation bias.** Do not only look for sources that agree with what you already believe. Seek out contrary views and edge cases.
- **Outdated information.** Cloud services change quickly. Check publication dates and prefer recent sources, especially for performance and pricing.
- **Over-engineering.** Do not chase theoretical perfection. Good enough is often good enough.
- **Analysis paralysis.** Time-box each research phase, and decide with incomplete information when you have to.

## Tools

**Documentation and search**

- AWS documentation: comprehensive but sometimes dense.
- Google Cloud documentation: often more example-heavy.
- GitHub: real implementations and real issues.
- Stack Overflow: practical problems and solutions.

**Staying current**

- AWS What's New for service updates.
- Cloud provider blogs for deep dives and best practices.
- X and LinkedIn for quick updates from practitioners.
- Conferences: AWS re:Invent, Google Cloud Next, KubeCon.

**Organization**

- Notion or Obsidian for a personal knowledge base.
- A bookmarking tool for resources worth keeping.
- A note-taking app to capture insights as you go.

## Getting better at it

Research improves with practice:

1. **Start small.** Apply the framework to simple questions first.
2. **Share your process.** Teach others and get feedback.
3. **Build templates.** Keep checklists for the research you do repeatedly.
4. **Reflect.** What worked, and what would you do differently?
