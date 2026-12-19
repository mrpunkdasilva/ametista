import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  BlogDomain,
  buildArticleShareUrl,
  classifyReadingLevel,
  estimateReadingTimeMinutes,
  filterBlogPosts,
  formatBlogDate,
} from '../../domains/blog'
import { expectNoA11yViolations } from '../../tests/a11y'
import {
  BlogArticleLayout,
  BlogPostGrid,
  EditorialFeaturedHero,
  type BlogArticleDetail,
  type BlogPostItem,
} from './index'

const posts: BlogPostItem[] = [
  {
    id: 'post-1',
    slug: 'accessible-design-tokens',
    title: 'Designing Accessible Token Systems',
    excerpt: 'Semantic tokens for contrast and theme consistency.',
    category: 'Design Systems',
    tags: ['Accessibility', 'Tokens'],
    publishedAt: '2026-04-10',
    readingTimeMinutes: 7,
    author: {
      id: 'author-1',
      name: 'Clara Mendes',
      role: 'Principal Design Engineer',
      bio: 'Clara leads design system architecture and accessibility tooling.',
    },
    featured: true,
  },
  {
    id: 'post-2',
    slug: 'composable-primitives',
    title: 'Composable Primitives in React',
    excerpt: 'Using Region, Stack, and Grid for maintainable layouts.',
    category: 'Engineering',
    tags: ['React', 'Architecture'],
    publishedAt: '2026-04-04',
    readingTimeMinutes: 5,
    author: {
      id: 'author-2',
      name: 'Lucas Ferreira',
      role: 'Staff Frontend Architect',
    },
  },
  {
    id: 'post-3',
    slug: 'editorial-rhythm',
    title: 'Editorial Typography Rhythm',
    excerpt: 'Pairing display headings and long-form body copy.',
    category: 'Editorial',
    tags: ['Typography'],
    publishedAt: '2026-03-28',
    readingTimeMinutes: 3,
    author: {
      id: 'author-3',
      name: 'Marina Costa',
      role: 'Editorial Lead',
    },
  },
]

const articleDetail: BlogArticleDetail = {
  ...posts[0],
  subtitle: 'A blueprint for semantic color roles and predictable focus rings.',
  shareUrl: 'https://ametista.opala.dev/blog/accessible-design-tokens',
  updatedAt: '2026-04-12',
  sections: [
    {
      id: 'semantic-intent',
      heading: 'Start with semantic intent',
      paragraphs: [
        'Naming tokens after surface and foreground roles keeps themes consistent.',
      ],
      quote: 'A design token is a contract between visual intent and implementation.',
    },
    {
      id: 'landmarks-and-focus',
      heading: 'Landmarks and focus visibility',
      level: 3,
      paragraphs: [
        'Keyboard navigation depends on clear semantic landmarks and focus indicators.',
      ],
    },
  ],
}

describe('Blog & Editorial sections and domain', () => {
  it('renders EditorialFeaturedHero with metadata and triggers onReadPost without a11y violations', async () => {
    const user = userEvent.setup()
    const onReadPost = vi.fn()

    const { container } = render(
      <EditorialFeaturedHero post={posts[0]} onReadPost={onReadPost} />,
    )

    expect(screen.getByText('Designing Accessible Token Systems')).toBeInTheDocument()
    expect(screen.getByText('Clara Mendes')).toBeInTheDocument()
    expect(screen.getByText('7 min read')).toBeInTheDocument()
    expect(screen.getByText('Accessibility')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Read featured article' }))
    expect(onReadPost).toHaveBeenCalledWith(posts[0])

    await expectNoA11yViolations(container)
  })

  it('filters BlogPostGrid by category, tag, and search query and resets empty state', async () => {
    const user = userEvent.setup()
    const onSelectPost = vi.fn()

    const { container } = render(
      <BlogPostGrid posts={posts} onSelectPost={onSelectPost} />,
    )

    expect(screen.getByText('Showing 3 of 3 articles')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Engineering' }))
    expect(screen.getByText('Composable Primitives in React')).toBeInTheDocument()
    expect(screen.queryByText('Editorial Typography Rhythm')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All categories' }))
    await user.click(screen.getByRole('button', { name: 'Typography' }))
    expect(screen.getByText('Editorial Typography Rhythm')).toBeInTheDocument()
    expect(screen.queryByText('Designing Accessible Token Systems')).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Search articles'), 'nonexistent-query')
    expect(screen.getByText('No articles match your filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(screen.getByText('Showing 3 of 3 articles')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Search articles'), 'Lucas')
    expect(screen.getByText('Composable Primitives in React')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Read' }))
    expect(onSelectPost).toHaveBeenCalledWith(posts[1])

    await expectNoA11yViolations(container)
  })

  it('renders BlogArticleLayout with progress, TOC, CopyButton, newsletter, and related articles', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    const onSelectRelated = vi.fn()
    const onSubscribeNewsletter = vi.fn()

    const { container } = render(
      <BlogArticleLayout
        article={articleDetail}
        readingProgress={42}
        relatedArticles={[posts[1], posts[2]]}
        onBack={onBack}
        onSelectRelated={onSelectRelated}
        onSubscribeNewsletter={onSubscribeNewsletter}
      />,
    )

    const progressBar = screen.getByRole('progressbar', { name: 'Reading progress' })
    expect(progressBar).toHaveAttribute('aria-valuenow', '42')
    expect(screen.getByRole('link', { name: 'Start with semantic intent' })).toHaveAttribute(
      'href',
      '#semantic-intent',
    )
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument()
    expect(
      screen.getByText('Clara leads design system architecture and accessibility tooling.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Subscribe' }))
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Email address'), 'reader@opala.dev')
    await user.click(screen.getByRole('button', { name: 'Subscribe' }))
    expect(onSubscribeNewsletter).toHaveBeenCalledWith('reader@opala.dev')
    expect(
      screen.getByText('Subscribed with reader@opala.dev. Thank you for reading.'),
    ).toBeInTheDocument()

    const relatedButtons = screen.getAllByRole('button', { name: 'Read article' })
    await user.click(relatedButtons[0])
    expect(onSelectRelated).toHaveBeenCalledWith(posts[1])

    await user.click(screen.getByRole('button', { name: 'Back to articles' }))
    expect(onBack).toHaveBeenCalledTimes(1)

    await expectNoA11yViolations(container)
  })

  it('computes reading metrics, share URLs, and post filtering via BlogDomain', () => {
    expect(estimateReadingTimeMinutes(0)).toBe(1)
    expect(estimateReadingTimeMinutes(450)).toBe(3)
    expect(classifyReadingLevel(3)).toBe('quick')
    expect(classifyReadingLevel(7)).toBe('standard')
    expect(classifyReadingLevel(14)).toBe('deep-dive')
    expect(BlogDomain.blogReadingLevelMeta['deep-dive'].tone).toBe('warning')

    expect(buildArticleShareUrl('https://ametista.opala.dev/blog/', '/accessible-tokens')).toBe(
      'https://ametista.opala.dev/blog/accessible-tokens',
    )
    expect(formatBlogDate('invalid-date')).toBe('invalid-date')

    const filtered = filterBlogPosts(posts, {
      category: 'Design Systems',
      tag: 'Tokens',
      query: 'clara',
    })
    expect(filtered).toHaveLength(1)
    expect(filtered[0].id).toBe('post-1')
  })
})
