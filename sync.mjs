// Builds site/ from pages/ (written here) and from the README, docs/ and CHANGELOG of the three repositories (written there).
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, posix } from 'node:path'

const OWNER = 'https://github.com/HackermanMe'
const SECTIONS = {
  spring: { repo: 'spring-flashapi', name: 'Spring Boot', cases: 'src/test/resources/contract/cases.json' },
  python: { repo: 'flashapi', name: 'Python' },
  client: { repo: 'flashapi-client', name: 'React and Vue' },
}
// Specifications for those who write a server: the site has its own page for the HTTP API
const LEFT_OUT = { 'ecosystem-spec.md': '/http', 'idempotency-spec.md': '/spring/idempotency' }

const read = (path) => readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')

/** Applies f to what is not inside a code block. */
const outsideCode = (text, f) => text.split(/(^(?:```|~~~)[\s\S]*?^(?:```|~~~)[ \t]*$)/m).map((part, i) => (i % 2 ? part : f(part))).join('')

function link(id, from, target) {
  const { repo } = SECTIONS[id]
  const own = target.match(new RegExp(`^${OWNER}/([\\w-]+)/blob/\\w+/(.+)$`))
  if (own) {
    const other = Object.keys(SECTIONS).find((key) => SECTIONS[key].repo === own[1])
    return other ? link(other, '', own[2]) : target
  }
  if (/^(\w+:|#|\/)/.test(target)) return target
  const [path, hash] = target.split('#')
  const full = posix.join(from, path), name = basename(full), anchor = hash ? `#${hash}` : ''
  if (full === 'README.md') return `/${id}/${anchor}`
  if (full === 'CHANGELOG.md') return `/${id}/changelog`
  if (LEFT_OUT[name]) return LEFT_OUT[name]
  if (/^docs\/[\w.-]+\.md$/.test(full) && existsSync(`.sources/${repo}/${full}`)) return `/${id}/${name.replace('.md', '')}${anchor}`
  return `${OWNER}/${repo}/blob/main/${full}${anchor}`
}

function page(id, from, text) {
  return outsideCode(text.replace(/^#? *(<!-- )?x-release-please\S*( -->)?\n| *<!-- x-release-please\S* -->/gm, ''), (part) => part
    .replace(/^<p align="center">[\s\S]*?<\/p>\n+/gm, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^---\n(?=\s*(## |$))/gm, '') // the site draws its own line above a section
    .replace(/\]\(([^)\s]+)\)/g, (_, target) => `](${link(id, from, target)})`))
}

/** The README is the overview: without what the site shows elsewhere. */
function overview(id, text) {
  let body = page(id, '', text).trimStart().replace(/^# .*\n/, '')
  for (const title of ['Documentation', 'License']) body = body.replace(new RegExp(`^## ${title}\\n[\\s\\S]*?(?=^## |(?![\\s\\S]))`, 'm'), '')
  return `# ${SECTIONS[id].name}\n\n${body}`
}

/** One entry per version: { version, date, url, groups: { Features: [...] } } */
function releases(id, text) {
  return text.split(/^## /m).slice(1).flatMap((block) => {
    const head = block.match(/^\[?(\d+\.\d+\.\d+)\]?(?:\((\S+)\))? \((\d{4}-\d\d-\d\d)\)/)
    if (!head) return []
    const groups = {}
    for (const part of block.split(/^### /m).slice(1)) {
      const [title, ...lines] = part.split('\n'), seen = new Set()
      const items = lines.filter((line) => /^[*-] /.test(line)).map((line) => line.slice(2)
        .replace(/,? ?(closes )?\(?\[[^\]]+\]\(https:\/\/github\.com\/[^)]+\)\)?/g, '').trim()).filter((item) => item && !seen.has(item) && seen.add(item))
      if (items.length) groups[title.replace(/^\W+/, '').toLowerCase()] = items
    }
    return [{ id, version: head[1], url: `${OWNER}/${SECTIONS[id].repo}/releases/tag/v${head[1]}`, date: head[3], groups }]
  })
}

const LABEL = { 'breaking changes': 'What you may have to change', features: 'New', 'performance improvements': 'Faster', 'bug fixes': 'Fixed', documentation: 'Documentation' }
const notes = ({ groups }, title = '###') => Object.keys({ ...LABEL, ...groups }).filter((key) => groups[key])
  .map((key) => `${title} ${LABEL[key] ?? key}\n\n${groups[key].map((item) => `- ${item}`).join('\n')}\n`).join('\n')

function contract(cases) {
  const cell = (value) => (value === null ? '' : String(value).replaceAll('|', '\\|'))
  const query = (q) => (Object.keys(q).length ? `\`?${Object.entries(q).map(([k, v]) => `${k}=${v}`).join('&')}\`` : '(no parameter)')
  const fields = Object.keys(cases.records[0])
  return {
    records: `| ${fields.join(' | ')} |\n|${fields.map(() => '---|').join('')}\n${cases.records.map((r) => `| ${fields.map((f) => cell(r[f])).join(' | ')} |`).join('\n')}`,
    lists: `| Request | Answers |\n|---|---|\n${cases.lists.map((c) => `| ${cell(query(c.query))} | ${c.names.join(', ') || 'an empty page'} |`).join('\n')}`,
    refused: `| Request | Status | Code |\n|---|---|---|\n${cases.refused.map((c) => `| ${c.id ? `\`/${c.id}\`` : cell(query(c.query))} | ${c.status} | \`${c.code}\` |`).join('\n')}`,
  }
}

rmSync('site', { recursive: true, force: true })
mkdirSync('.sources', { recursive: true })
cpSync('pages', 'site', { recursive: true })

const all = []
for (const [id, { repo }] of Object.entries(SECTIONS)) {
  const root = `.sources/${repo}`
  if (existsSync(root)) execFileSync('git', ['-C', root, 'fetch', '-q', '--depth', '1', 'origin', 'main']), execFileSync('git', ['-C', root, 'reset', '-q', '--hard', 'FETCH_HEAD'])
  else execFileSync('git', ['clone', '-q', '--depth', '1', '--branch', 'main', `${OWNER}/${repo}`, root])
  if (existsSync(`overrides/${repo}`)) cpSync(`overrides/${repo}`, root, { recursive: true }) // corrections not merged yet
  mkdirSync(`site/${id}`, { recursive: true })
  const write = (name, source, text) => writeFileSync(`site/${id}/${name}.md`, `---\nsource: ${OWNER}/${repo}/edit/main/${source}\n${name === 'changelog' ? 'outline: 2\n' : ''}---\n\n${text}`)
  write('index', 'README.md', overview(id, read(`${root}/README.md`)))
  for (const file of readdirSync(`${root}/docs`).filter((name) => name.endsWith('.md') && !LEFT_OUT[name])) write(basename(file, '.md'), `docs/${file}`, page(id, 'docs', read(`${root}/docs/${file}`)))
  const mine = releases(id, read(`${root}/CHANGELOG.md`))
  if (!mine.length) throw new Error(`${repo}: no version found in CHANGELOG.md`)
  write('changelog', 'CHANGELOG.md', `# Changelog\n\n${mine.map((r) => `## ${r.version}, ${r.date}\n\n${notes(r)}\n[Release on GitHub](${r.url})\n`).join('\n')}`)
  all.push(...mine)
}

all.sort((a, b) => b.date.localeCompare(a.date))
const latest = Object.fromEntries(Object.keys(SECTIONS).map((id) => [id, all.find((r) => r.id === id)]))
writeFileSync('site/versions.json', JSON.stringify(Object.fromEntries(Object.entries(latest).map(([id, r]) => [id, r.version]))))

const cases = contract(JSON.parse(read(`.sources/${SECTIONS.spring.repo}/${SECTIONS.spring.cases}`)))
const values = { ...Object.fromEntries(Object.keys(SECTIONS).map((id) => [id, latest[id].version])), records: cases.records, lists: cases.lists, refused: cases.refused,
  news: all.slice(0, 12).map((r) => `## ${SECTIONS[r.id].name} ${r.version}, ${r.date}\n\n${notes(r)}`).join('\n') }
for (const file of readdirSync('site').filter((name) => name.endsWith('.md'))) {
  writeFileSync(`site/${file}`, read(`site/${file}`).replace(/%(\w+)%/g, (whole, key) => values[key] ?? whole))
}
console.log(Object.entries(latest).map(([id, r]) => `${id} ${r.version}`).join(', '), `| ${all.length} versions`)
