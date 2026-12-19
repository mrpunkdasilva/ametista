import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Stack } from '../../primitives'
import {
  BlogArticleLayout,
  BlogPostGrid,
  EditorialFeaturedHero,
  type BlogArticleDetail,
  type BlogPostItem,
} from './index'

const meta: Meta = {
  title: 'Solutions/Blog/Blog & Editorial',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Editorial publishing and blog reading suite: `EditorialFeaturedHero`, `BlogPostGrid` with category/tag filtering and keyword search, and `BlogArticleLayout` with reading progress, table of contents aside, author biography, `CopyButton` sharing, newsletter subscription, and related articles.',
      },
    },
  },
}

export default meta

type Story = StoryObj

const samplePosts: BlogPostItem[] = [
  {
    id: 'post-1',
    slug: 'accessible-design-tokens-at-scale',
    title: 'Designing Accessible Token Systems That Scale Across Multi-Brand Products',
    excerpt:
      'How semantic surface, contrast, and motion tokens help product teams ship WCAG 2.2 AA interfaces without sacrificing visual identity.',
    category: 'Design Systems',
    tags: ['Accessibility', 'Tokens', 'Architecture'],
    publishedAt: '2026-04-10',
    readingTimeMinutes: 7,
    author: {
      id: 'author-1',
      name: 'Clara Mendes',
      role: 'Principal Design Engineer',
      bio: 'Clara leads design system architecture and accessibility tooling for multi-brand web platforms.',
    },
    featured: true,
  },
  {
    id: 'post-2',
    slug: 'composable-primitives-react',
    title: 'Why Composable Layout Primitives Beat Ad-Hoc Utility Markup',
    excerpt:
      'Replacing scattered flex and grid wrappers with semantic Region, Stack, and Grid primitives cuts review overhead in half.',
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
    slug: 'editorial-typography-rhythm',
    title: 'Vertical Rhythm and Line Measure in Long-Form Web Publishing',
    excerpt:
      'Practical guidelines for pairing display headings, readable body copy, and aside navigation in technical publications.',
    category: 'Editorial',
    tags: ['Typography', 'UX Writing'],
    publishedAt: '2026-03-28',
    readingTimeMinutes: 4,
    author: {
      id: 'author-3',
      name: 'Marina Costa',
      role: 'Editorial Lead',
    },
  },
  {
    id: 'post-4',
    slug: 'automated-axe-testing-ci',
    title: 'Catching Landmark and Contrast Regressions Early With axe-core in Vitest',
    excerpt:
      'Integrating fast DOM accessibility assertions into component unit tests before stories even reach visual review.',
    category: 'Engineering',
    tags: ['Accessibility', 'Testing'],
    publishedAt: '2026-03-19',
    readingTimeMinutes: 6,
    author: {
      id: 'author-1',
      name: 'Clara Mendes',
      role: 'Principal Design Engineer',
    },
  },
]

const sampleArticle: BlogArticleDetail = {
  ...samplePosts[0],
  subtitle:
    'A practical blueprint for semantic color roles, focus rings, and predictable component composition.',
  shareUrl: 'https://ametista.opala.dev/blog/accessible-design-tokens-at-scale',
  updatedAt: '2026-04-12',
  sections: [
    {
      id: 'semantic-foundations',
      heading: 'Start with semantic intent, not raw hex values',
      paragraphs: [
        'When teams encode colors purely by palette shade, every dark mode or brand theme requires manual overrides across dozens of components.',
        'By naming tokens after surface, foreground, muted text, and focus boundaries, components inherit accessible contrast automatically.',
      ],
      quote:
        'A design token is a contract between visual intent and accessible implementation.',
    },
    {
      id: 'focus-and-landmarks',
      heading: 'Treat focus visibility and landmarks as first-class primitives',
      paragraphs: [
        'Keyboard users rely on consistent focus indicators and clear landmark regions to scan long-form editorial pages efficiently.',
      ],
    },
    {
      id: 'measuring-adoption',
      heading: 'Measuring token adoption in CI',
      level: 3,
      paragraphs: [
        'Linting rules and automated axe-core checks ensure new sections stay aligned with system primitives as the library grows.',
      ],
    },
  ],
}

export const FeaturedHero: Story = {
  name: 'EditorialFeaturedHero',
  render: () => (
    <EditorialFeaturedHero
      post={samplePosts[0]}
      onReadPost={() => undefined}
    />
  ),
}

export const PostGrid: Story = {
  name: 'BlogPostGrid',
  render: () => (
    <BlogPostGrid
      posts={samplePosts}
      onSelectPost={() => undefined}
    />
  ),
}

export const ArticleReader: Story = {
  name: 'BlogArticleLayout',
  render: () => (
    <BlogArticleLayout
      article={sampleArticle}
      readingProgress={45}
      relatedArticles={samplePosts.slice(1, 4)}
      onBack={() => undefined}
      onSelectRelated={() => undefined}
      onSubscribeNewsletter={() => undefined}
    />
  ),
}

export const FullEditorialExperience: Story = {
  name: 'Full Editorial Flow',
  render: function FullEditorialFlow() {
    const [selectedPost, setSelectedPost] = useState<BlogPostItem | null>(null)

    if (selectedPost) {
      return (
        <BlogArticleLayout
          article={{
            ...sampleArticle,
            ...selectedPost,
            shareUrl: `https://ametista.opala.dev/blog/${selectedPost.slug}`,
          }}
          readingProgress={60}
          relatedArticles={samplePosts.filter((item) => item.id !== selectedPost.id)}
          onBack={() => setSelectedPost(null)}
          onSelectRelated={(post) => setSelectedPost(post)}
        />
      )
    }

    return (
      <Stack space={8}>
        <EditorialFeaturedHero
          post={samplePosts[0]}
          onReadPost={(post) => setSelectedPost(post)}
        />
        <BlogPostGrid
          posts={samplePosts}
          onSelectPost={(post) => setSelectedPost(post)}
        />
      </Stack>
    )
  },
}
