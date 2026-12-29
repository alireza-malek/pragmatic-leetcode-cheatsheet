import { defineConfig } from 'vitepress'
import matter from 'gray-matter'
import { generateSidebar } from './sidebar-gen'
import { solutionLoaderPlugin } from './solution-loader-plugin'
import { generateProblemRewrites } from './problem-rewrites'
import { llmDevPlugin, writeLlmArtifacts } from './llm-export'

const base = process.env.VITE_BASE_PATH || '/'

function buildSearchableProblemMarkdown(
  frontmatter: Record<string, unknown>,
  rawContent: string,
): string {
  const parts: string[] = []
  const number = frontmatter.number
  const title = typeof frontmatter.title === 'string' ? frontmatter.title : ''
  const difficulty = typeof frontmatter.difficulty === 'string' ? frontmatter.difficulty : ''
  const topics = Array.isArray(frontmatter.topics) ? frontmatter.topics.join(', ') : ''

  parts.push(`# #${number} - ${title}`)
  if (difficulty || topics) {
    parts.push([difficulty, topics].filter(Boolean).join(' · '))
  }

  const body = rawContent
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/<\/?ProblemPage\s*>/gi, '')
    .trim()

  const altMatch = body.match(/<template\s+#alternatives\s*>([\s\S]*?)<\/template>/i)
  const description = (altMatch ? body.replace(altMatch[0], '') : body).trim()
  const alternatives = altMatch ? altMatch[1].trim() : ''

  if (description) parts.push(description)

  if (Array.isArray(frontmatter.examples) && frontmatter.examples.length) {
    const exampleLines = frontmatter.examples.map((ex: { input?: string; output?: string }) =>
      `- Input: \`${ex.input ?? ''}\` Output: \`${ex.output ?? ''}\``,
    )
    parts.push(`## Examples\n\n${exampleLines.join('\n')}`)
  }

  const metaLines: string[] = []
  if (typeof frontmatter.approach === 'string') metaLines.push(`**Approach:** ${frontmatter.approach}`)
  if (typeof frontmatter.time === 'string') metaLines.push(`**Time:** ${frontmatter.time}`)
  if (typeof frontmatter.space === 'string') metaLines.push(`**Space:** ${frontmatter.space}`)
  if (metaLines.length) parts.push(`## Solution Overview\n\n${metaLines.join('\n\n')}`)

  if (alternatives) parts.push(`## Alternatives\n\n${alternatives}`)

  return parts.join('\n\n')
}

export default defineConfig({
  title: 'Pragmatic LeetCode Cheat-Sheet',
  description: 'High-Yield LeetCode Problems - Patterns & Solutions',
  base,
  srcExclude: ['AGENTS.md', 'README.md', '.agents/**'],
  head: [
    ['link', { rel: 'icon', href: `${base}logo.svg`, type: 'image/svg+xml' }],
    ['link', { rel: 'alternate', type: 'text/plain', href: `${base}llms.txt`, title: 'llms.txt' }],
    ['meta', { name: 'theme-color', content: '#3e63dd' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Problems', link: '/#problems' },
      { text: 'About', link: '/about' },
    ],
    sidebar: generateSidebar(),
    search: {
      provider: 'local',
      options: {
        _render(src, env, md) {
          if (env.relativePath?.startsWith('problems/')) {
            const { data, content } = matter(src)
            if (data.number != null) {
              const searchable = buildSearchableProblemMarkdown(data, content)
              return md.render(searchable, env)
            }
          }
          return md.render(src, env)
        },
      },
    },
    docFooter: {
      prev: false,
      next: false,
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/alireza-malek/pragmatic-leetcode-cheatsheet' },
    ],
		footer: {
			message: "Released under the MIT License.",
			copyright: "Copyright © 2026-present",
		},
  },
  vite: {
    plugins: [solutionLoaderPlugin(), llmDevPlugin(base)],
  },
  markdown: {
    lineNumbers: true,
  },
  rewrites: generateProblemRewrites(),
  buildEnd: writeLlmArtifacts,
})
