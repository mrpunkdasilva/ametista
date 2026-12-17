import { CheckCircle2, FolderUp, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import {
  FileUpload,
  type UploadedFileItem,
} from '../../components/file-upload/file-upload'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import {
  Box,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Region,
  Span,
  Stack,
  Text,
} from '../../primitives'
import { documentCategoryMeta, type DocumentCategory } from './accounting-meta'

export interface DocumentChecklistItem {
  /** Unique identifier for the checklist requirement. */
  id: string
  /** Document category (e.g. bank-statement, invoice, timesheet). */
  category: DocumentCategory
  /** Short requirement label. */
  label: string
  /** Optional guidance for the client. */
  description?: string
  /** Whether the requirement has been fulfilled. */
  completed: boolean
  /** Marks the document as mandatory for monthly closing. */
  required?: boolean
}

export interface MonthlyDocumentDropzoneProps {
  /** Competence period label (e.g. "11/2026"). */
  competence: string
  /** Section heading. */
  title?: string
  /** Supporting description below the heading. */
  subtitle?: string
  /** Guided competence checklist items (bank statements, invoices, timesheets). */
  checklist: readonly DocumentChecklistItem[]
  /** Callback fired when a checklist item is toggled. */
  onToggleChecklistItem?: (id: string, completed: boolean) => void
  /** Controlled list of uploaded files. */
  files?: UploadedFileItem[]
  /** Initial list of uploaded files when uncontrolled. */
  defaultFiles?: UploadedFileItem[]
  /** Callback fired when files are added or removed. */
  onFilesChange?: (files: UploadedFileItem[]) => void
  /** Callback fired when dropped/selected files fail validation. */
  onReject?: (reasons: string[]) => void
  /** Accepted file extensions or MIME types. */
  accept?: string
  /** Maximum size per file in bytes. */
  maxSizeBytes?: number
  /** Maximum number of files allowed in the batch. */
  maxFiles?: number
  /** Accounting close timeline entries. */
  timelineItems: readonly TimelineItem[]
  /** Optional callback fired when submitting the monthly batch. */
  onSubmitBatch?: () => void
  /** Label for the batch submission button. */
  submitLabel?: string
  className?: string
}

/**
 * Monthly client document portal combining a competence-guided checklist
 * (bank statements, invoices, timesheets), batch `FileUpload`, and an accounting close `Timeline`.
 */
export function MonthlyDocumentDropzone({
  competence,
  title = 'Monthly Document Portal',
  subtitle = 'Complete the competence checklist and upload all supporting documents in batch.',
  checklist,
  onToggleChecklistItem,
  files,
  defaultFiles,
  onFilesChange,
  onReject,
  accept = '.pdf,.xml,.ofx,.csv,.xlsx,.xls,image/*',
  maxSizeBytes,
  maxFiles = 20,
  timelineItems,
  onSubmitBatch,
  submitLabel = 'Submit monthly batch',
  className,
}: MonthlyDocumentDropzoneProps) {
  const [uncontrolledCompleted, setUncontrolledCompleted] = useState<Record<string, boolean>>({})

  const resolvedChecklist = useMemo(
    () =>
      checklist.map((item) => ({
        ...item,
        completed: onToggleChecklistItem
          ? item.completed
          : (uncontrolledCompleted[item.id] ?? item.completed),
      })),
    [checklist, onToggleChecklistItem, uncontrolledCompleted],
  )

  const completedCount = useMemo(
    () => resolvedChecklist.filter((item) => item.completed).length,
    [resolvedChecklist],
  )

  const allCompleted =
    resolvedChecklist.length > 0 && completedCount === resolvedChecklist.length

  const handleToggle = (id: string, nextCompleted: boolean) => {
    if (onToggleChecklistItem) {
      onToggleChecklistItem(id, nextCompleted)
      return
    }
    setUncontrolledCompleted((prev) => ({ ...prev, [id]: nextCompleted }))
  }

  return (
    <Region aria-label={title} className={cn('w-full', className)}>
      <Stack space={5}>
        <Inline space={4} verticalSpace={3} align="end" className="justify-between">
          <Stack space={1}>
            <Inline space={2} align="center">
              <Heading level={2} className="text-xl font-semibold text-am-foreground">
                {title}
              </Heading>
              <Badge tone="primary">Competence {competence}</Badge>
            </Inline>
            {subtitle ? (
              <Text variant="body-small" className="text-am-muted">
                {subtitle}
              </Text>
            ) : null}
          </Stack>

          <Badge tone={allCompleted ? 'success' : 'neutral'}>
            <Inline space={1.5} align="center">
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
              <Span>
                {completedCount} of {resolvedChecklist.length} items completed
              </Span>
            </Inline>
          </Badge>
        </Inline>

        <Grid columns={{ mobile: 1, desktop: 12 }} space={5}>
          <Box className="lg:col-span-7">
            <Card className="h-full">
              <Card.Content className="flex flex-col gap-5 p-5">
                <Stack space={3}>
                  <Inline space={2} align="center" className="justify-between">
                    <Heading level={3} className="text-base font-semibold text-am-foreground">
                      Competence Checklist
                    </Heading>
                    <Text variant="caption" className="text-am-muted">
                      Verify each category before closing
                    </Text>
                  </Inline>

                  <List className="flex flex-col gap-2.5">
                    {resolvedChecklist.map((item) => {
                      const categoryInfo = documentCategoryMeta[item.category]
                      return (
                        <ListItem
                          key={item.id}
                          className="rounded-am-md border border-am-border bg-am-surface-muted px-3.5 py-2.5"
                        >
                          <Inline space={3} align="start" className="justify-between">
                            <Box className="min-w-0 flex-1">
                              <Checkbox
                                label={
                                  <Inline space={2} align="center">
                                    <Span
                                      className={cn(
                                        'font-medium',
                                        item.completed && 'text-am-muted line-through',
                                      )}
                                    >
                                      {item.label}
                                    </Span>
                                    {item.required ? (
                                      <Badge tone="neutral">Required</Badge>
                                    ) : null}
                                  </Inline>
                                }
                                hint={item.description}
                                checked={item.completed}
                                onChange={(event) =>
                                  handleToggle(item.id, event.target.checked)
                                }
                              />
                            </Box>
                            <Badge tone={categoryInfo.tone}>{categoryInfo.label}</Badge>
                          </Inline>
                        </ListItem>
                      )
                    })}
                  </List>
                </Stack>

                <Box className="border-t border-am-border pt-4">
                  <FileUpload
                    label="Batch document upload"
                    hint="Accepted formats: PDF, XML, OFX, CSV, XLS/XLSX, and receipt images."
                    accept={accept}
                    multiple
                    maxSizeBytes={maxSizeBytes}
                    maxFiles={maxFiles}
                    files={files}
                    defaultFiles={defaultFiles}
                    onFilesChange={onFilesChange}
                    onReject={onReject}
                    dropzoneTitle="Drop monthly documents here"
                    dropzoneDescription="Upload bank statements, invoices, and timesheets together."
                    browseLabel="Select files"
                  />
                </Box>

                {onSubmitBatch ? (
                  <Inline className="justify-end border-t border-am-border pt-4">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={onSubmitBatch}
                      startIcon={<Send aria-hidden="true" className="size-4" />}
                    >
                      {submitLabel}
                    </Button>
                  </Inline>
                ) : null}
              </Card.Content>
            </Card>
          </Box>

          <Box className="lg:col-span-5">
            <Card className="h-full">
              <Card.Content className="flex flex-col gap-4 p-5">
                <Inline space={2} align="center">
                  <FolderUp aria-hidden="true" className="size-4 text-am-primary" />
                  <Heading level={3} className="text-base font-semibold text-am-foreground">
                    Accounting Close Timeline
                  </Heading>
                </Inline>

                <Timeline
                  items={timelineItems}
                  ariaLabel={`Accounting close timeline for ${competence}`}
                />
              </Card.Content>
            </Card>
          </Box>
        </Grid>
      </Stack>
    </Region>
  )
}
