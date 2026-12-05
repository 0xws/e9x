# E9X standard governance and change policy

## Authority and maintenance

The normative keywords MUST, MUST NOT, SHOULD, SHOULD NOT and MAY follow [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119), with uppercase interpretation clarified by [RFC 8174](https://www.rfc-editor.org/rfc/rfc8174). CONDITIONAL is an E9X applicability label, not an RFC keyword.

The normative catalogue is maintained in `standard/requirements.md`. This page defines how that catalogue changes. The documentation site is the source of truth for maintained E9X guidance; generated LLM files are derived artifacts.

Each maintained standard release MUST identify a release tag or immutable commit, standard version, publication date, maintainers and change summary. The repository currently describes a proposed 0.1.0 catalogue; it is not retroactively binding on projects until they explicitly adopt that release.

## Changes to requirements

A requirement change MUST preserve its stable ID when meaning and applicability remain materially unchanged. Create a new ID when the risk/control meaning changes; never reuse retired IDs. Each change must update applicability, rationale, evidence, enforcement and exception rules together.

Changes that make a previously conforming implementation non-conforming require a MAJOR standard release. Additive requirements use MINOR. Clarifications that do not alter normative meaning use PATCH. A security correction may require an expedited release, but it must still identify affected projects and provide a safe migration path.

A standard change pull request includes:
- problem and affected requirement IDs;
- proposed normative text and applicability;
- alternatives and trade-offs;
- expected evidence and enforcement impact;
- compatibility impact and migration guidance;
- tests/validation performed;
- human maintainer approval.

## Conformance and exceptions

Conformance is assessed against a specific standard version and selected profile/overlays. A project may report conforming, partially conforming or not assessed. A scanner exit code alone is not a conformance result.

Exceptions are scoped, time-bounded risk acceptances, not edits to the standard. Each records requirement ID, affected component, rationale, impact, compensating controls, approver, expiry and reassessment link. An agent may draft but cannot approve an exception affecting security, data integrity, tenant isolation or production operations.

## Compatibility and support

E9X does not claim support for framework/runtime combinations merely because they appear in prose. A support statement requires a documented version range and repeatable CI evidence. The absence of a matrix entry means no repository-level compatibility promise.

A release should publish the matching docs, CLI and plugin package versions, explain any drift between them and record known limitations. The adoption record is the source used by a project to determine its governing standard version.

## Review and history

Normative changes require review by a human maintainer. Security-sensitive requirements also require a reviewer with relevant security responsibility. Keep material decisions in ADRs and preserve release/change history so adopting projects can assess upgrades without relying on mutable generated context.
