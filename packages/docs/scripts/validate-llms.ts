import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const docsDir = path.resolve(scriptDir, '..', 'docs')
const publicDir = path.join(docsDir, 'public')
const mirrorsDir = path.join(publicDir, 'llms', 'pages')
const failures: string[] = []

async function markdownSources(dir: string): Promise<string[]> {
  const files: string[] = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'public' || entry.name.startsWith('_')) continue
    const absolute = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...await markdownSources(absolute))
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(absolute)
  }
  return files.sort((a, b) => a.localeCompare(b))
}

async function exists(file: string): Promise<boolean> {
  try { await stat(file); return true } catch { return false }
}

const sources = await markdownSources(docsDir)
const expected = new Set(sources.map((file) => path.relative(docsDir, file).replaceAll(path.sep, '/').replace(/\.md$/, '')))
const indexPath = path.join(publicDir, 'llms.txt')
const fullPath = path.join(publicDir, 'llms-full.txt')
for (const required of [indexPath, fullPath]) {
  if (!(await exists(required))) failures.push(`Missing generated output: ${path.relative(docsDir, required)}`)
}

let index = ''
let full = ''
if (await exists(indexPath)) index = await readFile(indexPath, 'utf8')
if (await exists(fullPath)) full = await readFile(fullPath, 'utf8')

for (const slug of expected) {
  const mirror = path.join(mirrorsDir, `${slug}.md`)
  if (!(await exists(mirror))) failures.push(`Missing Markdown mirror: llms/pages/${slug}.md`)
  else {
    const content = await readFile(mirror, 'utf8')
    if (!content.startsWith(`<!-- Generated from ${slug}.md; edit the source document instead. -->`)) {
      failures.push(`Mirror provenance header mismatch: llms/pages/${slug}.md`)
    }
    const source = sources.find((file) => path.relative(docsDir, file).replaceAll(path.sep, '/').replace(/\.md$/, '') === slug)
    if (source) {
      const expectedBody = (await readFile(source, 'utf8')).replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/, '').trim()
      if (!content.includes(expectedBody)) failures.push(`Mirror content is stale: llms/pages/${slug}.md`)
    }
  }

  if (!index.includes(`/llms/pages/${slug}.md`)) failures.push(`Index does not link mirror: ${slug}`)
  if (!full.includes(`<!-- source: ${slug}.md -->`)) failures.push(`Full context is missing source section: ${slug}`)
}

const mirrorFiles: string[] = []
async function collectMirrors(dir: string): Promise<void> {
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const absolute = path.join(dir, entry.name)
    if (entry.isDirectory()) await collectMirrors(absolute)
    else if (entry.isFile() && entry.name.endsWith('.md')) mirrorFiles.push(absolute)
  }
}
await collectMirrors(mirrorsDir)
for (const file of mirrorFiles) {
  const slug = path.relative(mirrorsDir, file).replaceAll(path.sep, '/').replace(/\.md$/, '')
  if (!expected.has(slug)) failures.push(`Orphaned generated mirror: ${slug}`)
}

for (const required of [
  'standard/requirements',
  'guide/adoption',
  'guide/migration',
  'guide/development-workflow',
  'guide/reference-feature',
  'guide/compatibility',
  'guide/agents',
  'standard/change-policy',
  'guide/cli-governance',
  'guide/cli-rule-reference',
  'guide/adr',
  'guide/project-record',
]) {
  if (!expected.has(required)) failures.push(`Required documentation source missing: ${required}.md`)
}

if (failures.length) {
  console.error(`LLM context validation failed (${failures.length})`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(`LLM context validated: ${sources.length} source pages, ${mirrorFiles.length} generated mirrors, complete index and full context.`)
