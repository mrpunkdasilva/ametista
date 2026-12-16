import { Check, X } from 'lucide-react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { cn } from '../../lib/cn'
import {
  Article,
  Grid,
  Heading,
  LandmarkFooter,
  LandmarkHeader,
  Span,
  Stack,
} from '../../primitives'

export interface DiffViewerProps {
  /** Optional heading describing the proposed change. */
  title?: string
  /** Original content before the AI suggestion. */
  before: string
  /** Suggested content produced by the AI. */
  after: string
  /** Label for the before panel. */
  beforeLabel?: string
  /** Label for the after panel. */
  afterLabel?: string
  /** Callback invoked when the user accepts the suggestion. */
  onAccept?: () => void
  /** Callback invoked when the user rejects the suggestion. */
  onReject?: () => void
  /** Label for the accept button. */
  acceptLabel?: string
  /** Label for the reject button. */
  rejectLabel?: string
  /** Current review status of the diff. */
  status?: 'pending' | 'accepted' | 'rejected'
  /** Additional container classes. */
  className?: string
}

export type AuditCardProps = DiffViewerProps

/**
 * Inline AI "Audit, Don't Edit" review card comparing original and suggested content with accept/reject actions.
 */
export function DiffViewer({
  title = 'Revisão de alteração',
  before,
  after,
  beforeLabel = 'Antes',
  afterLabel = 'Sugestão da IA',
  onAccept,
  onReject,
  acceptLabel = 'Aceitar',
  rejectLabel = 'Rejeitar',
  status = 'pending',
  className,
}: DiffViewerProps) {
  const showActions = Boolean(onAccept || onReject) && status === 'pending'

  return (
    <Article
      padding={4}
      background="surface"
      radius="lg"
      border
      className={cn('flex flex-col gap-3 shadow-am-sm', className)}
    >
      <LandmarkHeader className="flex flex-wrap items-center justify-between gap-2">
        <Heading level={3} className="text-sm font-semibold text-am-foreground">
          {title}
        </Heading>
        {status === 'accepted' ? (
          <Badge tone="success">Aceito</Badge>
        ) : status === 'rejected' ? (
          <Badge tone="danger">Rejeitado</Badge>
        ) : null}
      </LandmarkHeader>

      <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
        <Stack
          space={1.5}
          className="rounded-am-md border border-am-danger/30 bg-am-danger-surface/50 p-3"
        >
          <Span className="text-xs font-semibold text-am-danger">
            {beforeLabel}
          </Span>
          <del className="no-underline">
            <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-am-foreground">
              {before}
            </pre>
          </del>
        </Stack>

        <Stack
          space={1.5}
          className="rounded-am-md border border-am-success/30 bg-am-success-surface/50 p-3"
        >
          <Span className="text-xs font-semibold text-am-success">
            {afterLabel}
          </Span>
          <ins className="no-underline">
            <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-am-foreground">
              {after}
            </pre>
          </ins>
        </Stack>
      </Grid>

      {showActions ? (
        <LandmarkFooter className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {onReject ? (
            <Button
              variant="tertiary"
              size="sm"
              onClick={onReject}
              startIcon={<X className="size-3.5" aria-hidden="true" />}
            >
              {rejectLabel}
            </Button>
          ) : null}
          {onAccept ? (
            <Button
              variant="primary"
              size="sm"
              onClick={onAccept}
              startIcon={<Check className="size-3.5" aria-hidden="true" />}
            >
              {acceptLabel}
            </Button>
          ) : null}
        </LandmarkFooter>
      ) : null}
    </Article>
  )
}

/**
 * Alias of DiffViewer for inline AI audit workflows.
 */
export const AuditCard = DiffViewer
