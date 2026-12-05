# Implemented CLI rule reference

This catalogue reflects the rule IDs currently emitted by `packages/cli/src/scanner.ts` and `packages/cli/src/permissions.ts`. It is an inventory of implemented static checks, not a complete enforcement map for the normative standard.

Severity is the emitted finding severity. Confidence is the scanner's configured confidence, not the probability that the application is exploitable. Static checks do not prove runtime behavior.

## Authorization and permission inventory

| Rule ID | Severity | Confidence | Trigger / scope | Known limitations and remediation |
|---|---|---|---|---|
| `AUTHZ.MANIFEST_MISSING` | error | high | Permission manifest absent | Static endpoint inventory only sees supported literal routes; initialize and classify every endpoint. |
| `AUTHZ.MANIFEST_INVALID` | error | high | Permission JSON cannot be parsed | Does not validate runtime policy semantics; fix JSON and validate schema. |
| `AUTHZ.MANIFEST_SCHEMA_INVALID` | error | high | Manifest has no routes array | Only checks top-level shape; validate each entry and version. |
| `AUTHZ.ROUTE_ENTRY_INVALID` | error | high | Entry lacks feature/method/path/access strings | Does not prove route matching; correct entry then test discovery. |
| `AUTHZ.POLICY_REGISTRY_INVALID` | error | high | Policy registry JSON parse failure | Does not evaluate policy code; repair registry and test policies. |
| `AUTHZ.POLICY_REGISTRY_SCHEMA_INVALID` | error | high | Existing registry lacks policies array | Checks top-level shape only; validate IDs and definitions separately. |
| `AUTHZ.DUPLICATE_DECLARATION` | error | high | Duplicate normalized feature/method/path declaration | Route normalization is syntactic; inspect dynamic aliases manually. |
| `AUTHZ.MISSING_DECLARATION` | error | high | Discovered endpoint has no permission declaration | Dynamic/composed endpoints may be absent from static discovery; reconcile with runtime route inventory. |
| `AUTHZ.INVALID_ACCESS_STATE` | error | high | Access state is not protected or public | Does not validate middleware; choose explicit state and prove runtime behavior. |
| `AUTHZ.POLICY_MISSING` | error | high | Protected endpoint has no policy ID | A policy ID does not prove that the route invokes the policy. |
| `AUTHZ.POLICY_UNKNOWN` | error | high | Protected endpoint policy ID absent from registry | Registry membership does not prove policy implementation or correctness. |
| `AUTHZ.RESOURCE_SCOPE_UNDECLARED` | warning | medium | Protected route lacks resource-scope note | Documentation metadata only; add object/tenant negative tests. |
| `AUTHZ.TEST_REFERENCE_MISSING` | warning | high | Protected route lacks authorization test path | Presence is not coverage; author allow/deny/ownership/tenant tests. |
| `AUTHZ.TEST_REFERENCE_BROKEN` | error | high | Referenced authorization test file does not exist | Existence does not prove the test executes or asserts denial. |
| `AUTHZ.REVIEW_INCOMPLETE` | error | high | Protected route misses reviewer/reviewedAt/expiresAt | Metadata is not an independent review; obtain actual human review. |
| `AUTHZ.REVIEW_DATE_INVALID` | error | high | Protected route dates cannot be parsed | Date parsing does not establish reviewer competence or scope. |
| `AUTHZ.REVIEW_EXPIRED` | error | high | Protected route review expiry is in the past | Re-review and update the record; do not extend expiry without review. |
| `AUTHZ.REVIEW_STALE` | warning | high | Protected route review exceeds configured max age | Freshness is metadata; re-evaluate route behavior and evidence. |
| `AUTHZ.ENFORCEMENT_UNVERIFIED` | warning | low | No recognized authorization marker in the statically captured route snippet | Marker search can miss composed middleware and can match irrelevant text; inspect runtime route wiring. |
| `AUTHZ.PUBLIC_REVIEW_INCOMPLETE` | error | high | Public route lacks reason, reviewer, review date or expiry | A completed record does not make exposure safe; human review required. |
| `AUTHZ.PUBLIC_REVIEW_DATE_INVALID` | error | high | Public route review dates cannot be parsed | Correct dates and obtain a real exposure review. |
| `AUTHZ.PUBLIC_REVIEW_EXPIRED` | error | high | Public route exposure review expiry is in the past | Re-review exposure or protect the route. |
| `AUTHZ.PUBLIC_REVIEW_STALE` | warning | high | Public route review exceeds configured max age | Re-review the reason, reachable data and abuse surface. |
| `AUTHZ.ORPHAN_DECLARATION` | warning | high | Permission entry has no matching discovered endpoint | May be a dynamic route or stale declaration; compare with runtime inventory before removal. |
| `AUTHZ.POLICY_REGISTRY_MISSING` | warning | high | Policy registry file absent | Create and test policy definitions; never replace it with an allow-all fallback. |

