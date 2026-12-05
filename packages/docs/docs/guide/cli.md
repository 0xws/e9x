# `@elysia9x/cli`

The CLI is a Bun-native governance tool. Audit commands are read-only; `init` and integration installation explicitly create metadata or provider files and preserve existing files by default.

## Runtime compatibility

The E9X repository and CI development baseline is Bun 1.4.5. The published CLI package declares Bun `>=1.4.5`; that minimum is a compatibility claim and must be kept aligned with the lowest Bun version actually exercised by CI. Do not infer support for older Bun versions from TypeScript or Node compatibility.

## Install

```bash
bunx --package @elysia9x/cli elysia9x --help
```

Or add it as a development dependency:

```bash
bun add -d @elysia9x/cli
```

## Commands

```bash
elysia9x init
elysia9x doctor
elysia9x scan
elysia9x permissions audit
elysia9x permissions audit --feature missions
elysia9x routes inventory
elysia9x architecture audit
elysia9x database audit
elysia9x env audit
elysia9x report --format json
elysia9x integrations install claude
elysia9x integrations install codex
elysia9x integrations install cursor
elysia9x integrations install vibe
elysia9x integrations install vibe --user
```

Commands accept `--cwd <directory>` so a tool can audit a project without changing its current working directory.

## Project metadata

`elysia9x init` creates `.elysia9x/config.json`, `.elysia9x/permissions.json` and `.elysia9x/policies.json` without overwriting existing files. It does not grant public access to any endpoint.

## Findings and rule semantics

A finding includes a stable rule ID, severity, confidence, evidence, file/line when available and remediation. Permission audit reports also include the discovered endpoint access state, policy ID and review freshness. JSON output is suitable for CI and future SARIF conversion.

- Severity describes impact/urgency; confidence describes how strongly a supported source pattern matches.
- Static route discovery supports literal Elysia route declarations and Next.js Route Handler exports in the initial release.
- Dynamic registration and composed plugins may be missed.
- Static checks cannot prove runtime middleware, object authorization, tenant isolation, deployment configuration or operational recovery.
- An empty scan means no supported finding was produced; it does not mean the project is secure or conformant.

See [CLI rule governance](/guide/cli-governance) for stable-ID, fixture, limitation and enforcement requirements.

## CI

Pin the CLI version used in CI. Review the baseline findings before making a severity threshold blocking. Fix or explicitly track findings rather than disabling rules to achieve a green build. Every implemented rule must have deterministic positive and negative fixtures. Keep runtime authorization and migration tests as separate evidence.
