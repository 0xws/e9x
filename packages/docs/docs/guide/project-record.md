# E9X project adoption record

Copy this template into `.elysia9x/standard.json` or maintain an equivalent reviewed record. Replace every placeholder; do not treat an unfilled template as evidence of adoption.

```json
{
  "recordVersion": 1,
  "standard": {
    "id": "E9X-STD",
    "version": "0.1.0",
    "source": "https://github.com/0xws/e9x/tree/<immutable-tag-or-commit>/packages/docs/docs/standard",
    "adoptedAt": "YYYY-MM-DD",
    "reviewedAt": "YYYY-MM-DD"
  },
  "project": {
    "name": "<project-name>",
    "profile": "web-app",
    "profiles": ["web-app"],
    "overlays": {
      "multiTenant": {
        "enabled": false,
        "rationale": "Explain why this is or is not applicable."
      },
      "sensitiveData": {
        "enabled": false,
        "rationale": "Explain why this is or is not applicable."
      },
      "payments": {
        "enabled": false,
        "rationale": "Explain why this is or is not applicable."
      },
      "publicCritical": {
        "enabled": false,
        "rationale": "Explain why this is or is not applicable."
      },
      "async": {
        "enabled": false,
        "rationale": "Explain why this is or is not applicable."
      }
    }
  },
  "assessment": {
    "status": "not-assessed",
    "assessor": "<accountable-human>",
    "evidenceLocation": "<link-or-path>",
    "knownGaps": [],
    "exceptions": []
  }
}
```

## Record rules

- Replace the source placeholder with an immutable tag or commit reference. The mutable website URL alone is not sufficient.
- Choose one primary profile: `web-app`, `api-service`, `worker`, `library` or `migration`. The `profiles` array is reserved for explicitly documented compositions; do not use it to bypass profile-specific requirements.
- Record every overlay decision and rationale. A disabled overlay with no rationale is incomplete.
- Assessment status is `conforming`, `partially-conforming` or `not-assessed`. An empty gap list does not itself prove conformance.
- Each gap has an ID, requirement ID(s), scope, risk/severity, accountable owner, target date, mitigation and evidence status.
- Each exception has requirement ID, affected scope, rationale, risk, compensating control, human approver, approval date, expiry date and decision/issue link.
- Reassess at material architecture, data, identity, runtime or standard-version changes.

The CLI's current initializer creates scanner metadata, not this adoption decision. Do not claim that `elysia9x init` adopts a standard version or selects profiles on behalf of the owner.
