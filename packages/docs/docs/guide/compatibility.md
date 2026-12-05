# Versioning and compatibility

E9X is a coordinated standard, documentation, CLI and provider-integration project. Its parts evolve at different rates; a project must know which rules govern it and which toolchain combinations have actually been tested.

## Version identities

- **Standard version:** semantic version for normative requirements and their meaning.
- **Documentation revision:** the documentation source commit/tag that explains a standard version. Documentation pages may receive clarifications without changing normative semantics.
- **CLI version:** the independently released scanner/initializer implementation. Its version does not imply that every standard requirement is enforced.
- **Plugin version:** the provider-specific integration package version and supported host format.
- **Toolchain compatibility:** an explicit tested matrix for Bun, TypeScript, Elysia, React/Next.js, Eden Treaty, Drizzle and relevant database/runtime versions.

The documentation website is the source of truth for the currently maintained E9X release. Projects MUST pin an immutable standard tag or commit in their adoption record; a floating website URL is not a version pin.

## Semantic versioning for the standard

- **MAJOR:** removes or changes a MUST/MUST NOT, changes requirement applicability in a way that can make a conforming project non-conforming, or introduces a breaking architecture/compatibility expectation.
- **MINOR:** adds normative requirements, profiles or overlays without retroactively invalidating previously conforming behavior; may add optional guidance.
- **PATCH:** clarifies wording, corrects examples or fixes non-normative documentation without changing requirement meaning.

Every normative requirement has a stable ID. IDs are not reused. Retired requirements remain in the change history with a replacement or reason.

## CLI and plugin compatibility

CLI and plugin packages use independent semantic versions and Changesets. A CLI scanner MUST identify its own version and rule IDs in machine-readable reports. A tool update may add findings; release notes identify rule additions, severity changes and behavior changes.

A CLI rule is not a proxy for the whole standard. Projects pin a CLI version for reproducible CI and upgrade deliberately. A plugin installation does not define the governing standard version and does not grant tool permissions.

Provider plugins declare the host manifest/API format they target. Experimental integrations are labeled as such. Host format changes require fixture/manifest validation and release notes.

## Compatibility matrix

The project maintains a tested matrix here as CI evidence becomes available. Empty or unverified cells are not promises.

| Component | Current repository baseline | Compatibility promise |
|---|---|---|
| Bun (E9X development) | 1.4.5 (repository `.bun-version`, package manager and CI) | CI tested at this pinned version |
| Bun (published CLI) | Declared package engine | Must match the lowest Bun version exercised in CI before being advertised |
| TypeScript | 5.9.3 range in workspaces | Compiler API and package typechecks tested by CI |
| VitePress | 1.6.4 range | Docs build tested by CI |
| Elysia / Eden Treaty / Drizzle / React / Next.js | Application-selected | No complete compatibility matrix is asserted by this repository yet; pin and test versions in each adopting app |

Do not read “works with Bun 1.2+” from an engine field as a verified promise unless CI tests the lowest supported version. Do not infer framework compatibility from an example alone.

## Deprecation and migration

A deprecated requirement, CLI option or plugin behavior must include: stable ID/name, replacement, reason, first deprecated version, earliest removal version, migration steps and compatibility notes. Security fixes may require a shorter transition; explain the risk and provide mitigations.

Breaking changes require a major version unless the existing documented policy explicitly identifies an urgent security exception. Migration tooling is opt-in, reviewed and non-destructive by default.

## Releases and project adoption

Changesets manages independent package release notes. The standard's normative version is tracked in the standard document and adoption records; package version bumps alone do not silently change a project's governing standard.

At upgrade, project owners compare requirement IDs and meanings, review changed CLI rules, run migration guidance, update the adoption record and record any new exceptions. A project may temporarily retain an older standard only when its support status and risk are explicit.
