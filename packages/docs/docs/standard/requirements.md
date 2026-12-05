# E9X normative engineering requirements

**Standard ID:** E9X-STD  
**Initial standard version:** 0.1.0  
**Status:** Proposed for review  
**Applies to:** Applications that explicitly adopt E9X. Profile- and risk-conditional requirements are marked below.

This catalogue is normative. The surrounding guide explains rationale and implementation choices; it does not silently weaken a requirement in this file. A project records its adopted E9X version and selected profile in `.elysia9x/standard.json` or an equivalent reviewed architecture record.

## 1. Requirement language

E9X uses the requirement-keyword conventions defined by **[RFC 2119, Key words for use in RFCs to Indicate Requirement Levels](https://www.rfc-editor.org/rfc/rfc2119)** and clarified by **[RFC 8174, Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words](https://www.rfc-editor.org/rfc/rfc8174)**.

In accordance with RFC 8174, the normative meanings below apply when these terms appear in all capitals:

- **MUST / MUST NOT:** absolute requirements or prohibitions. A deviation is non-conforming and requires an approved, time-bounded exception before the affected change is released.
- **SHOULD / SHOULD NOT:** a recommendation for which valid reasons may exist to depart; the consequences must be understood, justified and documented before choosing a different course.
- **MAY:** truly optional behavior; one implementation may include it and another omit it without violating the requirement.
- **CONDITIONAL:** an E9X applicability label, not an RFC 2119 keyword. The requirement level and the condition are both stated in the requirement row; it is mandatory only when that condition applies.

E9X uses uppercase forms to make normative statements visually unambiguous. The RFC keyword interpretation does not convert an illustrative example, rationale or ordinary prose use into a normative requirement. A requirement marked **manual** is not mechanically enforced by the CLI. A scanner result is evidence about source patterns, not proof of runtime behavior.

## 2. Profiles and applicability

Projects select one primary profile and any applicable risk overlays.

| Profile | Intended use | Baseline |
|---|---|---|
| `web-app` | Browser-facing application with server APIs/BFF | All universal requirements plus browser, identity, API and data controls |
| `api-service` | Elysia or other TypeScript API | All universal requirements plus API, identity and data controls |
| `worker` | Background workers and scheduled processing | All universal requirements plus idempotency, retry and operational controls |
| `library` | Reusable TypeScript package | All universal requirements plus public API, compatibility and supply-chain controls |
| `migration` | Existing system adopting E9X incrementally | Requirements apply to changed and newly governed boundaries; the adoption plan records legacy gaps and deadlines |

Overlays:

- **MULTI-TENANT:** activates tenant isolation, tenant-scoped data access, cross-tenant negative tests and tenant-aware operations.
- **SENSITIVE-DATA:** activates data classification, minimization, retention, access logging and deletion requirements appropriate to the data.
- **PAYMENTS:** activates payment-provider verification, idempotency, reconciliation and financial audit requirements.
- **PUBLIC-CRITICAL:** activates stronger availability, recovery, incident and change-control evidence.
- **ASYNC:** activates durable delivery, retry bounds, dead-letter/replay and idempotency requirements.

A project MUST record why selected overlays apply or do not apply. Unknown risk is not a reason to silently omit an overlay; record it as an open risk and obtain human review.

## 3. Requirement record format

Every requirement has a stable identifier and the following fields:

- **Level:** MUST, SHOULD, MAY or CONDITIONAL.
- **Applicability:** profile, overlay or universal.
- **Rationale:** the risk or design goal addressed.
- **Evidence:** artifacts a reviewer can inspect.
- **Enforcement:** CLI, CI/test, human review or a combination.
- **Exception:** how a justified deviation is recorded.

Exceptions MUST include the requirement ID, affected scope, rationale, risk, compensating control, approving owner, expiry/review date and issue/ADR link. Security, privacy, authorization, tenant-isolation and destructive data requirements cannot be waived by an agent. They require a human owner’s approval before the exception takes effect.

## 4. Catalogue

### Structure

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-STR-001 | MUST · universal | Source code MUST be organized around explicit application capabilities or package responsibilities; avoid a single global technical-layer tree as the only ownership boundary. | Keeps change ownership local. | Repository map; feature/package boundaries. | Human review; architecture audit where supported. |
| E9X-STR-002 | MUST · universal | Dependencies MUST point toward stable policy/domain code; domain code MUST NOT import framework, transport, database or vendor adapter modules. | Prevents infrastructure from owning business rules. | Import graph; representative domain tests. | CLI architecture scanner plus human review. |
| E9X-STR-003 | SHOULD · universal | A modular monolith SHOULD be the default deployment and code organization until independent scaling, ownership, isolation or release needs are demonstrated. | Avoids distributed-systems cost without benefit. | ADR for service extraction. | Human review. |
| E9X-STR-004 | MUST · universal | Cross-feature dependencies MUST use an explicit public interface or application contract; importing another feature's private internals is prohibited. | Preserves ownership and change isolation. | Dependency map; import-boundary tests or lint rules. | Automated where boundaries are configured; otherwise review. |

### Domain

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-DOM-001 | MUST · universal | Business invariants MUST be enforced by application/domain policy and MUST NOT rely only on UI validation. | Clients are untrusted and may bypass UI. | Use-case/domain tests including invalid transitions. | Tests; human review. |
| E9X-DOM-002 | SHOULD · universal | Use DDD tactical patterns only where domain complexity justifies them; do not introduce entities, aggregates or repositories as ceremony. | Keeps abstraction proportional. | Domain model and ADR when complexity is material. | Human review. |
| E9X-DOM-003 | MUST · universal | Time, money, identity and other invariant-bearing values MUST have explicit representations and semantics; implicit string/number conventions are insufficient at boundaries. | Prevents unit and precision errors. | Value types, schema definitions, tests. | Typecheck/tests; review. |

### Contracts

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-CON-001 | MUST · universal | Every external input MUST be validated at runtime before use. TypeScript static types alone are not runtime validation. | Runtime data is untrusted. | Schemas and invalid-input tests. | Tests; partial scanner support only. |
| E9X-CON-002 | MUST · web-app/api-service | Public API responses MUST use explicit, versionable DTOs; persistence models MUST NOT be serialized by accident. | Separates storage from contract. | Response schemas/DTOs and contract tests. | Tests; human review. |
| E9X-CON-003 | SHOULD · web-app | A frontend-oriented BFF SHOULD expose application capabilities and screen/task-shaped contracts rather than mirror database tables. | Reduces frontend coupling to persistence. | API design and consumer contract tests. | Human review. |
| E9X-CON-004 | MUST · universal | Contract changes MUST identify compatibility impact and provide a migration or deprecation path when consumers can be independently deployed. | Avoids breaking consumers silently. | Change notes, compatibility tests, migration guide. | CI tests and review. |

### Security

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-SEC-001 | MUST · web-app/api-service | Every endpoint MUST be explicitly declared protected or intentionally public; missing or unresolved declarations MUST fail closed. | Prevents accidental exposure. | Route inventory, permission manifest, tests. | CLI permission audit; CI policy. |
| E9X-SEC-002 | MUST · protected resources | Authorization MUST verify action and resource scope on the server for every protected operation. | Authentication alone does not establish access to an object. | Allow/deny tests for owner, non-owner and boundary cases. | Tests and human review; static scan is not proof. |
| E9X-SEC-003 | CONDITIONAL · MULTI-TENANT | Every tenant-owned read/write MUST derive tenant scope from trusted authenticated context and enforce it in query/constraint boundaries. Cross-tenant access MUST be denied by default. | Prevents tenant escape. | Cross-tenant negative tests, query constraints, database constraints where feasible. | Integration tests and human security review. |
| E9X-SEC-004 | MUST · universal | Authorization or policy-evaluation errors, missing identity and unknown policy states MUST fail closed. | Avoids permissive failure modes. | Denial/error-path tests. | Tests; human review. |
| E9X-SEC-005 | MUST · universal | Secrets MUST NOT be committed, logged, exposed to clients or embedded in generated agent context. | Protects credentials and systems. | Secret scanning, deployment secret configuration, logging review. | CI secret scanning and human review. |
| E9X-SEC-006 | SHOULD · universal | Security-sensitive actions SHOULD produce privacy-aware audit events with actor, action, target, result and correlation metadata. | Enables investigation and accountability. | Audit-event tests and retention policy. | Tests; human review. |
| E9X-SEC-007 | MUST · universal | Security exceptions and public-route decisions MUST identify a human reviewer and review date. Agents MUST NOT self-approve them. | Maintains accountable authorization decisions. | Permission manifest/review record. | CLI metadata checks where configured; human gate. |

### Data

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-DAT-001 | MUST · persistence | Critical invariants MUST be protected by database constraints and transactions where supported, not only by application pre-checks. | Handles races and concurrent writers. | Schema constraints and transaction tests. | Migration tests; human review. |
| E9X-DAT-002 | MUST · persistence | Schema changes MUST be delivered through reviewed, version-controlled migrations; production schema MUST NOT depend on ad hoc manual edits. | Makes environments reproducible. | Migration files, deployment logs and schema checks. | CI migration validation; operational review. |
| E9X-DAT-003 | MUST · persistence | Migrations MUST state deployment compatibility, lock/availability risks and rollback or forward-recovery strategy. | Prevents unsafe schema rollout. | Migration plan and recovery procedure. | Human review; deployment gate. |
| E9X-DAT-004 | CONDITIONAL · ASYNC | State changes and their durable event publication MUST be atomic through an outbox or equivalent proven design when losing publication would violate business correctness. | Avoids dual-write inconsistency. | Transactional tests, retry/replay evidence. | Integration tests; human review. |
| E9X-DAT-005 | CONDITIONAL · SENSITIVE-DATA | Sensitive data MUST have documented purpose, access, retention and deletion handling. | Limits exposure over the data lifecycle. | Data inventory, retention/deletion tests. | Human privacy/security review. |

### Quality

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-QLT-001 | MUST · universal | Every material business invariant MUST have an automated test at the lowest meaningful layer. | Keeps behavior stable. | Unit/domain test coverage of invariants. | CI tests; review. |
| E9X-QLT-002 | MUST · web-app/api-service | Protected operations MUST include negative authorization tests, including wrong-resource and wrong-tenant cases when applicable. | Prevents access-control regressions. | Integration test results. | CI tests; human review. |
| E9X-QLT-003 | MUST · universal | CI MUST run deterministic typecheck, tests and build/validation commands for changed packages. | Reproducible change quality. | Workflow definition and successful run. | CI. |
| E9X-QLT-004 | SHOULD · universal | High-risk changes SHOULD receive independent review by someone or an agent that did not author the change. | Reduces blind spots. | Review record and findings. | Human process. |
| E9X-QLT-005 | MUST · universal | A report MUST distinguish tests executed, tests skipped, static observations and unverified assumptions. | Prevents false confidence. | Change report or audit report. | Review. |

### Operations

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-OPS-001 | MUST · deployable | Environments and deployments MUST be reproducible from reviewed configuration and documented prerequisites. | Reduces configuration drift. | Build/deploy workflow and runbook. | CI and operational review. |
| E9X-OPS-002 | MUST · deployable | Secrets MUST be injected through a managed runtime/deployment secret mechanism, not checked into environment files. | Keeps secrets out of source control. | Deployment configuration and secret scanning. | CI and review. |
| E9X-OPS-003 | SHOULD · deployable | Services SHOULD expose health/readiness signals appropriate to their dependencies and lifecycle. | Makes orchestration and failure detection actionable. | Health endpoint or worker readiness evidence. | Integration test; review. |
| E9X-OPS-004 | SHOULD · deployable | Production changes SHOULD have an operator-facing runbook for deploy, rollback/recovery and incident escalation. | Enables reliable operation. | Runbook and tested procedure. | Human operations review. |

### Reliability

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-REL-001 | MUST · network calls | Network calls MUST have explicit timeouts appropriate to the operation. | Prevents unbounded resource occupation. | Client configuration and timeout tests. | Tests; review. |
| E9X-REL-002 | MUST · retrying operations | Retries MUST be bounded and MUST only be used where the operation is safe to repeat or protected by idempotency. | Avoids retry storms and duplicate effects. | Retry policy, idempotency tests. | Tests; human review. |
| E9X-REL-003 | CONDITIONAL · ASYNC | Message/worker processing MUST define acknowledgement, retry, poison-message and replay behavior. | Avoids silent data loss and infinite loops. | Worker tests and operational runbook. | Integration tests; review. |
| E9X-REL-004 | SHOULD · PUBLIC-CRITICAL | Backup and recovery objectives SHOULD be explicit and recovery SHOULD be exercised periodically. | A backup without restore evidence is insufficient. | RPO/RTO, restore exercise log. | Operations review. |

### Intelligence

| ID | Level / applicability | Requirement | Rationale | Evidence | Enforcement |
|---|---|---|---|---|---|
| E9X-INT-001 | MUST · agent-assisted work | An agent MUST inspect project instructions, governing E9X version, architecture records and relevant feature boundaries before editing. | Prevents invented context. | Task plan/context summary. | Human review; agent workflow. |
| E9X-INT-002 | MUST · agent-assisted work | An agent MUST stop and request a human decision when requirements conflict, are materially incomplete, or imply a security/destructive trade-off outside its authority. | Prevents silent architecture invention. | Decision request or ADR. | Human approval gate. |
| E9X-INT-003 | MUST · agent-assisted work | Agent write scope MUST be bounded; concurrent agents MUST NOT edit the same file or migration without explicit coordination. | Prevents overwrites and inconsistent changes. | Task ownership map and diff. | Workflow/review. |
| E9X-INT-004 | MUST · agent-assisted work | An agent MUST report changed files, commands actually run, test outcomes, unverified claims, risks and required human approvals. | Makes delegated work auditable. | Completion report. | Review. |
| E9X-INT-005 | MUST · agent-assisted work | Agents MUST NOT approve their own security exceptions, production releases, irreversible data actions or this standard's maturity gate. | Preserves human accountability. | Approval record. | Human gate. |

## 5. Requirement traceability

The catalogue is the normative index. Each requirement's evidence and enforcement column is the explicit mapping to project artifacts:

1. **Documentation:** this catalogue and the linked guide page describe the requirement and its rationale.
2. **CLI:** a rule is listed only when a deterministic scanner has a corresponding stable rule ID and fixture. A requirement without such a rule remains manual or test-enforced.
3. **Automated tests:** the adopting project supplies tests for runtime semantics such as authorization, tenant isolation, transactionality and retries.
4. **Human review:** reviewers verify architectural intent, deployment risk, profile applicability, exceptions and semantic evidence.

The CLI rule catalogue is a separate inventory of actual implemented checks. It MUST NOT claim coverage of a requirement merely because the requirement appears in this document. Mapping updates require both a rule implementation and positive/negative tests.

## 6. Adoption record

Every adopting repository MUST record:

- E9X standard version and source reference (tag or commit).
- Project profile and activated overlays with rationale.
- Current conformance state: conforming, partially conforming, or not yet assessed.
- Accepted exceptions with owners and expiry dates.
- Known legacy gaps, accountable owners and target dates.
- Last assessment date and assessor.

For new projects, create the record during bootstrap. For migrations, preserve the baseline inventory and update it as each boundary is migrated. Updating the record does not itself prove conformance.
