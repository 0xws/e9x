# Continuing development in an E9X project

This workflow applies after the repository has adopted E9X. It is neither the new-project bootstrap nor the existing-system migration procedure.

## 1. Establish governing context

Before editing, inspect:

1. repository-level instructions (`AGENTS.md`, contributor guidance and package-specific instructions);
2. `.elysia9x/standard.json` or the documented equivalent for the exact standard version, profile, overlays and exceptions;
3. architecture maps, ADRs, feature public APIs and dependency rules;
4. relevant schemas, migrations, authorization declarations and tests;
5. CI commands and operational constraints for the affected package.

If the governing standard version cannot be established, report that gap. Do not silently substitute the latest website content.

## 2. Classify the task and bound the scope

Classify the change as feature behavior, API/contract, authorization/security, data/schema, reliability/operations, dependency/toolchain, documentation or architecture.

Identify owning feature(s), affected public contracts, data and trust boundaries, runtime/deployment impact and files likely to change. Name one writer per file. Shared files and migrations require explicit coordination before parallel work.

## 3. Assess architecture impact

Ask whether the task changes a public feature interface, dependency direction, domain invariant, endpoint access, tenant boundary, persistence schema, transaction boundary, event semantics, deployment model or compatibility promise.

If yes, review existing ADRs and requirements. Propose a new ADR when the decision is material and not already governed. An ADR records context, problem, alternatives, decision, consequences, applicability and conditions for reconsideration.

## 4. Handle missing or contradictory decisions

When instructions, code, tests and documentation disagree:

- do not choose whichever is easiest;
- identify each source and the concrete contradiction;
- establish source authority from the repository's documented hierarchy and version;
- distinguish an implementation defect from a stale document or unresolved decision;
- request a human decision when the conflict changes security, data integrity, public contracts, deployment risk or architecture;
- update the authoritative source and its dependent mirrors only after the decision is resolved.

If a task can safely proceed without the unresolved decision, isolate that work and state the assumption. Otherwise stop before making the consequential change.

## 5. Implement in a bounded slice

Make the smallest coherent change that satisfies the acceptance criteria. Preserve existing behavior unless a behavior change is explicit. Do not combine unrelated refactors. Keep domain code independent of transport, framework and persistence adapters. Validate external input at runtime and expose explicit DTOs.

Security-sensitive work requires negative tests. Data changes require migration, deployment-order and recovery analysis. Reliability work requires explicit timeout, retry and idempotency semantics.

## 6. Verify and gather evidence

Run the narrow tests while iterating, then the relevant package checks and repository checks. Record exact commands and their exit results. Review the final diff for unrelated files, secrets, generated output, unsafe defaults and missing documentation.

For each applicable E9X requirement, attach evidence or state why it remains unverified. A CLI finding can support a conclusion but cannot prove runtime authorization, tenant isolation or operational recovery.

## 7. Review and update records

Request independent review for high-risk changes. Update ADRs, requirement traceability, standard adoption record, API/migration notes and operational runbooks when affected. Generated documentation is updated through its generator; do not hand-edit generated files.

## 8. Completion report

A completed task reports:

- scope and affected feature/package boundaries;
- architecture/ADR decision and requirement IDs affected;
- changed files and public behavior changes;
- tests and checks actually run, with outcomes;
- migration/deployment/rollback considerations;
- scanner results and limitations;
- unverified assumptions, remaining risks and required human approvals.

Do not claim completion when required evidence is missing. Mark the task blocked or partially complete and name the decision or evidence needed next.
