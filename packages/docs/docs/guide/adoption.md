# New-project adoption

This workflow is for a repository that does not yet have a production application architecture. It is intentionally distinct from migrating an existing system.

## 1. Select the governing standard and profile

1. Choose an immutable E9X release tag or commit. Record the version and source reference in `.elysia9x/standard.json`.
2. Select the primary profile: `web-app`, `api-service`, `worker` or `library`.
3. Evaluate the MULTI-TENANT, SENSITIVE-DATA, PAYMENTS, PUBLIC-CRITICAL and ASYNC overlays. Record why each is active or inactive.
4. Identify the accountable technical owner and the human approver for security, data and production decisions.

Do not treat the latest documentation website as a version pin. The adoption record determines which standard governs the repository.

## 2. Establish prerequisites and compatibility

The E9X repository is developed with Bun 1.4.5. An adopting project MUST record the exact Bun, TypeScript, framework, database and deployment versions it supports. Consult the compatibility page for the E9X-to-toolchain matrix; do not infer compatibility from a package's ability to install.

Before bootstrap, confirm the chosen runtime and framework versions are supported by the project dependencies and deployment target. Pin package-manager and runtime versions in CI and local toolchain configuration. Commit the lockfile and use frozen installs in CI.

## 3. Create the repository skeleton

Use the smallest layout that fits the selected profile. A typical web application can start with:

```text
src/
  app/                       # framework composition and routing only
  features/
    identity/
      domain/
      application/
      infrastructure/
      transport/
      ui/
      index.ts               # public feature API
    example/
      domain/
      application/
      infrastructure/
      transport/
      ui/
      index.ts
  shared/
    contracts/
    infrastructure/
.elysia9x/
  standard.json
  permissions.json
  policies.json
docs/
  architecture/
  adr/
```

These names are illustrative conventions, not a requirement to create empty directories. Put code where the owning capability can maintain it. A feature exposes only its intentional public interface.

## 4. Build one complete feature vertical slice first

Before adding many features, prove the architecture with one non-trivial capability. The reference slice illustrates the expected seams:

1. Transport validates request input at runtime and authenticates the caller.
2. Application use case resolves the actor and invokes domain behavior.
3. Domain enforces business invariants without importing frameworks or persistence.
4. A port expresses required persistence behavior.
5. Infrastructure implements the port using the selected database and transaction.
6. Transport maps the result to an explicit response DTO.
7. Authorization tests cover permitted, forbidden and missing-resource cases.
8. Integration tests exercise actual route wiring and persistence behavior.

Do not copy the example feature as a universal business design. Adapt its boundary and tests to your domain.

## 5. Establish identity and authorization before protected features

Choose the identity provider and trusted identity boundary. Define actor identifiers and session/token verification before relying on identity in feature code.

Every endpoint is either explicitly protected or explicitly reviewed as public. Declare actions, resource scopes and policy references in the permission inventory. A route declaration is not proof of correct authorization: tests must demonstrate object-level denial and tenant-level denial where the overlay applies. Missing identity, missing policy and policy-evaluation errors fail closed.

## 6. Establish persistence and migration discipline

Choose PostgreSQL/Drizzle or document an alternative in an ADR. Define:

- schema ownership and migration conventions;
- database constraints for critical uniqueness and referential invariants;
- transaction boundaries for multi-write use cases;
- migration compatibility for rolling deploys;
- backup and restore expectations;
- seed/test data handling.

Do not add Redis, an outbox, CQRS or a queue solely because an example mentions them. Add them only when their failure and operational model solves a demonstrated requirement.

## 7. Make quality and delivery reproducible

At minimum, CI MUST use the pinned toolchain and frozen dependency install, typecheck changed packages, run unit/integration tests, validate migrations where available, build deployable artifacts and scan secrets/dependencies using the repository's selected controls.

Include negative tests for authorization and invalid input. Keep fixtures synthetic. Ensure pull-request workflows use least-privilege permissions and do not expose secrets to untrusted fork code.

## 8. Operational baseline

Before first production release, document environment variables and secret injection, health/readiness semantics, structured logs, correlation IDs, external dependency timeouts, retry limits, deployment steps, rollback or forward-recovery steps and incident ownership.

For asynchronous work, specify acknowledgement, retry, deduplication, poison-message and replay semantics before enabling consumers.

## 9. Agent integration and permissions

Install an optional provider adapter only after reviewing the provider's actual capabilities. Plugin skills are instructions, not a security sandbox. Configure the host's filesystem, shell, network and approval permissions separately.

Give each agent a bounded task, one-writer file ownership, explicit read/write scope and expected evidence. Require human approval for security exceptions, production changes and irreversible data operations.

## 10. Adoption exit criteria

A project is ready for its first production-readiness review when:

- its governing E9X version, profile and overlays are recorded;
- a representative vertical slice is implemented and tested end-to-end;
- every endpoint is inventoried and intentionally public or protected;
- critical object/tenant authorization paths have negative tests;
- schema migrations, deployment compatibility and recovery are reviewed;
- CI runs reproducibly;
- operational ownership and runbooks exist for the deployment profile;
- exceptions and unverified assumptions are visible with owners.

A green CLI audit is only one evidence source. It is not a production-readiness certificate.