## Architecture, feature boundaries and operations

| Rule ID | Severity | Confidence | Trigger / scope | Known limitations and remediation |
|---|---|---|---|---|
| `ARCH.CROSS_FEATURE_INTERNAL_IMPORT` | error | medium | Import path appears to cross into another feature's private internals | Regex over static import/export module strings; aliases/barrels/dynamic imports may evade or confuse it. Import through an intentional public API. |
| `ARCH.DOMAIN_FRAMEWORK_IMPORT` | error | high | Domain module imports recognized framework/database package | Checks known package prefixes only; extend only with tested cases. Move infrastructure dependencies outward. |
| `ARCH.DOMAIN_OUTWARD_IMPORT` | error | medium | Domain module imports a path resembling infrastructure, transport or UI | Path-pattern heuristic; inspect actual import resolution. Reverse dependency through a port. |
| `OPS.CONSOLE_LOG` | warning | high | `console.log/debug/info` call found in feature source | Does not catch every logger or identify sensitive payload; use structured, redacted logging. |
| `CONFIG.DIRECT_ENV_ACCESS` | warning | medium | Direct `process.env.NAME` use outside `server/config/` | Does not currently detect every destructuring/computed/Bun.env form in this check; inject validated configuration. |
| `FEATURE.PUBLIC_ENTRY_MISSING` | warning | high | Feature directory lacks `index.ts` | Only enforces this filename convention; an app may have another deliberate export strategy. Document or add a public entry. |

## Database, environment and secret patterns

| Rule ID | Severity | Confidence | Trigger / scope | Known limitations and remediation |
|---|---|---|---|---|
| `DB.DESTRUCTIVE_MIGRATION` | warning | high | SQL contains recognized DROP or TRUNCATE form | Regex may miss dynamic SQL/other syntax and may flag commented SQL. Review data impact, deployment compatibility and recovery. |
| `DB.UNBOUNDED_UPDATE` | warning | medium | Recognized UPDATE statement has no WHERE in captured statement text | SQL parser is not used; CTEs/procedural or dialect forms can confuse matching. Confirm intent and use bounded backfills where necessary. |
| `DB.UNBOUNDED_DELETE` | error | high | Recognized DELETE FROM table with no WHERE | Regex only covers supported simple syntax; inspect dialect-specific and dynamic SQL. Require explicit human approval for destructive intent. |
| `DB.MIGRATIONS_NOT_FOUND` | info | medium | No file found in conventional migration directories | Custom migration locations may be valid; declare them in configuration/documentation. |
| `ENV.EXAMPLE_MISSING` | warning | high | Environment variable references exist but `.env.example` does not | Source-pattern discovery is partial; maintain deployment configuration inventory too. |
| `ENV.EXAMPLE_GAP` | warning | medium | Referenced variable absent from `.env.example` | Dynamic variable names and alternative env mechanisms may be missed; update safe template values. |
| `SECURITY.POSSIBLE_HARDCODED_SECRET` | error | low | Heuristic credential-like assignment pattern in selected source/config files | High false-positive and false-negative risk; examples excluded; use a dedicated secret scanner and rotate confirmed exposures. |

## Test status and rule lifecycle

The existence of a rule in this inventory does not imply comprehensive fixture coverage. A rule is eligible for a CI enforcement claim only after the repository has deterministic positive and negative tests for its supported syntax, including ambiguous/unsupported cases where practical.

When changing a rule:
1. Preserve the ID for materially unchanged behavior; otherwise create a new ID and document deprecation.
2. Update the syntax and limitations row above.
3. Add positive and negative fixtures.
4. Verify severity and confidence on each fixture.
5. Explain false-positive and false-negative behavior.
6. Confirm the standard-requirement links and CI use.

The current suite is not yet a full per-rule test matrix; use the CI test results and individual test files as the actual evidence, not this table alone.
