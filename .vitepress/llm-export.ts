import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { Plugin, SiteConfig } from 'vitepress'
import { TOPIC_ORDER } from './topic-order'
import type { Example } from './types'

const SITE_ORIGIN = (process.env.VITE_SITE_URL || 'https://alireza-malek.github.io').replace(/\/+$/, '')

const LANG_INFO: Record<string, { fence: string; label: string }> = {
  '.ts': { fence: 'ts', label: 'TypeScript' },
  '.py': { fence: 'python', label: 'Python' },
  '.java': { fence: 'java', label: 'Java' },
  '.go': { fence: 'go', label: 'Go' },
  '.cpp': { fence: 'cpp', label: 'C++' },
  '.rs': { fence: 'rust', label: 'Rust' },
  '.rb': { fence: 'ruby', label: 'Ruby' },
  '.cs': { fence: 'csharp', label: 'C#' },
  '.php': { fence: 'php', label: 'PHP' },
}

interface ParsedProblem {
  dir: string
  number: number
  title: string
  slug: string
  difficulty: string
  topics: string[]
  frequency: number
  leetcodeUrl?: string
  examples: Example[]
  approach?: string
  time?: string
  space?: string
  body: string
  solutionDir: string
}

function normalizeBase(base: string): string {
  const withLeading = base.startsWith('/') ? base : `/${base}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

function buildAbsoluteUrl(base: string, relativePath: string): string {
  const cleanBase = normalizeBase(base)
  const cleanRel = relativePath.replace(/^\/+/, '')
  return `${SITE_ORIGIN}${cleanBase}${cleanRel}`
}

function loadParsedProblems(rootDir: string): ParsedProblem[] {
  const problemsDir = path.resolve(rootDir, 'problems')
  if (!fs.existsSync(problemsDir)) return []

  const dirs = fs
    .readdirSync(problemsDir)
    .filter((entry) => fs.statSync(path.join(problemsDir, entry)).isDirectory())
    .filter((entry) => fs.existsSync(path.join(problemsDir, entry, 'index.md')))
    .sort()

  const problems: ParsedProblem[] = []

  for (const dir of dirs) {
    const mdPath = path.join(problemsDir, dir, 'index.md')
    const raw = fs.readFileSync(mdPath, 'utf-8')
    const { data, content } = matter(raw)
    const number = Number(data.number)
    if (!Number.isFinite(number)) continue

    const slug = typeof data.slug === 'string' && data.slug ? data.slug : dir.replace(/^\d+-/, '')
    if (!slug) continue

    const topics = Array.isArray(data.topics) ? data.topics.map(String) : []
    const examples = Array.isArray(data.examples)
      ? data.examples
          .filter((ex): ex is Example => Boolean(ex && typeof ex === 'object'))
          .map((ex) => ({
            input: String(ex.input ?? ''),
            output: String(ex.output ?? ''),
          }))
      : []

    problems.push({
      dir,
      number,
      title: String(data.title ?? slug),
      slug,
      difficulty: String(data.difficulty ?? ''),
      topics,
      frequency: Number(data.frequency ?? 0),
      leetcodeUrl: typeof data.leetcode?.url === 'string' ? data.leetcode.url : undefined,
      examples,
      approach: typeof data.approach === 'string' ? data.approach : undefined,
      time: typeof data.time === 'string' ? data.time : undefined,
      space: typeof data.space === 'string' ? data.space : undefined,
      body: content,
      solutionDir: path.join(problemsDir, dir, 'solutions'),
    })
  }

  return problems.sort((a, b) => a.number - b.number)
}

function splitProblemBody(body: string): { description: string; alternatives: string } {
  const withoutWrapper = body
    .replace(/<\/?ProblemPage\s*>/g, '')
    .trim()

  const altMatch = withoutWrapper.match(/<template\s+#alternatives\s*>([\s\S]*?)<\/template>/i)
  if (!altMatch) {
    return { description: withoutWrapper, alternatives: '' }
  }

  const description = withoutWrapper.replace(altMatch[0], '').trim()
  const alternatives = altMatch[1].trim()
  return { description, alternatives }
}

function escapeTableCell(value: string): string {
  return value.replaceAll('|', '\\|').replace(/\r?\n/g, ' ')
}

export function renderProblemMarkdown(problem: ParsedProblem, base: string): string {
  const lines: string[] = []
  const pageUrl = buildAbsoluteUrl(base, `problems/${problem.slug}/`)

  lines.push(`# #${problem.number} - ${problem.title}`)
  lines.push('')

  const metaParts: string[] = []
  if (problem.difficulty) metaParts.push(`**Difficulty:** ${problem.difficulty}`)
  if (problem.topics.length) metaParts.push(`**Topics:** ${problem.topics.join(', ')}`)
  if (problem.frequency > 0) metaParts.push(`**Frequency:** ${problem.frequency}/5`)
  if (metaParts.length) lines.push(metaParts.join(' | '))

  const links: string[] = [`[Page](${pageUrl})`]
  if (problem.leetcodeUrl) links.push(`[LeetCode](${problem.leetcodeUrl})`)
  lines.push(`**Links:** ${links.join(' · ')}`)
  lines.push('')

  const { description, alternatives } = splitProblemBody(problem.body)
  if (description) {
    lines.push(description)
    lines.push('')
  }

  if (problem.examples.length) {
    lines.push('## Examples')
    lines.push('')
    lines.push('| Input | Output |')
    lines.push('| ----- | ------ |')
    for (const ex of problem.examples) {
      lines.push(`| \`${escapeTableCell(ex.input)}\` | \`${escapeTableCell(ex.output)}\` |`)
    }
    lines.push('')
  }

  if (problem.approach || problem.time || problem.space) {
    lines.push('## Solution Overview')
    lines.push('')
    if (problem.approach) lines.push(`- **Approach:** ${problem.approach}`)
    if (problem.time) lines.push(`- **Time:** ${problem.time}`)
    if (problem.space) lines.push(`- **Space:** ${problem.space}`)
    lines.push('')
  }

  if (alternatives) {
    lines.push(alternatives)
    lines.push('')
  }

  if (fs.existsSync(problem.solutionDir)) {
    const files = fs.readdirSync(problem.solutionDir).sort()
    const blocks: string[] = []

    for (const file of files) {
      const ext = path.extname(file)
      const info = LANG_INFO[ext]
      if (!info) continue
      const code = fs.readFileSync(path.join(problem.solutionDir, file), 'utf-8').trimEnd()
      blocks.push(`### ${info.label}\n\n\`\`\`${info.fence}\n${code}\n\`\`\``)
    }

    if (blocks.length) {
      lines.push('## Solutions')
      lines.push('')
      lines.push(blocks.join('\n\n'))
      lines.push('')
    }
  }

  return `${lines.join('\n').trim()}\n`
}

