import { afterEach, describe, expect, test } from 'bun:test'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { auditPermissions } from './permissions.ts'
import type { PermissionEntry, Finding } from './types.ts'

const roots: string[] = []

interface FixtureOptions {
  entries?: unknown[]
  policyText?: string
  manifestText?: string
  omitManifest?: boolean
  omitPolicies?: boolean
  createAuthorizationTest?: boolean
  routeSource?: string
}

async function makeFixture(options: FixtureOptions = {}): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), 'e9x-authz-fixture-'))
  roots.push(root)
  const routeFile = path.join(root, 'features/missions/transport/routes.ts')
  await mkdir(path.dirname(routeFile), { recursive: true })
  await writeFile(routeFile, options.routeSource ??
    "const routes = new Elysia().get('/missions', authorize('mission.read'), handler)\n")

  const metadataDir = path.join(root, '.elysia9x')
  await mkdir(metadataDir, { recursive: true })
  if (!options.omitManifest) {
    await writeFile(path.join(metadataDir, 'permissions.json'), options.manifestText ??
      JSON.stringify({ version: 1, routes: options.entries ?? [validProtected()] }))
  }
  if (!options.omitPolicies) {
    await writeFile(path.join(metadataDir, 'policies.json'), options.policyText ??
      JSON.stringify({ version: 1, policies: ['mission.read'] }))
  }
  await writeFile(path.join(metadataDir, 'config.json'), JSON.stringify({ reviewMaxAgeDays: 180 }))

  if (options.createAuthorizationTest !== false) {
    const testFile = path.join(root, 'tests/mission-auth.test.ts')
    await mkdir(path.dirname(testFile), { recursive: true })
    await writeFile(testFile, "test('owner can complete mission and non-owner is denied', () => {})\n")
  }
  return root
}

function validProtected(overrides: Partial<PermissionEntry> = {}): PermissionEntry {
  return {
    feature: 'missions',
    method: 'GET',
    path: '/missions',
    access: 'protected',
    policy: 'mission.read',
    resourceScope: 'mission owner',
    authorizationTest: 'tests/mission-auth.test.ts',
    reviewer: 'security-reviewer',
    reviewedAt: '2099-01-01T00:00:00.000Z',
    expiresAt: '2099-12-31T23:59:59.000Z',
    ...overrides,
  }
}

function validProtectedWithout(...keys: Array<keyof PermissionEntry>): PermissionEntry {
  const entry = validProtected()
  for (const key of keys) delete entry[key]
  return entry
}

function validPublicWithout(...keys: Array<keyof PermissionEntry>): PermissionEntry {
  const entry = validPublic()
  for (const key of keys) delete entry[key]
  return entry
}

function validPublic(overrides: Partial<PermissionEntry> = {}): PermissionEntry {
  return {
    feature: 'missions',
    method: 'GET',
    path: '/missions',
    access: 'public',
    reason: 'Public health and status endpoint with no account data',
    reviewer: 'security-reviewer',
    reviewedAt: '2099-01-01T00:00:00.000Z',
    expiresAt: '2099-12-31T23:59:59.000Z',
    ...overrides,
  }
}

async function audit(root: string) {
  const findings: Finding[] = []
  const endpoints = await auditPermissions(root, findings)
  return { findings, endpoints, ids: findings.map((item) => item.ruleId) }
}

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })))
})

describe('permission manifest validation', () => {
  test('fails closed when the permission manifest is missing', async () => {
    const result = await audit(await makeFixture({ omitManifest: true }))
    expect(result.ids).toContain('AUTHZ.MANIFEST_MISSING')
    expect(result.endpoints[0]?.access).toBe('unreviewed')
    expect(result.endpoints[0]?.reviewStatus).toBe('unreviewed')
  })

  test('rejects malformed JSON and returns unreviewed endpoints', async () => {
    const result = await audit(await makeFixture({ manifestText: '{ not-json' }))
    expect(result.ids).toContain('AUTHZ.MANIFEST_INVALID')
    expect(result.endpoints[0]?.access).toBe('unreviewed')
  })

  test('rejects a manifest without a routes array', async () => {
    const result = await audit(await makeFixture({ manifestText: JSON.stringify({ version: 1 }) }))
    expect(result.ids).toContain('AUTHZ.MANIFEST_SCHEMA_INVALID')
  })

  test('rejects malformed route entries instead of treating them as declared', async () => {
    const result = await audit(await makeFixture({ entries: [{ feature: 'missions' }] }))
    expect(result.ids).toContain('AUTHZ.ROUTE_ENTRY_INVALID')
    expect(result.ids).toContain('AUTHZ.MISSING_DECLARATION')
  })

  test('rejects malformed policy JSON and malformed policy registry shape', async () => {
    const jsonResult = await audit(await makeFixture({ policyText: '{ not-json' }))
    expect(jsonResult.ids).toContain('AUTHZ.POLICY_REGISTRY_INVALID')
    expect(jsonResult.ids).toContain('AUTHZ.POLICY_REGISTRY_SCHEMA_INVALID')

    const shapeResult = await audit(await makeFixture({ policyText: JSON.stringify({ version: 1 }) }))
    expect(shapeResult.ids).toContain('AUTHZ.POLICY_REGISTRY_SCHEMA_INVALID')
  })

  test('reports an absent policy registry', async () => {
    const result = await audit(await makeFixture({ omitPolicies: true }))
    expect(result.ids).toContain('AUTHZ.POLICY_REGISTRY_MISSING')
  })
})

