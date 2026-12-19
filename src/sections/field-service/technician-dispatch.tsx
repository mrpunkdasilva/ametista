import { useMemo, useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { EmptyState } from '../../components/empty-state/empty-state'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import {
  CheckCircleIcon,
  ClockIcon,
  FileSignatureIcon,
  MapPinIcon,
  TruckIcon,
  UserIcon,
} from '../../components/icon'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Textarea } from '../../components/textarea/textarea'
import { cn } from '../../lib/cn'
import { Article, Box, Grid, Heading, Inline, Region, Stack, Text } from '../../primitives'

export type DispatchStatus = 'scheduled' | 'en-route' | 'on-site' | 'completed'

export interface ClosingChecklist {
  verifiedEquipment: boolean
  testedOperation: boolean
  cleanedArea: boolean
  photos: UploadedFileItem[]
  clientSignature: string
  notes?: string
}

export interface DispatchVisit {
  id: string
  osNumber: string
  technicianId: string
  technicianName: string
  neighborhood: string
  address: string
  timeWindow: string
  customerName: string
  equipmentLabel: string
  status: DispatchStatus
  closingChecklist?: ClosingChecklist
}

export interface TechnicianDispatchBoardProps {
  dateLabel?: string
  visits: readonly DispatchVisit[]
  onStatusChange?: (visitId: string, nextStatus: DispatchStatus) => void
  onCompleteVisit?: (visitId: string, checklist: ClosingChecklist) => void
  className?: string
}

const STATUS_META: Record<
  DispatchStatus,
  {
    label: string
    tone: 'neutral' | 'warning' | 'primary' | 'success'
    nextStatus?: DispatchStatus
    nextActionLabel?: string
  }
> = {
  scheduled: {
    label: 'Scheduled',
    tone: 'neutral',
    nextStatus: 'en-route',
    nextActionLabel: 'Start route',
  },
  'en-route': {
    label: 'En Route',
    tone: 'warning',
    nextStatus: 'on-site',
    nextActionLabel: 'Arrived on site',
  },
  'on-site': {
    label: 'On Site',
    tone: 'primary',
    nextStatus: 'completed',
    nextActionLabel: 'Complete visit',
  },
  completed: {
    label: 'Completed',
    tone: 'success',
  },
}

interface DraftChecklistState {
  verifiedEquipment: boolean
  testedOperation: boolean
  cleanedArea: boolean
  photos: UploadedFileItem[]
  clientSignature: string
  notes: string
  error: string | null
}

const INITIAL_DRAFT_CHECKLIST: DraftChecklistState = {
  verifiedEquipment: false,
  testedOperation: false,
  cleanedArea: false,
  photos: [],
  clientSignature: '',
  notes: '',
  error: null,
}

/**
 * Daily field technician dispatch board grouped by technician and neighborhood
 * with status transitions (Scheduled -> En Route -> On Site -> Completed)
 * and a closing checklist requiring photo evidence and client signature.
 */