export function renderLlmsTxt(problems: ParsedProblem[], base: string): string {
  const lines: string[] = []

  lines.push('# Pragmatic LeetCode Cheat-Sheet')
  lines.push('')
  lines.push(
    '> A curated collection of high-yield LeetCode problems grouped by interview pattern, with clear explanations, complexity breakdowns, alternative approach comparisons, and multi-language solutions.',
  )
  lines.push('')
  lines.push(
    'Every problem page has a companion Markdown file at `/problems/<slug>.md` containing the problem statement, examples, approach summary, trade-offs, and all available language solutions.',
  )
  lines.push('')

  lines.push('## Pages')
  lines.push('')
  lines.push(`- [Home](${buildAbsoluteUrl(base, '')}): Filterable problem index by pattern, difficulty, and frequency`)
  lines.push(`- [About](${buildAbsoluteUrl(base, 'about')}): Overview of the cheat-sheet structure and philosophy`)
  lines.push('')

  const grouped: Record<string, ParsedProblem[]> = {}
  for (const problem of problems) {
    const primaryTopic = problem.topics[0] || 'Other'
    if (!grouped[primaryTopic]) grouped[primaryTopic] = []
    grouped[primaryTopic].push(problem)
  }

  for (const topic of Object.keys(grouped)) {
    grouped[topic].sort((a, b) => a.number - b.number)
  }

  const orderedTopics = [
    ...TOPIC_ORDER.filter((topic) => grouped[topic]?.length),
    ...Object.keys(grouped)
      .filter((topic) => !TOPIC_ORDER.includes(topic))
      .sort(),
  ]

  for (const topic of orderedTopics) {
    lines.push(`## ${topic}`)
    lines.push('')
    for (const problem of grouped[topic]) {
      const mdUrl = buildAbsoluteUrl(base, `problems/${problem.slug}.md`)
      const summary = problem.approach
        ? problem.approach.split(/\s+[–—-]\s+|[–—]/)[0].trim().replace(/\.$/, '')
        : ''
      const meta = [problem.difficulty, summary].filter(Boolean).join(' · ')
      lines.push(`- [#${problem.number} ${problem.title}](${mdUrl})${meta ? `: ${meta}` : ''}`)
    }
    lines.push('')
  }

  return `${lines.join('\n').trim()}\n`
}

export function writeLlmArtifacts(siteConfig: SiteConfig): void {
  const rootDir = siteConfig.root
  const outDir = siteConfig.outDir
  const base = siteConfig.site.base || '/'
  const problems = loadParsedProblems(rootDir)

  fs.writeFileSync(path.join(outDir, 'llms.txt'), renderLlmsTxt(problems, base), 'utf-8')

  const problemsOutDir = path.join(outDir, 'problems')
  fs.mkdirSync(problemsOutDir, { recursive: true })

  for (const problem of problems) {
    const md = renderProblemMarkdown(problem, base)
    fs.writeFileSync(path.join(problemsOutDir, `${problem.slug}.md`), md, 'utf-8')
  }
}

export function llmDevPlugin(base: string): Plugin {
  const rootDir = path.resolve(__dirname, '..')
  const normalizedBase = normalizeBase(base)

  return {
    name: 'llm-export-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url?.split('?')[0]
        if (!rawUrl || !rawUrl.startsWith(normalizedBase)) return next()

        const relPath = rawUrl.slice(normalizedBase.length)

        if (relPath === 'llms.txt') {
          const problems = loadParsedProblems(rootDir)
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(renderLlmsTxt(problems, normalizedBase))
          return
        }

        const mdMatch = relPath.match(/^problems\/([^/]+)\.md$/)
        if (mdMatch) {
          const slug = decodeURIComponent(mdMatch[1])
          const problems = loadParsedProblems(rootDir)
          const problem = problems.find((p) => p.slug === slug)
          if (!problem) return next()

          res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
          res.end(renderProblemMarkdown(problem, normalizedBase))
          return
        }

        return next()
      })
    },
  }
}
