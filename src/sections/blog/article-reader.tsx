import { useEffect, useId, useMemo, useState } from 'react'
import { Avatar } from '../../components/avatar/avatar'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { CopyButton } from '../../components/copy-button/copy-button'
import { Divider } from '../../components/divider/divider'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  ListIcon,
  MailIcon,
  ShareIcon,
  TagIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Link } from '../../components/link/link'
import { Progress } from '../../components/progress/progress'
import { cn } from '../../lib/cn'
import {
  Article,
  Aside,
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Nav,
  Region,
  Span,
  Stack,
  Text,
  Time,
} from '../../primitives'
import type { BlogPostItem } from './blog-listing'

export interface ArticleTocItem {
  id: string
  title: string
  level?: 2 | 3
}

export interface ArticleContentSection {
  id: string
  heading: string
  level?: 2 | 3
  paragraphs: readonly string[]
  quote?: string
}

export interface BlogArticleDetail extends BlogPostItem {
  subtitle?: string
  shareUrl: string
  sections: readonly ArticleContentSection[]
  toc?: readonly ArticleTocItem[]
  updatedAt?: string
  updatedLabel?: string
}

export interface BlogArticleLayoutProps {
  article: BlogArticleDetail
  relatedArticles?: readonly BlogPostItem[]
  readingProgress?: number
  onBack?: () => void
  backLabel?: string
  onSelectRelated?: (post: BlogPostItem) => void
  onShare?: (article: BlogArticleDetail) => void
  onSubscribeNewsletter?: (email: string) => void
  tocTitle?: string
  relatedTitle?: string
  newsletterTitle?: string
  newsletterDescription?: string
  className?: string
}

function formatArticleDate(isoDate: string, fallback?: string): string {
  if (fallback) {
    return fallback
  }

  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed)
}

/**
 * Editorial article reader with reading progress indicator, sticky-ready table of contents aside,
 * author biography card, link sharing via CopyButton, newsletter signup, and related articles.
 */
