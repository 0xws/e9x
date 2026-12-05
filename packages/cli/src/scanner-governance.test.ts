import { afterEach, describe, expect, test } from 'bun:test'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { auditArchitecture, auditDatabase, auditEnvironment } from './scanner.ts'
import type { Finding } from './types.ts'

const roots: string[] = []

async function makeRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), 'e9x-rule-fixture-'))
  roots.push(root)
  return root
}

async function put(root: string, relative: string, content: string): Promise<void> {
  const file = path.join(root, relative)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, content)
}

async function collect(run: (root: string, findings: Finding[]) => Promise<void>, root: string): Promise<Finding[]> {
  const findings: Finding[] = []
  await run(root, findings)
  return findings
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })))
})

describe('architecture rule fixtures', () => {
  test('flags cross-feature private imports but allows public entry imports', async () => {
    const root = await makeRoot()
    await put(root, 'features/missions/application/use.ts',
      "import { Account } from 'features/accounts/domain/account'\n")
    await put(root, 'features/accounts/domain/account.ts', 'export interface Account { id: string }\n')
    await put(root, 'features/accounts/index.ts', "export type { Account } from './domain/account'\n")
    await put(root, 'features/billing/application/use.ts',
      "import type { Account } from 'features/accounts'\n")

    const findings = await collect(auditArchitecture, root)
    expect(findings.map((item) => item.ruleId)).toContain('ARCH.CROSS_FEATURE_INTERNAL_IMPORT')
    expect(findings.filter((item) => item.ruleId === 'ARCH.CROSS_FEATURE_INTERNAL_IMPORT')).toHaveLength(1)
  })

  test('flags domain imports of framework packages and outer layers', async () => {
    const root = await makeRoot()
    await put(root, 'features/missions/domain/mission.ts',
      "import { pgTable } from 'drizzle-orm/pg-core'\nimport { save } from '../infrastructure/store'\n")
    await put(root, 'features/missions/index.ts', "export {}\n")

    const findings = await collect(auditArchitecture, root)
    const ids = findings.map((item) => item.ruleId)
    expect(ids).toContain('ARCH.DOMAIN_FRAMEWORK_IMPORT')
    expect(ids).toContain('ARCH.DOMAIN_OUTWARD_IMPORT')
  })

  test('flags console logging, direct process environment access and absent public entry', async () => {
    const root = await makeRoot()
    await put(root, 'features/missions/application/use.ts',
      "console.info('mission started')\nconst secret = process.env.API_SECRET\n")
    const findings = await collect(auditArchitecture, root)
    const ids = findings.map((item) => item.ruleId)
    expect(ids).toContain('OPS.CONSOLE_LOG')
    expect(ids).toContain('CONFIG.DIRECT_ENV_ACCESS')
    expect(ids).toContain('FEATURE.PUBLIC_ENTRY_MISSING')
  })

  test('does not report domain framework imports when dependency stays at the edge', async () => {
    const root = await makeRoot()
    await put(root, 'features/missions/domain/mission.ts', 'export interface Mission { id: string }\n')
    await put(root, 'features/missions/infrastructure/repository.ts',
      "import { pgTable } from 'drizzle-orm/pg-core'\n")
    await put(root, 'features/missions/index.ts', "export type { Mission } from './domain/mission'\n")

    const findings = await collect(auditArchitecture, root)
    expect(findings.map((item) => item.ruleId)).not.toContain('ARCH.DOMAIN_FRAMEWORK_IMPORT')
    expect(findings.map((item) => item.ruleId)).not.toContain('FEATURE.PUBLIC_ENTRY_MISSING')
  })
})

describe('database rule fixtures', () => {
  test('flags DROP, unbounded UPDATE and unbounded DELETE statements', async () => {
    const root = await makeRoot()
    await put(root, 'drizzle/0001_danger.sql',
      'DROP TABLE legacy_sessions;\nUPDATE users SET disabled = true;\nDELETE FROM accounts;\n')

    const findings = await collect(auditDatabase, root)
    const ids = findings.map((item) => item.ruleId)
    expect(ids).toContain('DB.DESTRUCTIVE_MIGRATION')
    expect(ids).toContain('DB.UNBOUNDED_UPDATE')
    expect(ids).toContain('DB.UNBOUNDED_DELETE')
  })

  test('does not report filtered UPDATE/DELETE as unbounded', async () => {
    const root = await makeRoot()
    await put(root, 'drizzle/0002_safe.sql',
      'UPDATE users SET disabled = true WHERE id = 42;\nDELETE FROM accounts WHERE id = 42;\n')

    const findings = await collect(auditDatabase, root)
    expect(findings.map((item) => item.ruleId)).not.toContain('DB.UNBOUNDED_UPDATE')
    expect(findings.map((item) => item.ruleId)).not.toContain('DB.UNBOUNDED_DELETE')
    expect(findings.map((item) => item.ruleId)).not.toContain('DB.DESTRUCTIVE_MIGRATION')
    expect(findings.map((item) => item.ruleId)).not.toContain('DB.MIGRATIONS_NOT_FOUND')
  })

  test('reports missing conventional migrations as informational, not an error', async () => {
    const root = await makeRoot()
    const findings = await collect(auditDatabase, root)
    const finding = findings.find((item) => item.ruleId === 'DB.MIGRATIONS_NOT_FOUND')
    expect(finding?.severity).toBe('info')
    expect(finding?.confidence).toBe('medium')
  })
})

describe('environment and secret rule fixtures', () => {
  test('reports missing environment template and a likely hard-coded credential', async () => {
    const root = await makeRoot()
    await put(root, 'features/auth/config.ts',
      "export const key = process.env.AUTH_API_KEY\nexport const clientSecret = 'abcdefghijklmnopqrstuvwxyz123456'\n")

    const findings = await collect(auditEnvironment, root)
    const missing = findings.find((item) => item.ruleId === 'ENV.EXAMPLE_MISSING')
    const secret = findings.find((item) => item.ruleId === 'SECURITY.POSSIBLE_HARDCODED_SECRET')
    expect(missing?.severity).toBe('warning')
    expect(secret?.severity).toBe('error')
    expect(secret?.confidence).toBe('low')
  })

  test('reports gaps in .env.example and ignores secret-like example placeholders', async () => {
    const root = await makeRoot()
    await put(root, 'features/auth/config.ts',
      "export const key = process.env.AUTH_API_KEY\nexport const timeout = process.env.AUTH_TIMEOUT\n")
    await put(root, '.env.example', 'AUTH_TIMEOUT=3000\nAUTH_API_KEY=replace-me\nCLIENT_SECRET=not-a-real-secret-placeholder\n')

    const findings = await collect(auditEnvironment, root)
    expect(findings.map((item) => item.ruleId)).not.toContain('ENV.EXAMPLE_MISSING')
    expect(findings.map((item) => item.ruleId)).not.toContain('ENV.EXAMPLE_GAP')
    expect(findings.map((item) => item.ruleId)).not.toContain('SECURITY.POSSIBLE_HARDCODED_SECRET')
  })

  test('reports an individual missing variable in .env.example', async () => {
    const root = await makeRoot()
    await put(root, 'features/auth/config.ts', 'export const key = Bun.env.AUTH_API_KEY\n')
    await put(root, '.env.example', 'AUTH_TIMEOUT=3000\n')

    const findings = await collect(auditEnvironment, root)
    const gap = findings.find((item) => item.ruleId === 'ENV.EXAMPLE_GAP')
    expect(gap?.message).toContain('AUTH_API_KEY')
  })
})