export function TechnicianDispatchBoard({
  dateLabel = 'Today',
  visits: initialVisits,
  onStatusChange,
  onCompleteVisit,
  className,
}: TechnicianDispatchBoardProps) {
  const [visits, setVisits] = useState<DispatchVisit[]>([...initialVisits])
  const [selectedTechnician, setSelectedTechnician] = useState<string>('all')
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('all')
  const [activeClosingVisitId, setActiveClosingVisitId] = useState<string | null>(null)
  const [draftChecklist, setDraftChecklist] =
    useState<DraftChecklistState>(INITIAL_DRAFT_CHECKLIST)

  const technicianOptions: SelectOption[] = useMemo(() => {
    const unique = new Map<string, string>()
    for (const v of visits) {
      unique.set(v.technicianId, v.technicianName)
    }
    return [
      { label: 'All technicians', value: 'all' },
      ...Array.from(unique.entries()).map(([value, label]) => ({ value, label })),
    ]
  }, [visits])

  const neighborhoodOptions: SelectOption[] = useMemo(() => {
    const unique = Array.from(new Set(visits.map((v) => v.neighborhood)))
    return [
      { label: 'All neighborhoods', value: 'all' },
      ...unique.map((n) => ({ value: n, label: n })),
    ]
  }, [visits])

  const filteredVisits = useMemo(
    () =>
      visits.filter((visit) => {
        if (selectedTechnician !== 'all' && visit.technicianId !== selectedTechnician) {
          return false
        }
        if (selectedNeighborhood !== 'all' && visit.neighborhood !== selectedNeighborhood) {
          return false
        }
        return true
      }),
    [visits, selectedTechnician, selectedNeighborhood],
  )

  const statusCounts = useMemo(() => {
    const counts: Record<DispatchStatus, number> = {
      scheduled: 0,
      'en-route': 0,
      'on-site': 0,
      completed: 0,
    }
    for (const visit of filteredVisits) {
      counts[visit.status] += 1
    }
    return counts
  }, [filteredVisits])

  const handleAdvanceStatus = (visit: DispatchVisit) => {
    const meta = STATUS_META[visit.status]
    if (!meta.nextStatus) return

    if (visit.status === 'on-site') {
      setActiveClosingVisitId(visit.id)
      setDraftChecklist(INITIAL_DRAFT_CHECKLIST)
      return
    }

    const nextStatus = meta.nextStatus
    setVisits((prev) =>
      prev.map((item) => (item.id === visit.id ? { ...item, status: nextStatus } : item)),
    )
    onStatusChange?.(visit.id, nextStatus)
  }

  const handleConfirmCompletion = (visitId: string) => {
    if (
      !draftChecklist.verifiedEquipment ||
      !draftChecklist.testedOperation ||
      !draftChecklist.cleanedArea
    ) {
      setDraftChecklist((prev) => ({
        ...prev,
        error: 'Complete all verification checklist items before closing.',
      }))
      return
    }
    if (draftChecklist.photos.length === 0) {
      setDraftChecklist((prev) => ({
        ...prev,
        error: 'Attach at least one completion photo.',
      }))
      return
    }
    if (!draftChecklist.clientSignature.trim()) {
      setDraftChecklist((prev) => ({
        ...prev,
        error: 'Client signature is required to close the visit.',
      }))
      return
    }

    const checklist: ClosingChecklist = {
      verifiedEquipment: draftChecklist.verifiedEquipment,
      testedOperation: draftChecklist.testedOperation,
      cleanedArea: draftChecklist.cleanedArea,
      photos: draftChecklist.photos,
      clientSignature: draftChecklist.clientSignature.trim(),
      notes: draftChecklist.notes.trim() || undefined,
    }

    setVisits((prev) =>
      prev.map((item) =>
        item.id === visitId
          ? { ...item, status: 'completed', closingChecklist: checklist }
          : item,
      ),
    )
    setActiveClosingVisitId(null)
    setDraftChecklist(INITIAL_DRAFT_CHECKLIST)
    onStatusChange?.(visitId, 'completed')
    onCompleteVisit?.(visitId, checklist)
  }

  return (
    <Region aria-label="Technician dispatch board" className={cn('w-full', className)}>
      <Stack space={6}>
        <Card>
          <Card.Content className="p-6">
            <Stack space={4}>
              <Inline align="center" wrap className="justify-between">
                <Stack space={1}>
                  <Inline space={2} align="center">
                    <TruckIcon size="md" className="text-am-primary" aria-hidden="true" />
                    <Heading level={2} className="text-xl font-semibold">
                      Field Technician Dispatch &mdash; {dateLabel}
                    </Heading>
                  </Inline>
                  <Text variant="body-small" color="muted">
                    Track daily visits by technician and neighborhood, advance field status, and
                    collect closing evidence.
                  </Text>
                </Stack>

                <Inline space={2} wrap>
                  <Badge tone="neutral">Scheduled: {statusCounts.scheduled}</Badge>
                  <Badge tone="warning">En Route: {statusCounts['en-route']}</Badge>
                  <Badge tone="primary">On Site: {statusCounts['on-site']}</Badge>
                  <Badge tone="success">Completed: {statusCounts.completed}</Badge>
                </Inline>
              </Inline>

              <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                <Select
                  label="Filter by technician"
                  options={technicianOptions}
                  value={selectedTechnician}
                  onValueChange={(val) => setSelectedTechnician(val ?? 'all')}
                />
                <Select
                  label="Filter by neighborhood"
                  options={neighborhoodOptions}
                  value={selectedNeighborhood}
                  onValueChange={(val) => setSelectedNeighborhood(val ?? 'all')}
                />
              </Grid>
            </Stack>
          </Card.Content>
        </Card>

        {filteredVisits.length === 0 ? (
          <EmptyState
            title="No visits match the selected filters"
            description="Adjust the technician or neighborhood filter to view scheduled field visits."
          />
        ) : (
          <Grid columns={{ mobile: 1, desktop: 2 }} space={4}>
            {filteredVisits.map((visit) => {
              const meta = STATUS_META[visit.status]
              const isClosing = activeClosingVisitId === visit.id

              return (
                <Article key={visit.id} aria-label={`Visit ${visit.osNumber}`}>
                  <Card>
                    <Card.Content className="p-6">
                      <Stack space={4}>
                        <Inline align="start" wrap className="justify-between">
                          <Stack space={1}>
                            <Inline space={2} align="center">
                              <Heading level={3} className="text-base font-semibold">
                                {visit.osNumber}
                              </Heading>
                              <Badge tone={meta.tone}>{meta.label}</Badge>
                            </Inline>
                            <Text variant="body-small" className="font-medium">
                              {visit.customerName} &bull; {visit.equipmentLabel}
                            </Text>
                          </Stack>

                          <Inline space={1} align="center">
                            <ClockIcon size="xs" aria-hidden="true" />
                            <Text variant="caption" color="muted">
                              {visit.timeWindow}
                            </Text>
                          </Inline>
                        </Inline>

                        <Stack space={1}>
                          <Inline space={2} align="center">
                            <UserIcon size="xs" aria-hidden="true" />
                            <Text variant="body-small" color="muted">
                              Technician: {visit.technicianName}
                            </Text>
                          </Inline>
                          <Inline space={2} align="center">
                            <MapPinIcon size="xs" aria-hidden="true" />
                            <Text variant="body-small" color="muted">
                              {visit.neighborhood} &mdash; {visit.address}
                            </Text>
                          </Inline>
                        </Stack>

                        {visit.status === 'completed' && visit.closingChecklist && (
                          <Alert tone="success" title="Visit closed">
                            Signed by {visit.closingChecklist.clientSignature} &bull;{' '}
                            {visit.closingChecklist.photos.length} photo(s) attached.
                          </Alert>
                        )}

                        {meta.nextActionLabel && !isClosing && (
                          <Inline className="justify-end">
                            <Button
                              type="button"
                              size="sm"
                              variant={visit.status === 'on-site' ? 'primary' : 'secondary'}
                              onClick={() => handleAdvanceStatus(visit)}
                            >
                              {meta.nextActionLabel}
                            </Button>
                          </Inline>
                        )}

                        {isClosing && (
                          <Box background="muted" padding={4} radius="md" border>
                            <Stack space={4}>
                              <Inline space={2} align="center">
                                <FileSignatureIcon
                                  size="sm"
                                  className="text-am-primary"
                                  aria-hidden="true"
                                />
                                <Heading level={4} className="text-sm font-semibold">
                                  Closing Checklist
                                </Heading>
                              </Inline>

                              {draftChecklist.error && (
                                <Alert tone="danger" title="Checklist incomplete">
                                  {draftChecklist.error}
                                </Alert>
                              )}

                              <Stack space={2}>
                                <Checkbox
                                  label="Equipment serial & condition verified"
                                  checked={draftChecklist.verifiedEquipment}
                                  onChange={(e) =>
                                    setDraftChecklist((prev) => ({
                                      ...prev,
                                      verifiedEquipment: e.target.checked,
                                    }))
                                  }
                                />
                                <Checkbox
                                  label="Full operation tested with client"
                                  checked={draftChecklist.testedOperation}
                                  onChange={(e) =>
                                    setDraftChecklist((prev) => ({
                                      ...prev,
                                      testedOperation: e.target.checked,
                                    }))
                                  }
                                />
                                <Checkbox
                                  label="Work area cleaned and secured"
                                  checked={draftChecklist.cleanedArea}
                                  onChange={(e) =>
                                    setDraftChecklist((prev) => ({
                                      ...prev,
                                      cleanedArea: e.target.checked,
                                    }))
                                  }
                                />
                              </Stack>

                              <FileUpload
                                label="Completion photo evidence"
                                accept="image/*"
                                multiple
                                maxFiles={3}
                                files={draftChecklist.photos}
                                onFilesChange={(photos) =>
                                  setDraftChecklist((prev) => ({ ...prev, photos }))
                                }
                                dropzoneTitle="Upload after-service photo"
                                dropzoneDescription="Required to close the visit"
                              />

                              <Input
                                label="Client signature (full name)"
                                placeholder="Type client full name to sign"
                                required
                                value={draftChecklist.clientSignature}
                                onChange={(e) =>
                                  setDraftChecklist((prev) => ({
                                    ...prev,
                                    clientSignature: e.target.value,
                                  }))
                                }
                              />

                              <Textarea
                                label="Closing notes (optional)"
                                placeholder="Parts replaced or follow-up recommendations..."
                                rows={2}
                                value={draftChecklist.notes}
                                onChange={(e) =>
                                  setDraftChecklist((prev) => ({
                                    ...prev,
                                    notes: e.target.value,
                                  }))
                                }
                              />

                              <Inline space={2} className="justify-end">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="tertiary"
                                  onClick={() => setActiveClosingVisitId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="primary"
                                  onClick={() => handleConfirmCompletion(visit.id)}
                                >
                                  <CheckCircleIcon size="sm" aria-hidden="true" />
                                  Confirm completion
                                </Button>
                              </Inline>
                            </Stack>
                          </Box>
                        )}
                      </Stack>
                    </Card.Content>
                  </Card>
                </Article>
              )
            })}
          </Grid>
        )}
      </Stack>
    </Region>
  )
}
