import type { BlogPostItem } from '../../sections/blog'

export type BlogReadingLevel = 'quick' | 'standard' | 'deep-dive'

export const blogReadingLevelMeta: Record<
  BlogReadingLevel,
  { label: string; tone: 'success' | 'primary' | 'warning' }
> = {
  quick: { label: 'Quick read', tone: 'success' },
  standard: { label: 'Standard read', tone: 'primary' },
  'deep-dive': { label: 'Deep dive', tone: 'warning' },
}

/** Estimates reading time in whole minutes (minimum 1 minute). */
export function estimateReadingTimeMinutes(wordCount: number, wordsPerMinute = 200): number {
  if (wordCount <= 0 || wordsPerMinute <= 0) {
    return 1
  }
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute))
}

/** Classifies an article's reading duration into an editorial pacing level. */
export function classifyReadingLevel(minutes: number): BlogReadingLevel {
  if (minutes <= 4) {
    return 'quick'
  }
  if (minutes <= 10) {
    return 'standard'
  }
  return 'deep-dive'
}

/** Formats an ISO publication date string for editorial display. */
export function formatBlogDate(isoDate: string, locale = 'en-US'): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed)
}

/** Builds a canonical share URL for a blog article slug. */
export function buildArticleShareUrl(baseUrl: string, slug: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '')
  const normalizedSlug = slug.replace(/^\/+/, '')
  return `${normalizedBase}/${normalizedSlug}`
}

export interface BlogFilterCriteria {
  query?: string
  category?: string | null
  tag?: string | null
}

/** Filters editorial posts by category, tag, and keyword search query. */
export function filterBlogPosts(
  posts: readonly BlogPostItem[],
  { query = '', category = null, tag = null }: BlogFilterCriteria,
): BlogPostItem[] {
  const normalizedQuery = query.trim().toLowerCase()

  return posts.filter((post) => {
    if (category && post.category !== category) {
      return false
    }

    if (tag && !post.tags.includes(tag)) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    const searchable = [
      post.title,
      post.excerpt,
      post.category,
      post.author.name,
      ...post.tags,
    ]
      .join(' ')
      .toLowerCase()

    return searchable.includes(normalizedQuery)
  })
}

export const BlogDomain = {
  blogReadingLevelMeta,
  estimateReadingTimeMinutes,
  classifyReadingLevel,
  formatBlogDate,
  buildArticleShareUrl,
  filterBlogPosts,
} as const

export * from '../../sections/blog'
