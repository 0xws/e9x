import { describe, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const docsRoot = path.resolve(scriptDir, '../docs')

describe('documentation source integrity', () => {
  test('navigation targets have corresponding source pages', async () => {
    const config = await readFile(path.join(docsRoot, '.vitepress/config.mts'), 'utf8')
    const links = [...config.matchAll(/link: '([^']+)'/g)]
      .map((match) => match[1])
      .filter((link): link is string => Boolean(link?.startsWith('/')))
    for (const link of links) {
      const file = path.join(docsRoot, `${link.replace(/^\//, '')}.md`)
      await expect(readFile(file, 'utf8')).resolves.toBeTruthy()
    }
  })

  test('normative catalogue contains stable IDs across all nine axes', async () => {
    const standard = await readFile(path.join(docsRoot, 'standard/requirements.md'), 'utf8')
    for (const prefix of ['STR', 'DOM', 'CON', 'SEC', 'DAT', 'QLT', 'OPS', 'REL', 'INT']) {
      expect(standard).toContain(`E9X-${prefix}-001`)
    }
    const ids = [...standard.matchAll(/E9X-[A-Z]+-\d{3}/g)].map((match) => match[0])
    expect(new Set(ids).size).toBe(ids.length)
  })

  test('new-project, migration and continuing-development workflows remain distinct', async () => {
    const adoption = await readFile(path.join(docsRoot, 'guide/adoption.md'), 'utf8')
    const migration = await readFile(path.join(docsRoot, 'guide/migration.md'), 'utf8')
    const development = await readFile(path.join(docsRoot, 'guide/development-workflow.md'), 'utf8')
    expect(adoption).toContain('New-project adoption')
    expect(migration).toContain('Incremental migration')
    expect(migration).toContain('MUST NOT require a big-bang rewrite')
    expect(development).toContain('Continuing development')
  })
})
