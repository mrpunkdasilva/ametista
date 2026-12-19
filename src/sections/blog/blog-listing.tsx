import { useMemo, useState } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { EmptyState } from '../../components/empty-state/empty-state'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  SearchIcon,
  SparklesIcon,
  TagIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text, Time } from '../../primitives'

export interface BlogAuthor {
  id: string
  name: string
  role: string
  avatarSrc?: string
  bio?: string
}

export interface BlogPostItem {
  id: string
  slug: string
  title: string
  excerpt: string
  category: string
  tags: readonly string[]
  publishedAt: string
  publishedLabel?: string
  readingTimeMinutes: number
  coverImageSrc?: string
  coverImageAlt?: string
  author: BlogAuthor
  featured?: boolean
}

export interface EditorialFeaturedHeroProps {
  post: BlogPostItem
  eyebrow?: string
  ctaLabel?: string
  onReadPost?: (post: BlogPostItem) => void
  className?: string
}

export interface BlogPostGridProps {
  posts: readonly BlogPostItem[]
  categories?: readonly string[]
  tags?: readonly string[]
  title?: string
  description?: string
  searchPlaceholder?: string
  selectedCategory?: string | null
  onSelectedCategoryChange?: (category: string | null) => void
  selectedTag?: string | null
  onSelectedTagChange?: (tag: string | null) => void
  onSelectPost?: (post: BlogPostItem) => void
  emptyTitle?: string
  emptyDescription?: string
  className?: string
}

function formatPublishedDate(isoDate: string, fallback?: string): string {
  if (fallback) {
    return fallback
  }

  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed)
}

/**
 * Editorial hero spotlighting a featured article with cover media, author metadata,
 * reading time, tags, and a primary reading call to action.
 */
export function EditorialFeaturedHero({
  post,
  eyebrow = 'Featured story',
  ctaLabel = 'Read featured article',
  onReadPost,
  className,
}: EditorialFeaturedHeroProps) {
  const formattedDate = formatPublishedDate(post.publishedAt, post.publishedLabel)

  return (
    <Region aria-label="Featured editorial article" className={className}>
      <Card as="article" variant="elevated" orientation="horizontal" className="overflow-hidden">
        {post.coverImageSrc ? (
          <Card.MediaFrame
            className="sm:w-5/12"
            topLeft={
              <Badge tone="primary" appearance="solid">
                {post.category}
              </Badge>
            }
          >
            <Card.Media
              src={post.coverImageSrc}
              alt={post.coverImageAlt ?? post.title}
              aspectRatio="4/3"
              className="h-full"
            />
          </Card.MediaFrame>
        ) : null}

        <Stack space={4} justify="between" className="flex-1 p-6 sm:p-8">
          <Stack space={3}>
            <Inline space={2} align="center" wrap>
              <Badge tone="primary" appearance="soft">
                <SparklesIcon aria-hidden="true" className="size-3.5" />
                <Span>{eyebrow}</Span>
              </Badge>
              {!post.coverImageSrc ? (
                <Badge tone="neutral" appearance="outline">
                  {post.category}
                </Badge>
              ) : null}
            </Inline>

            <Heading level={2} variant="title-1">
              {post.title}
            </Heading>

            <Text color="muted">{post.excerpt}</Text>

            {post.tags.length > 0 ? (
              <Inline space={2} wrap>
                {post.tags.map((tag) => (
                  <Badge key={tag} tone="neutral">
                    <TagIcon aria-hidden="true" className="size-3" />
                    <Span>{tag}</Span>
                  </Badge>
                ))}
              </Inline>
            ) : null}
          </Stack>

          <Inline
            space={4}
            align="center"
            wrap
            className="justify-between border-t border-am-border pt-4"
          >
            <Inline space={3} align="center">
              <Avatar src={post.author.avatarSrc} alt={post.author.name} size="md" />
              <Stack space={0.5}>
                <Text variant="body-small" className="font-semibold">
                  {post.author.name}
                </Text>
                <Inline space={2} align="center" wrap className="text-xs text-am-muted">
                  <Span>{post.author.role}</Span>
                  <Span aria-hidden="true">·</Span>
                  <Inline space={1} align="center">
                    <CalendarIcon aria-hidden="true" className="size-3.5" />
                    <Time dateTime={post.publishedAt}>{formattedDate}</Time>
                  </Inline>
                  <Span aria-hidden="true">·</Span>
                  <Inline space={1} align="center">
                    <ClockIcon aria-hidden="true" className="size-3.5" />
                    <Span>{post.readingTimeMinutes} min read</Span>
                  </Inline>
                </Inline>
              </Stack>
            </Inline>

            {onReadPost ? (
              <Button
                variant="primary"
                onClick={() => onReadPost(post)}
                endIcon={<ArrowRightIcon aria-hidden="true" className="size-4" />}
              >
                {ctaLabel}
              </Button>
            ) : null}
          </Inline>
        </Stack>
      </Card>
    </Region>
  )
}