describe('route declaration and policy checks', () => {
  test('reports duplicate normalized route declarations', async () => {
    const entry = validProtected()
    const result = await audit(await makeFixture({ entries: [entry, { ...entry, path: '/missions/:id' }] }))
    expect(result.ids).toContain('AUTHZ.DUPLICATE_DECLARATION')
  })

  test('reports a discovered endpoint without an access declaration', async () => {
    const result = await audit(await makeFixture({ entries: [] }))
    expect(result.ids).toContain('AUTHZ.MISSING_DECLARATION')
    expect(result.endpoints[0]?.access).toBe('unreviewed')
  })

  test('rejects unsupported access states', async () => {
    const result = await audit(await makeFixture({ entries: [validProtected({ access: 'unreviewed' })] }))
    expect(result.ids).toContain('AUTHZ.INVALID_ACCESS_STATE')
  })

  test('requires a registered policy for protected routes', async () => {
    const noPolicy = await audit(await makeFixture({ entries: [validProtectedWithout('policy')] }))
    expect(noPolicy.ids).toContain('AUTHZ.POLICY_MISSING')

    const unknownPolicy = await audit(await makeFixture({ entries: [validProtected({ policy: 'mission.admin' })] }))
    expect(unknownPolicy.ids).toContain('AUTHZ.POLICY_UNKNOWN')
  })

  test('requires resource scope and an authorization-test reference', async () => {
    const result = await audit(await makeFixture({
      entries: [validProtectedWithout('resourceScope', 'authorizationTest')],
    }))
    expect(result.ids).toContain('AUTHZ.RESOURCE_SCOPE_UNDECLARED')
    expect(result.ids).toContain('AUTHZ.TEST_REFERENCE_MISSING')
  })

  test('requires the referenced authorization test to exist', async () => {
    const result = await audit(await makeFixture({
      entries: [validProtected({ authorizationTest: 'tests/missing-auth.test.ts' })],
    }))
    expect(result.ids).toContain('AUTHZ.TEST_REFERENCE_BROKEN')
  })

  test('reports an orphan permission declaration', async () => {
    const result = await audit(await makeFixture({ entries: [validProtected({ path: '/not-discovered' })] }))
    expect(result.ids).toContain('AUTHZ.ORPHAN_DECLARATION')
  })
})

describe('protected permission review lifecycle', () => {
  test('requires reviewer and review timestamps', async () => {
    const result = await audit(await makeFixture({
      entries: [validProtectedWithout('reviewer', 'reviewedAt', 'expiresAt')],
    }))
    expect(result.ids).toContain('AUTHZ.REVIEW_INCOMPLETE')
  })

  test('rejects invalid protected review dates', async () => {
    const result = await audit(await makeFixture({
      entries: [validProtected({ reviewedAt: 'not-a-date', expiresAt: 'also-not-a-date' })],
    }))
    expect(result.ids).toContain('AUTHZ.REVIEW_DATE_INVALID')
  })

  test('reports an expired and stale protected review', async () => {
    const result = await audit(await makeFixture({
      entries: [validProtected({ reviewedAt: '2020-01-01', expiresAt: '2020-06-01' })],
    }))
    expect(result.ids).toContain('AUTHZ.REVIEW_EXPIRED')
    expect(result.ids).toContain('AUTHZ.REVIEW_STALE')
  })

  test('does not trust an unrecognized authorization marker', async () => {
    const result = await audit(await makeFixture({
      routeSource: "const routes = new Elysia().get('/missions', handler)\n",
    }))
    expect(result.ids).toContain('AUTHZ.ENFORCEMENT_UNVERIFIED')
  })
})

describe('public permission review lifecycle', () => {
  test('requires a reason, reviewer, review date and expiry', async () => {
    const result = await audit(await makeFixture({
      entries: [validPublicWithout('reason', 'reviewer', 'reviewedAt', 'expiresAt')],
    }))
    expect(result.ids).toContain('AUTHZ.PUBLIC_REVIEW_INCOMPLETE')
  })

  test('rejects malformed public review dates', async () => {
    const result = await audit(await makeFixture({
      entries: [validPublic({ reviewedAt: 'invalid', expiresAt: 'invalid' })],
    }))
    expect(result.ids).toContain('AUTHZ.PUBLIC_REVIEW_DATE_INVALID')
  })

  test('reports expired and stale public reviews', async () => {
    const result = await audit(await makeFixture({
      entries: [validPublic({ reviewedAt: '2020-01-01', expiresAt: '2020-06-01' })],
    }))
    expect(result.ids).toContain('AUTHZ.PUBLIC_REVIEW_EXPIRED')
    expect(result.ids).toContain('AUTHZ.PUBLIC_REVIEW_STALE')
  })

  test('accepts a reviewed protected endpoint with a registered policy and referenced test', async () => {
    const result = await audit(await makeFixture())
    expect(result.ids).not.toContain('AUTHZ.MISSING_DECLARATION')
    expect(result.ids).not.toContain('AUTHZ.POLICY_UNKNOWN')
    expect(result.endpoints[0]?.access).toBe('protected')
    expect(result.endpoints[0]?.reviewStatus).toBe('current')
  })
})
