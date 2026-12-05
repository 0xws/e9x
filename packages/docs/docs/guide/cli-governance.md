# CLI rule governance

The CLI provides deterministic source/configuration observations. It does not certify runtime behavior, application security or conformance to the entire E9X standard.

## Rule catalogue

Each finding emitted by the CLI MUST have a stable rule ID, a documented scope and syntax model, severity, confidence, rationale, remediation and a test fixture. Rule IDs are public identifiers: do not reuse an ID for a different behavior. If a rule is materially redefined, document the change and consider a new ID.

| Rule family | Scope | Known limitations | Expected evidence |
|---|---|---|---|
| `AUTHZ.*` | Statically discoverable routes compared with permission/policy metadata | Dynamic route composition, runtime middleware, policy semantics, object ownership and tenant scoping cannot be proven from source inventory | Route inventory, permission manifest, positive/negative runtime tests |
| `ARCH.*` | Import and source patterns such as framework dependencies in domain modules | Re-exports, dynamic loading, generated code and runtime dependency injection may evade static discovery | Architecture tests and human boundary review |
| `DB.*` | Recognized schema/migration source patterns | Cannot establish production schema state, lock impact, data volume, successful deployment or recovery readiness | Migration CI, staging rehearsal, schema verification and recovery plan |
| `ENV.*` | Recognized environment access/configuration patterns | Cannot prove secret-manager access policy, deployment values, log redaction or runtime exposure | Secret scanning, deployment review and runtime configuration checks |

The table describes rule families and intended evidence. It does not assert that every requirement in the normative standard currently has a scanner rule.

## Severity and confidence

- **Severity** describes the potential consequence of the reported condition: `error` blocks the CLI's configured quality gate, `warning` requires review, and `info` is an observation.
- **Confidence** describes how strongly the scanner's recognized syntax supports the finding: `high`, `medium` or `low`.
- Severity and confidence are independent. A high-impact risk can have low static confidence and still require urgent human investigation.

The CLI's exit code reflects configured finding severity, not proof that no vulnerability exists. An empty result can mean that the scanner found no supported pattern, not that the application is safe.

## Rule lifecycle and required fixtures

A rule change MUST include:

1. Stable ID and documented behavior.
2. Supported syntax and exclusions.
3. Severity and confidence rationale.
4. Positive fixtures that must produce the finding.
5. Negative fixtures that must not produce it.
6. Tests for malformed or ambiguous configuration where relevant.
7. Remediation guidance.
8. Known false-positive and false-negative limitations.
9. CI evidence for the relevant package tests.

Do not silently expand a rule's syntax coverage without fixtures. If a scanner cannot safely parse a construct, report uncertainty or leave it to runtime/human verification rather than guessing.

## CI enforcement

Projects SHOULD run the CLI in CI after initializing and reviewing its configuration. Choose a failure threshold deliberately; security-relevant missing declarations should not be downgraded merely to obtain a green build. Store machine-readable reports as CI artifacts where they help review trends.

Before enforcement, review a baseline report, resolve false positives with explicit supported configuration or tracked exceptions, and record the CLI version. CI MUST NOT treat static scan success as a replacement for tests, code review or runtime policy verification.

## Rule coverage and traceability

A standard requirement may have one of four evidence paths:

- **CLI:** a deterministic implemented rule, stable ID and positive/negative fixture exist.
- **Automated test:** the behavior requires runtime execution or a project-specific integration.
- **Human review:** the decision is semantic, contextual or operational.
- **Not yet evidenced:** the project has not supplied adequate evidence.

Do not claim CLI enforcement until the rule and its tests exist in the repository. The requirement's evidence column is not an assertion that the CLI has a corresponding rule.