/**
 * Filterable editorial post grid supporting category pills, tag toggles, and keyword search.
 */
export function BlogPostGrid({
  posts,
  categories,
  tags,
  title = 'Latest articles',
  description = 'Explore guides, engineering notes, and editorial deep dives.',
  searchPlaceholder = 'Search by title, topic, or author...',
  selectedCategory,
  onSelectedCategoryChange,
  selectedTag,
  onSelectedTagChange,
  onSelectPost,
  emptyTitle = 'No articles match your filters',
  emptyDescription = 'Try clearing the search query or switching category and tag filters.',
  className,
}: BlogPostGridProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [internalCategory, setInternalCategory] = useState<string | null>(null)
  const [internalTag, setInternalTag] = useState<string | null>(null)

  const activeCategory = selectedCategory !== undefined ? selectedCategory : internalCategory
  const activeTag = selectedTag !== undefined ? selectedTag : internalTag

  const handleCategoryChange = (category: string | null) => {
    if (onSelectedCategoryChange) {
      onSelectedCategoryChange(category)
      return
    }
    setInternalCategory(category)
  }

  const handleTagChange = (tag: string | null) => {
    if (onSelectedTagChange) {
      onSelectedTagChange(tag)
      return
    }
    setInternalTag(tag)
  }

  const availableCategories = useMemo(() => {
    if (categories && categories.length > 0) {
      return [...categories]
    }
    return Array.from(new Set(posts.map((post) => post.category)))
  }, [categories, posts])

  const availableTags = useMemo(() => {
    if (tags && tags.length > 0) {
      return [...tags]
    }
    return Array.from(new Set(posts.flatMap((post) => post.tags)))
  }, [tags, posts])

  const filteredPosts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return posts.filter((post) => {
      if (activeCategory && post.category !== activeCategory) {
        return false
      }

      if (activeTag && !post.tags.includes(activeTag)) {
        return false
      }

      if (!normalizedQuery) {
        return true
      }

      const haystack = [post.title, post.excerpt, post.category, post.author.name, ...post.tags]
        .join(' ')
        .toLowerCase()

      return haystack.includes(normalizedQuery)
    })
  }, [posts, activeCategory, activeTag, searchQuery])

  const hasActiveFilters = Boolean(searchQuery.trim() || activeCategory || activeTag)

  const resetFilters = () => {
    setSearchQuery('')
    handleCategoryChange(null)
    handleTagChange(null)
  }

  return (
    <Region aria-label={title} className={className}>
      <Stack space={6}>
        <Inline space={4} align="end" wrap className="justify-between">
          <Stack space={1}>
            <Heading level={2} variant="title-2">
              {title}
            </Heading>
            <Text variant="body-small" color="muted">
              {description}
            </Text>
          </Stack>

          <Box className="w-full sm:w-80">
            <Input
              label="Search articles"
              hideLabel
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={searchPlaceholder}
              prefix={<SearchIcon aria-hidden="true" className="size-4 text-am-muted" />}
            />
          </Box>
        </Inline>

        <Box background="surface" border radius="lg" padding={4}>
          <Stack space={3}>
            <Inline space={2} align="center" wrap className="justify-between">
              <Inline space={2} align="center" wrap role="group" aria-label="Filter by category">
                <Button
                  size="sm"
                  variant={activeCategory === null ? 'primary' : 'secondary'}
                  aria-pressed={activeCategory === null}
                  onClick={() => handleCategoryChange(null)}
                >
                  All categories
                </Button>
                {availableCategories.map((category) => {
                  const isActive = activeCategory === category
                  return (
                    <Button
                      key={category}
                      size="sm"
                      variant={isActive ? 'primary' : 'secondary'}
                      aria-pressed={isActive}
                      onClick={() => handleCategoryChange(isActive ? null : category)}
                    >
                      {category}
                    </Button>
                  )
                })}
              </Inline>

              {hasActiveFilters ? (
                <Button size="sm" variant="tertiary" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : null}
            </Inline>

            {availableTags.length > 0 ? (
              <Inline space={2} align="center" wrap role="group" aria-label="Filter by tag">
                <Span className="text-xs font-medium text-am-muted">Tags:</Span>
                {availableTags.map((tag) => {
                  const isActive = activeTag === tag
                  return (
                    <Button
                      key={tag}
                      size="sm"
                      variant={isActive ? 'primary' : 'tertiary'}
                      aria-pressed={isActive}
                      startIcon={<TagIcon aria-hidden="true" className="size-3.5" />}
                      onClick={() => handleTagChange(isActive ? null : tag)}
                    >
                      {tag}
                    </Button>
                  )
                })}
              </Inline>
            ) : null}
          </Stack>
        </Box>

        <Text variant="caption" color="muted" aria-live="polite">
          Showing {filteredPosts.length} of {posts.length} articles
        </Text>

        {filteredPosts.length === 0 ? (
          <EmptyState
            icon={<BookOpenIcon aria-hidden="true" className="size-6 text-am-muted" />}
            title={emptyTitle}
            description={emptyDescription}
            action={
              hasActiveFilters ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Reset filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={6}>
            {filteredPosts.map((post) => {
              const formattedDate = formatPublishedDate(post.publishedAt, post.publishedLabel)

              return (
                <Card key={post.id} as="article" variant="interactive" className="h-full">
                  {post.coverImageSrc ? (
                    <Card.MediaFrame
                      topLeft={
                        <Badge tone="primary" appearance="solid">
                          {post.category}
                        </Badge>
                      }
                    >
                      <Card.Media
                        src={post.coverImageSrc}
                        alt={post.coverImageAlt ?? post.title}
                        aspectRatio="16/9"
                      />
                    </Card.MediaFrame>
                  ) : null}

                  <Card.Header>
                    <Inline space={2} align="center" wrap className="text-xs text-am-muted">
                      {!post.coverImageSrc ? (
                        <Badge tone="primary" appearance="soft">
                          {post.category}
                        </Badge>
                      ) : null}
                      <Inline space={1} align="center">
                        <CalendarIcon aria-hidden="true" className="size-3.5" />
                        <Time dateTime={post.publishedAt}>{formattedDate}</Time>
                      </Inline>
                      <Span aria-hidden="true">·</Span>
                      <Inline space={1} align="center">
                        <ClockIcon aria-hidden="true" className="size-3.5" />
                        <Span>{post.readingTimeMinutes} min read</Span>
                      </Inline>
                    </Inline>

                    <Card.Title as="h3">{post.title}</Card.Title>
                    <Card.Description>{post.excerpt}</Card.Description>
                  </Card.Header>

                  <Card.Content>
                    {post.tags.length > 0 ? (
                      <Inline space={1.5} wrap>
                        {post.tags.map((tag) => (
                          <Badge key={tag} tone="neutral">
                            #{tag}
                          </Badge>
                        ))}
                      </Inline>
                    ) : null}
                  </Card.Content>

                  <Card.Footer className="justify-between">
                    <Inline space={2} align="center">
                      <Avatar src={post.author.avatarSrc} alt={post.author.name} size="sm" />
                      <Stack space={0}>
                        <Text variant="body-small" className="font-medium">
                          {post.author.name}
                        </Text>
                        <Text variant="caption" color="muted">
                          {post.author.role}
                        </Text>
                      </Stack>
                    </Inline>

                    {onSelectPost ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onSelectPost(post)}
                        endIcon={<ArrowRightIcon aria-hidden="true" className="size-3.5" />}
                      >
                        Read
                      </Button>
                    ) : null}
                  </Card.Footer>
                </Card>
              )
            })}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}