export function BlogArticleLayout({
  article,
  relatedArticles = [],
  readingProgress,
  onBack,
  backLabel = 'Back to articles',
  onSelectRelated,
  onShare,
  onSubscribeNewsletter,
  tocTitle = 'In this article',
  relatedTitle = 'Related articles',
  newsletterTitle = 'Weekly editorial digest',
  newsletterDescription = 'Get new engineering essays and design system notes delivered to your inbox.',
  className,
}: BlogArticleLayoutProps) {
  const articleHeadingId = useId()
  const relatedHeadingId = useId()
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeTocId, setActiveTocId] = useState<string | null>(null)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterError, setNewsletterError] = useState<string | undefined>(undefined)
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false)

  useEffect(() => {
    if (readingProgress !== undefined || typeof window === 'undefined') {
      return
    }

    const updateScrollProgress = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - window.innerHeight
      if (scrollable <= 0) {
        setScrollProgress(0)
        return
      }
      const next = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)))
      setScrollProgress(next)
    }

    updateScrollProgress()
    window.addEventListener('scroll', updateScrollProgress, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollProgress)
  }, [readingProgress])

  const resolvedProgress =
    readingProgress !== undefined ? Math.min(100, Math.max(0, readingProgress)) : scrollProgress

  const tocItems: readonly ArticleTocItem[] = useMemo(() => {
    if (article.toc && article.toc.length > 0) {
      return article.toc
    }
    return article.sections.map((section) => ({
      id: section.id,
      title: section.heading,
      level: section.level ?? 2,
    }))
  }, [article.sections, article.toc])

  const publishedText = formatArticleDate(article.publishedAt, article.publishedLabel)
  const updatedText = article.updatedAt
    ? formatArticleDate(article.updatedAt, article.updatedLabel)
    : null

  const handleNewsletterSubmit = () => {
    const trimmed = newsletterEmail.trim()
    if (!trimmed || !trimmed.includes('@')) {
      setNewsletterError('Please enter a valid email address.')
      return
    }
    setNewsletterError(undefined)
    setNewsletterSubscribed(true)
    onSubscribeNewsletter?.(trimmed)
  }

  return (
    <Region aria-label={article.title} className={className}>
      <Stack space={6}>
        <Box
          background="surface"
          border
          radius="lg"
          padding={3}
          className="sticky top-2 z-20"
        >
          <Inline space={4} align="center" wrap className="justify-between">
            {onBack ? (
              <Button
                size="sm"
                variant="tertiary"
                onClick={onBack}
                startIcon={<ArrowLeftIcon aria-hidden="true" className="size-4" />}
              >
                {backLabel}
              </Button>
            ) : (
              <Badge tone="primary" appearance="soft">
                {article.category}
              </Badge>
            )}

            <Box className="min-w-48 flex-1 sm:max-w-xs">
              <Progress value={resolvedProgress} label="Reading progress" showValue />
            </Box>
          </Inline>
        </Box>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={8}>
          <Article aria-labelledby={articleHeadingId} className="lg:col-span-8">
            <Stack space={6}>
              <Stack space={4}>
                <Inline space={2} align="center" wrap>
                  <Badge tone="primary" appearance="soft">
                    {article.category}
                  </Badge>
                  <Inline space={1} align="center" className="text-xs text-am-muted">
                    <CalendarIcon aria-hidden="true" className="size-3.5" />
                    <Time dateTime={article.publishedAt}>{publishedText}</Time>
                  </Inline>
                  {updatedText ? (
                    <Inline space={1} align="center" className="text-xs text-am-muted">
                      <Span aria-hidden="true">·</Span>
                      <Span>Updated</Span>
                      <Time dateTime={article.updatedAt}>{updatedText}</Time>
                    </Inline>
                  ) : null}
                  <Span aria-hidden="true" className="text-xs text-am-muted">
                    ·
                  </Span>
                  <Inline space={1} align="center" className="text-xs text-am-muted">
                    <ClockIcon aria-hidden="true" className="size-3.5" />
                    <Span>{article.readingTimeMinutes} min read</Span>
                  </Inline>
                </Inline>

                <Heading id={articleHeadingId} level={1} variant="title-1">
                  {article.title}
                </Heading>

                {article.subtitle ? (
                  <Text variant="body" color="muted">
                    {article.subtitle}
                  </Text>
                ) : null}

                <Inline
                  space={4}
                  align="center"
                  wrap
                  className="justify-between border-y border-am-border py-4"
                >
                  <Inline space={3} align="center">
                    <Avatar src={article.author.avatarSrc} alt={article.author.name} size="md" />
                    <Stack space={0.5}>
                      <Text variant="body-small" className="font-semibold">
                        {article.author.name}
                      </Text>
                      <Text variant="caption" color="muted">
                        {article.author.role}
                      </Text>
                    </Stack>
                  </Inline>

                  <Inline space={2} align="center" wrap>
                    <CopyButton
                      value={article.shareUrl}
                      label="Copy link"
                      copiedLabel="Link copied"
                      variant="secondary"
                      size="sm"
                    />
                    {onShare ? (
                      <Button
                        size="sm"
                        variant="tertiary"
                        onClick={() => onShare(article)}
                        startIcon={<ShareIcon aria-hidden="true" className="size-4" />}
                      >
                        Share
                      </Button>
                    ) : null}
                  </Inline>
                </Inline>
              </Stack>

              {article.coverImageSrc ? (
                <Card variant="outlined" className="overflow-hidden">
                  <Card.MediaFrame>
                    <Card.Media
                      src={article.coverImageSrc}
                      alt={article.coverImageAlt ?? article.title}
                      aspectRatio="16/9"
                    />
                  </Card.MediaFrame>
                </Card>
              ) : null}

              <Stack space={6}>
                {article.sections.map((section) => {
                  const sectionHeadingId = `${section.id}-heading`
                  const headingLevel = section.level ?? 2

                  return (
                    <Region key={section.id} id={section.id} aria-labelledby={sectionHeadingId}>
                      <Stack space={3}>
                        <Heading
                          id={sectionHeadingId}
                          level={headingLevel}
                          variant={headingLevel === 3 ? 'title-3' : 'title-2'}
                        >
                          {section.heading}
                        </Heading>

                        {section.paragraphs.map((paragraph, index) => (
                          <Text key={`${section.id}-p-${index}`}>{paragraph}</Text>
                        ))}

                        {section.quote ? (
                          <Box
                            background="muted"
                            border
                            radius="md"
                            padding={4}
                            className="border-l-4 border-l-am-primary"
                          >
                            <Text className="italic">{section.quote}</Text>
                          </Box>
                        ) : null}
                      </Stack>
                    </Region>
                  )
                })}
              </Stack>

              {article.tags.length > 0 ? (
                <Inline space={2} align="center" wrap className="pt-2">
                  <TagIcon aria-hidden="true" className="size-4 text-am-muted" />
                  {article.tags.map((tag) => (
                    <Badge key={tag} tone="neutral">
                      #{tag}
                    </Badge>
                  ))}
                </Inline>
              ) : null}

              <Divider />

              <Card variant="filled">
                <Card.Header>
                  <Inline space={4} align="center" wrap>
                    <Avatar src={article.author.avatarSrc} alt={article.author.name} size="lg" />
                    <Stack space={1} className="flex-1">
                      <Text variant="caption" color="muted">
                        Written by
                      </Text>
                      <Heading level={2} variant="title-3">
                        {article.author.name}
                      </Heading>
                      <Text variant="body-small" color="muted">
                        {article.author.role}
                      </Text>
                    </Stack>
                  </Inline>
                </Card.Header>
                {article.author.bio ? (
                  <Card.Content>
                    <Text variant="body-small" color="muted">
                      {article.author.bio}
                    </Text>
                  </Card.Content>
                ) : null}
              </Card>
            </Stack>
          </Article>

          <Aside aria-label={tocTitle} className="lg:col-span-4">
            <Stack space={6} className="lg:sticky lg:top-20">
              {tocItems.length > 0 ? (
                <Card variant="outlined">
                  <Card.Header>
                    <Inline space={2} align="center">
                      <ListIcon aria-hidden="true" className="size-4 text-am-primary" />
                      <Card.Title as="h2">{tocTitle}</Card.Title>
                    </Inline>
                  </Card.Header>
                  <Card.Content>
                    <Nav aria-label={tocTitle}>
                      <List className="space-y-2">
                        {tocItems.map((item) => {
                          const isCurrent = activeTocId === item.id
                          return (
                            <ListItem
                              key={item.id}
                              className={cn(item.level === 3 ? 'pl-4' : undefined)}
                            >
                              <Link
                                href={`#${item.id}`}
                                variant={isCurrent ? 'primary' : 'subtle'}
                                underline="hover"
                                size="sm"
                                aria-current={isCurrent ? 'location' : undefined}
                                onClick={() => setActiveTocId(item.id)}
                              >
                                {item.title}
                              </Link>
                            </ListItem>
                          )
                        })}
                      </List>
                    </Nav>
                  </Card.Content>
                </Card>
              ) : null}

              <Card variant="outlined">
                <Card.Header>
                  <Inline space={2} align="center">
                    <MailIcon aria-hidden="true" className="size-4 text-am-primary" />
                    <Card.Title as="h2">{newsletterTitle}</Card.Title>
                  </Inline>
                  <Card.Description>{newsletterDescription}</Card.Description>
                </Card.Header>
                <Card.Content>
                  {newsletterSubscribed ? (
                    <Box
                      role="status"
                      background="muted"
                      radius="md"
                      padding={3}
                      border
                    >
                      <Inline space={2} align="center">
                        <CheckCircleIcon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-am-success"
                        />
                        <Text variant="body-small">
                          Subscribed with {newsletterEmail}. Thank you for reading.
                        </Text>
                      </Inline>
                    </Box>
                  ) : (
                    <Stack space={3}>
                      <Input
                        label="Email address"
                        type="email"
                        placeholder="you@company.com"
                        value={newsletterEmail}
                        onChange={(event) => {
                          setNewsletterEmail(event.target.value)
                          if (newsletterError) {
                            setNewsletterError(undefined)
                          }
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            handleNewsletterSubmit()
                          }
                        }}
                        error={newsletterError}
                      />
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={handleNewsletterSubmit}
                      >
                        Subscribe
                      </Button>
                    </Stack>
                  )}
                </Card.Content>
              </Card>
            </Stack>
          </Aside>
        </Grid>

        {relatedArticles.length > 0 ? (
          <Region aria-labelledby={relatedHeadingId}>
            <Stack space={4}>
              <Divider />
              <Heading id={relatedHeadingId} level={2} variant="title-2">
                {relatedTitle}
              </Heading>
              <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={6}>
                {relatedArticles.map((related) => (
                  <Card key={related.id} as="article" variant="interactive" className="h-full">
                    <Card.Header>
                      <Inline space={2} align="center" wrap className="text-xs text-am-muted">
                        <Badge tone="primary" appearance="soft">
                          {related.category}
                        </Badge>
                        <Inline space={1} align="center">
                          <ClockIcon aria-hidden="true" className="size-3.5" />
                          <Span>{related.readingTimeMinutes} min read</Span>
                        </Inline>
                      </Inline>
                      <Card.Title as="h3">{related.title}</Card.Title>
                      <Card.Description>{related.excerpt}</Card.Description>
                    </Card.Header>
                    <Card.Footer className="justify-between">
                      <Text variant="caption" color="muted">
                        {related.author.name}
                      </Text>
                      {onSelectRelated ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onSelectRelated(related)}
                          endIcon={<ArrowRightIcon aria-hidden="true" className="size-3.5" />}
                        >
                          Read article
                        </Button>
                      ) : null}
                    </Card.Footer>
                  </Card>
                ))}
              </Grid>
            </Stack>
          </Region>
        ) : null}
      </Stack>
    </Region>
  )
}
