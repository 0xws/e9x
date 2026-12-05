# Incremental migration of an existing project

E9X adoption MUST NOT require a big-bang rewrite. The existing application remains operational while boundaries are assessed and migrated in small, reversible steps.

## 1. Discover and inventory the current system

Record the current branch/commit, supported runtimes, package manager, framework versions, deployables, environments, data stores, external dependencies and CI commands.

Inventory:

- routes, consumers, scheduled jobs and externally callable entry points;
- authentication mechanisms, roles/policies and resource ownership checks;
- feature/capability boundaries and cross-feature dependencies;
- persistence models, migrations, critical constraints and data ownership;
- tests, build checks, observability and deployment/recovery procedures;
- coding-agent instructions, writable scopes and automation credentials.

Keep the inventory factual. Mark unknown or dynamically composed behavior as unverified, not absent.

## 2. Assess architecture and risk

Map the current architecture and identify trust boundaries, data classifications, tenant boundaries, high-value workflows and irreversible operations. Review identity propagation and authorization at each server-side boundary.

Classify findings:

- **Blocker:** known critical exposure, unsafe data behavior or release-blocking correctness issue.
- **High:** a material security, data-integrity or availability risk.
- **Medium:** architectural drift or missing evidence that should be addressed on the relevant slice.
- **Low:** maintainability or consistency improvement without immediate production risk.
- **Unknown:** behavior cannot yet be established; assign investigation before changing it.

Severity is the risk of the observed condition, not a score for how far the code differs from an example layout.

## 3. Document current state and select the target

Create a short current-state architecture map and a target-state view. Record the E9X standard version, profile, risk overlays, known exceptions and compatibility constraints.

For each target boundary, state ownership, allowed dependencies, public contracts, data ownership, authorization rules, failure semantics and evidence required. A target that cannot be described clearly is not ready for implementation.

## 4. Build a gap register and migration plan

Every gap has an ID, affected feature/boundary, current evidence, target requirement IDs, severity, owner, dependencies, proposed change, validation, rollout strategy and status.

Prefer vertical slices that deliver a coherent capability. Prioritize security/data-integrity blockers, then high-risk boundaries and work that unlocks other migration steps. Avoid broad mechanical folder moves without behavior or ownership improvement.

## 5. Migrate feature and dependency boundaries incrementally

For each slice:

1. Select one capability and name one accountable writer.
2. Capture behavior with characterization or contract tests before refactoring.
3. Define its public interface and dependencies.
4. Move or wrap code behind the target boundary without changing externally visible behavior unnecessarily.
5. Introduce domain/application logic only where it clarifies real invariants.
6. Keep adapters at the edge and prevent new dependencies on private internals.
7. Remove the old path only after callers are migrated and evidence passes.

Temporary compatibility adapters are acceptable when explicitly tracked with an owner and removal condition.

## 6. Reconcile security and permissions

Inventory every route and background entry point, including dynamically composed plugins and internal jobs. Map authentication, action, resource and tenant decisions. Missing policy is not public access.

Add allow and deny tests for each migrated protected operation, including resource ownership and cross-tenant cases where applicable. When identity or policy behavior cannot be safely reconciled, stop that slice and obtain human security review before rollout.

## 7. Migrate data without a big bang

Classify schema changes as additive, compatible transition, or destructive. Prefer expand/contract:

1. Add compatible schema structures.
2. Deploy code that can read/write the old and new representation as required.
3. Backfill with bounded, observable and resumable jobs.
4. Verify counts, constraints and semantic consistency.
5. Switch reads/writes behind a controlled release.
6. Retain the old representation until rollback is no longer needed.
7. Remove obsolete schema only in a separately reviewed migration.

For every migration record expected lock duration, table size considerations, deployment ordering, backup status, rollback feasibility and forward-recovery procedure. A database rollback is not assumed to be safe after new writes have occurred.

## 8. Validate and roll out

Run relevant unit, integration, contract, authorization and migration tests. Compare before/after behavior for the affected slice. Deploy using a rollout compatible with the migration plan (feature flag, canary, staged rollout or maintenance window as appropriate).

Observe error rates, latency, authorization denials, queue lag and data-integrity signals. Define a stop/rollback threshold before release.

## 9. Roll back or recover forward

Prefer application rollback when the schema remains backward compatible. If the schema has accepted writes in the new format, an application rollback may be unsafe; use an explicitly tested compatibility path or forward fix instead.

Do not delete or rewrite production data as an automated recovery shortcut. Preserve evidence, stop the affected writer if necessary, restore service safely and reconcile data with an accountable human operator.

## 10. Conformance report and exit

For each migrated slice, report:

- requirements satisfied and evidence links;
- tests run and not run;
- scanner findings and limitations;
- remaining exceptions and unknowns;
- migration and deployment commit references;
- rollback/forward-recovery status;
- owner and next review date.

A legacy gap may remain during progressive adoption, but it MUST be explicit, risk-assessed, owned and time-bounded. Do not describe a partially migrated project as fully conformant.
