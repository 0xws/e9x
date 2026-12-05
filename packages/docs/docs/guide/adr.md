# Architecture decision records

An architecture decision record (ADR) captures a consequential decision so future engineers and agents can understand why the system is shaped as it is. Use an ADR when a choice affects boundaries, contracts, security, data, deployment, reliability, cost or long-term compatibility. Do not create an ADR for every library import.

## Required structure

```markdown
# ADR-NNNN: <decision title>

- Status: proposed | accepted | deprecated | superseded
- Date: YYYY-MM-DD
- Owners: <accountable humans>
- Applies to: <profiles/features/environments>
- Requirements: <E9X requirement IDs>

## Context
What exists, what constraints apply, and why a decision is needed.

## Problem
The concrete question or trade-off.

## Alternatives considered
For each realistic option, summarize operational, security, cost and maintenance implications.

## Decision
The chosen approach and its boundaries. State what is explicitly not being adopted.

## Consequences
### Positive
### Negative and residual risks

## Revisit when
Observable conditions that justify reconsideration.
```

A proposal is not an accepted decision. Agents may draft ADRs, but human owners accept decisions that materially affect security, data, production or architecture.

## Avoiding cargo-cult architecture

These patterns are tools, not universal requirements:

| Pattern | Use when | Avoid or defer when |
|---|---|---|
| Redis/cache | Measured latency/load, coordination or data access pattern justifies an additional consistency and operations layer | Database and process-local techniques meet requirements; cache invalidation would dominate complexity |
| Queue | Work must be decoupled, delayed, retried or processed independently | Synchronous completion is required and work is small/reliable enough for the request path |
| Transactional outbox | A committed domain change must reliably publish an event despite process failure | No external asynchronous side effect exists or another atomic delivery mechanism already provides the guarantee |
| CQRS | Read/write models have materially different scaling, query or authorization needs | It duplicates models and consistency workflows without demonstrated benefit |
| Service extraction | Independent ownership, scaling, isolation or release cadence is worth network/distributed-systems cost | A modular monolith can preserve the needed boundaries |
| CEL/policy engine | Policy expression, evaluation, administration or audit needs justify a policy language and operational dependency | A small explicit authorization function is clearer and safer |
| Separate frontend/API deployment | Independent scaling, release, trust or platform constraints require separate deployables | One lifecycle reduces operational complexity without weakening boundaries |
| Event sourcing | Reconstructing state/history is a core requirement and the team can operate schema evolution, replay and projections | Audit logs or ordinary transactional state are sufficient |

A pattern is not selected because an AI agent recognizes its name. The ADR must identify the requirement it satisfies and the costs it introduces.
