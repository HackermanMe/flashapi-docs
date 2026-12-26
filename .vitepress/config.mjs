import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vitepress'

const REPOS = 'https://github.com/HackermanMe'
const titleOf = (path) => readFileSync(path, 'utf8').match(/^# (.+)$/m)?.[1].replace(/`/g, '') ?? path

/** The pages in the order given, then under "More" those that a repository added since. */
function sidebar(id, groups) {
  const listed = new Set(groups.flatMap(([, pages]) => pages)), item = (name) => ({ text: name === 'index' ? 'Overview' : titleOf(`site/${id}/${name}.md`), link: `/${id}/${name === 'index' ? '' : name}` })
  const here = (name) => existsSync(`site/${id}/${name}.md`)
  const more = readdirSync(`site/${id}`).map((file) => file.replace('.md', '')).filter((name) => !listed.has(name))
  return [...groups, ...(more.length ? [['More', more]] : [])].map(([text, pages]) => ({ text, items: pages.filter(here).map(item) }))
}

export default defineConfig({
  srcDir: 'site',
  base: '/flashapi-docs/',
  lang: 'en',
  title: 'FlashAPI',
  description: 'A REST API, admin screens and tools for AI agents, from the models you already have. For Spring Boot, Python, React and Vue.',
  cleanUrls: true,
  sitemap: { hostname: 'https://hackermanme.github.io/flashapi-docs/' },
  // The guides show addresses such as http://localhost:8080: they are examples
  ignoreDeadLinks: 'localhostLinks',
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/flashapi-docs/icon.png' }],
    ['meta', { property: 'og:image', content: 'https://hackermanme.github.io/flashapi-docs/share.jpg' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ],
  transformPageData(page) {
    const id = page.relativePath.split('/')[0]
    if (['spring', 'python', 'client'].includes(id)) page.frontmatter.pageClass = `is-${id}`
  },
  // The guides are plain Markdown: List<String> in a table is text, not a tag
  // Titles get the anchors that GitHub gives them, so that a link works in both places
  markdown: { html: false, anchor: { slugify: (title) => title.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-') } },
  themeConfig: {
    logo: '/icon.png',
    nav: [
      { text: 'Get started', link: '/start' },
      { text: 'Features', link: '/features' },
      { text: 'HTTP API', link: '/http' },
      { text: 'Spring Boot', link: '/spring/', activeMatch: '^/spring/' },
      { text: 'Python', link: '/python/', activeMatch: '^/python/' },
      { text: 'React and Vue', link: '/client/', activeMatch: '^/client/' },
      { text: "What's new", link: '/changelog' },
    ],
    sidebar: {
      '/spring/': sidebar('spring', [
        ['Start', ['index', 'getting-started', 'annotations', 'configuration']],
        ['Reading and writing', ['search', 'relation-filters', 'relations', 'field-selection', 'stats', 'bulk', 'import', 'export', 'pdf-templates', 'soft-delete']],
        ['Who may do what', ['security', 'multi-tenancy', 'current-user-field', 'audit', 'audit-strategies']],
        ['Your own code', ['progressive-disclosure', 'custom-service', 'lifecycle-hooks', 'counters', 'feature-guard']],
        ['Telling the others', ['mcp', 'websocket', 'webhooks', 'openapi', 'dashboard']],
        ['In production', ['error-handling', 'rate-limiting', 'cache', 'idempotency', 'scaling', 'observability', 'native-image', 'oracle-compatibility', 'best-practices', 'cookbook']],
        ['Versions', ['changelog', 'migration', 'vs-spring-data-rest']],
      ]),
      '/python/': sidebar('python', [
        ['Start', ['index', 'integration', 'framework-notes', 'examples']],
        ['Guides', ['features', 'relations', 'import', 'mcp', 'customization', 'errors']],
        ['Security and your own code', ['authentication', 'custom-logic']],
        ['Versions', ['changelog']],
      ]),
      '/client/': sidebar('client', [['Start', ['index', 'guide']], ['Versions', ['changelog']]]),
    },
    outline: { level: [2, 3] },
    search: {
      provider: 'local',
      options: {
        // Three packages have a page called "Security": the results say which one
        _render(src, env, md) {
          const name = { spring: 'Spring Boot', python: 'Python', client: 'React and Vue' }[env.relativePath.split('/')[0]]
          return md.render(name ? src.replace(/^# (.+)$/m, (h, title) => (title === name ? h : `# ${name}: ${title}`)) : src, env)
        },
      },
    },
    editLink: {
      pattern: ({ filePath, frontmatter }) => frontmatter.source ?? `https://github.com/HackermanMe/flashapi-docs/edit/main/pages/${filePath}`,
      text: 'Correct this page',
    },
    socialLinks: [{ icon: 'github', link: REPOS }],
    footer: { message: `Apache 2.0. <a href="${REPOS}/spring-flashapi">spring-flashapi</a>, <a href="${REPOS}/flashapi">flashapi</a>, <a href="${REPOS}/flashapi-client">flashapi-client</a>` },
  },
})
