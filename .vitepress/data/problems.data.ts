import { createContentLoader } from 'vitepress'
import type { Example, ProblemMeta } from '../types'

function stripMarkdownForSearch(raw: string): string {
  return raw
    .replace(/^---[\s\S]*?---\s*/, '') // YAML frontmatter
    .replace(/```[\s\S]*?```/g, ' ') // fenced code blocks
    .replace(/<\/?(?:ProblemPage|template)[^>]*>/gi, ' ') // wrapper tags
    .replace(/<[^>]+>/g, ' ') // other HTML tags
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // markdown links
    .replace(/[`*~#|>-]+/g, ' ') // markdown punctuation (preserve underscores in identifiers)
    .replace(/\s+/g, ' ')
    .trim()
}

function buildSearchText(frontmatter: Record<string, unknown>, src?: string): string {
  const parts: string[] = []

  if (frontmatter.number != null) parts.push(String(frontmatter.number))
  if (typeof frontmatter.title === 'string') parts.push(frontmatter.title)
  if (typeof frontmatter.difficulty === 'string') parts.push(frontmatter.difficulty)
  if (Array.isArray(frontmatter.topics)) parts.push(frontmatter.topics.join(' '))
  if (typeof frontmatter.approach === 'string') parts.push(frontmatter.approach)
  if (typeof frontmatter.time === 'string') parts.push(frontmatter.time)
  if (typeof frontmatter.space === 'string') parts.push(frontmatter.space)

  if (Array.isArray(frontmatter.examples)) {
    for (const ex of frontmatter.examples as Example[]) {
      if (ex?.input) parts.push(String(ex.input))
      if (ex?.output) parts.push(String(ex.output))
    }
  }

  if (src) parts.push(stripMarkdownForSearch(src))

  return parts.join(' ').replace(/\s+/g, ' ').trim().toLowerCase()
}

export default createContentLoader('problems/*/index.md', {
  includeSrc: true,
  transform(rawData) {
    return rawData.map(({ frontmatter, url, src }) => ({
      ...frontmatter,
      link: frontmatter.slug ? `/problems/${frontmatter.slug}/` : url,
      searchText: buildSearchText(frontmatter, src),
    })) as ProblemMeta[]
  },
})

declare const data: ProblemMeta[]
export { data }
