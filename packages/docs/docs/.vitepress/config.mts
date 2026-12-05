import { defineConfig } from 'vitepress'

const description =
  'A production engineering standard for Bun and TypeScript applications: normative requirements, architecture, adoption, migration, security, reliability and governed AI engineering.'
const basePath = process.env.DOCS_BASE
  ? `/${process.env.DOCS_BASE.replace(/^\/+|\/+$/g, '')}/`
  : '/'
const siteUrl = (process.env.DOCS_SITE_URL ?? 'https://0xws.github.io').replace(/\/$/, '')

export default defineConfig({
  title: 'Elysia9X',
  description,
  lang: 'en-US',
  base: basePath,
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: `${siteUrl}${basePath}`,
  },
  head: [
    ['meta', { name: 'theme-color', content: '#111827' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'Elysia9X — Engineering Standard' }],
    ['meta', { property: 'og:description', content: description }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${basePath}favicon.svg` }],
  ],
  themeConfig: {
    siteTitle: 'Elysia9X',
    nav: [
      { text: 'Start here', link: '/guide/introduction' },
      { text: 'Standard', link: '/standard/requirements' },
      { text: 'Adoption', link: '/guide/adoption' },
      { text: 'Architecture', link: '/guide/architecture' },
      { text: 'CLI', link: '/guide/cli' },
      { text: 'GitHub', link: 'https://github.com/0xws/e9x' },
    ],
    sidebar: [
      {
        text: 'Understand E9X',
        items: [
          { text: 'What is Elysia9X?', link: '/guide/introduction' },
          { text: 'Principles', link: '/guide/principles' },
          { text: 'Normative requirements', link: '/standard/requirements' },
          { text: 'Standard change policy', link: '/standard/change-policy' },
        ],
      },
      {
        text: 'Adopt and evolve',
        items: [
          { text: 'New project adoption', link: '/guide/adoption' },
          { text: 'Existing project migration', link: '/guide/migration' },
          { text: 'Ongoing development', link: '/guide/development-workflow' },
          { text: 'Reference feature', link: '/guide/reference-feature' },
          { text: 'Compatibility and versioning', link: '/guide/compatibility' },
          { text: 'Project adoption record', link: '/guide/project-record' },
        ],
      },
      {
        text: 'Architecture and delivery',
        items: [
          { text: 'System architecture', link: '/guide/architecture' },
          { text: 'Feature modules', link: '/guide/features' },
          { text: 'Authorization', link: '/guide/authorization' },
          { text: 'Data and migrations', link: '/guide/data' },
          { text: 'Deployment', link: '/guide/deployment' },
          { text: 'Testing and operations', link: '/guide/quality-operations' },
          { text: 'Architecture decisions (ADR)', link: '/guide/adr' },
        ],
      },
      {
        text: 'Governance and tooling',
        items: [
          { text: 'CLI overview', link: '/guide/cli' },
          { text: 'CLI rule governance', link: '/guide/cli-governance' },
          { text: 'Implemented rule reference', link: '/guide/cli-rule-reference' },
          { text: 'AI-agent contract', link: '/guide/agents' },
          { text: 'Plugin development', link: '/guide/plugin-development' },
          { text: 'Context7 and LLM context', link: '/guide/context7' },
        ],
      },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/0xws/e9x' },
    ],
    editLink: {
      pattern: 'https://github.com/0xws/e9x/edit/main/packages/docs/docs/:path',
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'An independent architecture standard for production TypeScript applications.',
      copyright: 'Copyright © 2026 Elysia9X contributors',
    },
    search: { provider: 'local' },
  },
})
