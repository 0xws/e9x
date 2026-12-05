# Elysia9X repository and agent operating contract

This repository defines and implements Elysia9X. The documentation under `packages/docs/docs/` is the authoritative human- and LLM-facing source for the standard. Generated `llms.txt`, `llms-full.txt` and Markdown mirrors are build outputs of the documentation package. Never hand-edit them or copy them into downstream repositories as competing sources of truth.

## Source hierarchy

When sources disagree, do not silently choose the convenient interpretation. Identify the conflict and resolve it using this order:

1. Human owner instruction for the current task and explicit approval gates.
2. Accepted ADRs and the project's recorded governing E9X standard version.
3. Normative requirements for that version.
4. Current implementation and tests as evidence of actual behavior (not proof of intended policy).
5. Maintained guide explanations and examples.
6. README summaries, generated LLM context and provider-specific agent hints.

A lower-ranked source cannot silently override a higher-ranked one. If the conflict affects security, data integrity, public contracts, deployment or irreversible work, stop and request a human decision. Record the resolution in the authoritative source and update dependent documentation.

## Task intake and scope

Before editing:

- Read this file and package-specific guidance.
- Read `packages/docs/docs/standard/requirements.md` and `packages/docs/docs/standard/change-policy.md` when changing the standard itself; normative edits require human maintainer review.
- Identify the governing standard version, project profile and applicable overlays when working on an adopting application.
- Inspect relevant ADRs, feature public APIs, data ownership, permission declarations, tests and CI behavior.
- Classify the task (feature, contract, security, data, reliability/operations, tooling, documentation or architecture).
- Identify affected features and boundaries, expected behavior, acceptance criteria and operational impact.
- Set one writer per file. Concurrent agents must not edit the same file or migration without explicit coordination.

If the governing version, acceptance criteria or a consequential design decision is missing, do not invent it. State the gap and either isolate safe preparatory work or request a decision.

## Read/write permissions and destructive actions

Default agent permissions are read-only until a task explicitly authorizes bounded edits. An authorized task may write only files within its declared scope.

Agents MUST NOT, without explicit human approval:

- deploy, release, publish packages, merge a pull request or change repository settings;
- delete production data, run destructive migrations, reset shared databases or rotate credentials;
- weaken authorization, tenant isolation, validation, CI gates or security controls to make checks pass;
- grant a route public access, invent a policy or approve a security exception;
- rewrite generated documentation mirrors by hand;
- expose secrets, credentials, personal data or private project context in logs, prompts, fixtures or reports;
- change a public contract or architecture boundary beyond the approved task scope.

A command that appears read-only may still have side effects. Inspect scripts and target context before execution. Use synthetic data for tests. Never use live production credentials or datasets in local fixtures.

## Required engineering behavior

- Keep concerns in their owning workspace package.
- Keep domain/application policy independent from framework and infrastructure adapters.
- Validate external inputs at runtime and map explicit DTOs at public boundaries.
- Treat endpoint access as protected unless an intentional public decision is documented.
- Fail closed on missing identity, policy or authorization evaluation.
- Preserve existing target files by default in CLI/plugin installers; overwrite only with explicit `--force`.
- Treat static scans as limited evidence, never runtime security proof.
- Use ADRs for consequential architecture decisions. An ADR records context, problem, alternatives, decision, consequences, applicability and revisit conditions.
- Update relevant normative requirements, guide pages, CLI rule catalogue, compatibility notes and migration documentation when behavior changes.
- Do not claim a rule is enforced by CLI unless an implemented scanner rule, stable ID and deterministic positive/negative tests exist.

## Verification and independent review

Run focused tests while iterating, then the relevant package checks and repository-wide `bun run check` where practical. Record exact commands and their results. Inspect the final diff for unrelated edits, generated files, secrets, unsafe defaults and missing tests.

Security-sensitive changes require negative tests and independent review. Data changes require migration ordering, compatibility, rollback/forward-recovery analysis. Contract changes require compatibility analysis. Agent-authored changes must be reviewed by a different actor for high-risk work.

## Completion report

Every task report MUST state:

1. Scope, feature ownership and files changed.
2. Architecture decisions and requirement IDs affected.
3. Tests/checks actually executed and pass/fail results.
4. Tests not run and why.
5. Scanner findings and known false-positive/false-negative limitations.
6. Migration/deployment/rollback considerations, if applicable.
7. Unverified assumptions, remaining risks and required human approvals.

Do not claim complete or conformant when evidence is missing. Mark work partially complete or blocked and specify what is still required.

## Repository layout and package ownership

- `packages/docs`: VitePress documentation and generated LLM context. The docs are the source of truth.
- `packages/cli`: deterministic scanners, inventory and initialization. Keep rule IDs stable and tests deterministic.
- `packages/plugins/<provider>`: provider-specific, optional and non-destructive integrations. Plugins do not grant host permissions or bypass approvals.
- `scripts`: repository validation tooling.
- `AGENTS.md`: contributor and agent operating contract.

Do not introduce a dependency or architecture abstraction without a demonstrated requirement.

## Validation

Repository development baseline: Bun 1.4.5 (see `.bun-version`, `packageManager` and CI).

```bash
bun install --frozen-lockfile
bun run check
```

Focused checks:

```bash
bun run --filter @elysia9x/cli typecheck
bun run --filter @elysia9x/cli test
bun run --filter @elysia9x/docs typecheck
bun run --filter @elysia9x/docs build
bun run validate:plugins
```

## Explicit human gates

Only the repository owner can approve deployed documentation, standard maturity acceptance, production deployment and the Gemini delegation gate. Gemini must not receive downstream application implementation context or instructions until the documented standard gate is satisfied and the owner has reviewed the deployed documentation.
