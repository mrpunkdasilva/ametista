import { AlertTriangle, CheckCircle2, Eye, Footprints, PenTool, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '../../components/alert/alert'
import { Badge } from '../../components/badge/badge'
import { Button } from '../../components/button/button'
import { Card } from '../../components/card/card'
import { Checkbox } from '../../components/checkbox/checkbox'
import { Divider } from '../../components/divider/divider'
import { FileUpload, type UploadedFileItem } from '../../components/file-upload/file-upload'
import { Input } from '../../components/input/input'
import { Select, type SelectOption } from '../../components/select/select'
import { Tabs } from '../../components/tabs/tabs'
import { Textarea } from '../../components/textarea/textarea'
import { Timeline, type TimelineItem } from '../../components/timeline/timeline'
import { cn } from '../../lib/cn'
import { Box, Grid, Heading, Inline, Region, Stack, Text } from '../../primitives'

export interface AnamnesisSubmission {
  allergies: boolean
  pregnancyOrLactation: boolean
  isotretinoinOrAcids: boolean
  pacemaker: boolean
  recentSurgeries: boolean
  notes: string
  consentAccepted: boolean
  files: readonly UploadedFileItem[]
}

export interface LashMappingConfig {
  technique: string
  curl: string
  thickness: string
  style: string
  quadrantSizes: string
  daysSinceLastVisit: number
}

export interface TattooQuoteSubmission {
  style: string
  bodyPlacement: string
  estimatedSizeCm: string
  jewelryMaterial: string
  ageConsentAccepted: boolean
  referenceFiles: readonly UploadedFileItem[]
}

export interface PodologyTriageSubmission {
  complaints: readonly string[]
  regionNotes: string
}

export interface AestheticsClinicalProps {
  /** Procedure name for context (e.g. "Chemical Peeling", "Laser Hair Removal"). */
  procedureName?: string
  /** Pre-care & post-care instructions. */
  careInstructions?: readonly string[]
  /** Evolution timeline entries. */
  evolutionTimeline?: readonly TimelineItem[]
  /** Default active module tab. */
  defaultTab?: 'clinical' | 'lash-brow' | 'tattoo-piercing' | 'podology'
  /** Callback when clinical anamnesis is submitted. */
  onSubmitAnamnesis?: (data: AnamnesisSubmission) => void
  /** Callback when lash/brow mapping is saved. */
  onSaveLashMapping?: (data: LashMappingConfig) => void
  /** Callback when tattoo/piercing quote is requested. */
  onSubmitTattooQuote?: (data: TattooQuoteSubmission) => void
  /** Callback when podology triage is saved. */
  onSubmitPodologyTriage?: (data: PodologyTriageSubmission) => void
  className?: string
}

const LASH_TECHNIQUES: readonly SelectOption[] = [
  { label: 'Classic (1:1)', value: 'classic' },
  { label: 'Brazilian Volume', value: 'brazilian-volume' },
  { label: 'Russian Volume', value: 'russian-volume' },
  { label: 'Mega Volume', value: 'mega-volume' },
  { label: 'Lash Lifting', value: 'lash-lifting' },
  { label: 'Brow Lamination', value: 'brow-lamination' },
  { label: 'Henna Brow Design', value: 'henna-design' },
]

const LASH_CURLS: readonly SelectOption[] = [
  { label: 'J Curl (Natural)', value: 'J' },
  { label: 'B Curl (Soft lift)', value: 'B' },
  { label: 'C Curl (Classic curl)', value: 'C' },
  { label: 'CC Curl (Dramatic)', value: 'CC' },
  { label: 'D Curl (Maximum lift)', value: 'D' },
]

const LASH_STYLES: readonly SelectOption[] = [
  { label: 'Doll Eye', value: 'doll' },
  { label: 'Cat Eye', value: 'cat' },
  { label: 'Squirrel', value: 'squirrel' },
]

const TATTOO_STYLES: readonly SelectOption[] = [
  { label: 'Fine Line', value: 'fine-line' },
  { label: 'Blackwork', value: 'blackwork' },
  { label: 'Old School', value: 'old-school' },
  { label: 'Realism', value: 'realism' },
]

const JEWELRY_MATERIALS: readonly SelectOption[] = [
  { label: 'Implant-grade Titanium (ASTM F136)', value: 'titanium' },
  { label: '18k Solid Gold', value: 'gold' },
  { label: 'Not applicable (Tattoo only)', value: 'none' },
]

const PODOLOGY_COMPLAINTS = [
  'Ingrown nail',
  'Callus & hyperkeratosis',
  'Diabetic foot care',
  'Nail orthosis',
  'Laser therapy',
] as const

/**
 * Aesthetics clinical module with digital anamnesis, contraindication & pre/post-care alerts,
 * exam/photo FileUpload, consent acceptance, evolution Timeline, and specialized niche modules
 * (Lash & Brow Mapping, Tattoo/Piercing Custom Quote, Podology Triage).
 */
export function AestheticsClinical({
  procedureName = 'Facial Aesthetics & Laser',
  careInstructions = [
    'Avoid direct sun exposure for 48 hours before and after the session.',
    'Arrive with clean skin and no makeup or self-tanner.',
    'Apply broad-spectrum SPF 50+ daily.',
  ],
  evolutionTimeline = [
    {
      id: 's1',
      title: 'Session 1/6 completed',
      description: 'Initial skin assessment and baseline photos recorded.',
      timestamp: '21 days ago',
      status: 'completed',
    },
    {
      id: 's2',
      title: 'Session 2/6 completed',
      description: 'Good tolerance • Recommended return in 21 days.',
      timestamp: 'Today',
      status: 'current',
    },
    {
      id: 's3',
      title: 'Session 3/6 scheduled',
      description: 'Maintenance & reassessment checkpoint.',
      timestamp: 'In 21 days',
      status: 'upcoming',
    },
  ],
  defaultTab = 'clinical',
  onSubmitAnamnesis,
  onSaveLashMapping,
  onSubmitTattooQuote,
  onSubmitPodologyTriage,
  className,
}: AestheticsClinicalProps) {
  // Clinical Anamnesis state
  const [allergies, setAllergies] = useState(false)
  const [pregnancyOrLactation, setPregnancyOrLactation] = useState(false)
  const [isotretinoinOrAcids, setIsotretinoinOrAcids] = useState(false)
  const [pacemaker, setPacemaker] = useState(false)
  const [recentSurgeries, setRecentSurgeries] = useState(false)
  const [clinicalNotes, setClinicalNotes] = useState('')
  const [consentAccepted, setConsentAccepted] = useState(false)
  const [clinicalFiles, setClinicalFiles] = useState<UploadedFileItem[]>([])
  const [anamnesisSaved, setAnamnesisSaved] = useState(false)

  // Lash & Brow Mapping state
  const [lashTechnique, setLashTechnique] = useState('brazilian-volume')
  const [lashCurl, setLashCurl] = useState('CC')
  const [lashThickness, setLashThickness] = useState('0.07mm')
  const [lashStyle, setLashStyle] = useState('cat')
  const [quadrantSizes, setQuadrantSizes] = useState('8mm - 10mm - 12mm - 11mm')
  const [daysSinceLastVisit, setDaysSinceLastVisit] = useState('18')
  const [lashSaved, setLashSaved] = useState(false)

  // Tattoo & Piercing state
  const [tattooStyle, setTattooStyle] = useState('fine-line')
  const [bodyPlacement, setBodyPlacement] = useState('')
  const [estimatedSizeCm, setEstimatedSizeCm] = useState('')
  const [jewelryMaterial, setJewelryMaterial] = useState('titanium')
  const [ageConsentAccepted, setAgeConsentAccepted] = useState(false)
  const [tattooFiles, setTattooFiles] = useState<UploadedFileItem[]>([])
  const [tattooSubmitted, setTattooSubmitted] = useState(false)

  // Podology Triage state
  const [podologyComplaints, setPodologyComplaints] = useState<string[]>([])
  const [podologyNotes, setPodologyNotes] = useState('')
  const [podologySaved, setPodologySaved] = useState(false)

  const hasContraindication =
    pregnancyOrLactation || isotretinoinOrAcids || pacemaker || recentSurgeries

  const parsedDays = Number.parseInt(daysSinceLastVisit, 10)
  const maintenanceEligible = !Number.isNaN(parsedDays) && parsedDays <= 21

  const toggleComplaint = (complaint: string, checked: boolean) => {
    setPodologyComplaints((prev) =>
      checked ? [...prev, complaint] : prev.filter((item) => item !== complaint),
    )
  }

  return (
    <Region aria-label="Aesthetics clinical and niche modules" className={cn('w-full', className)}>
      <Card variant="elevated">
        <Card.Content className="p-5 sm:p-6">
          <Tabs
            label="Clinical and specialty modules"
            defaultValue={defaultTab}
            items={[
              {
                value: 'clinical',
                label: 'Anamnesis & Evolution',
                content: (
                  <Stack space={5} className="pt-5">
                    <Stack space={1}>
                      <Heading level={2} className="text-lg font-semibold text-am-foreground">
                        Digital Anamnesis — {procedureName}
                      </Heading>
                      <Text variant="body-small" color="muted">
                        Complete your health screening before the session for safe protocol customization.
                      </Text>
                    </Stack>

                    {hasContraindication ? (
                      <Alert
                        tone="warning"
                        title="Potential contraindication flagged"
                      >
                        One or more clinical factors require specialist review before starting the procedure.
                      </Alert>
                    ) : null}

                    <Grid columns={{ mobile: 1, tablet: 2 }} space={3}>
                      <Checkbox
                        label="Known allergies (topical anesthetics, latex, acids)"
                        checked={allergies}
                        onChange={(e) => setAllergies(e.target.checked)}
                      />
                      <Checkbox
                        label="Pregnancy or lactation"
                        checked={pregnancyOrLactation}
                        onChange={(e) => setPregnancyOrLactation(e.target.checked)}
                      />
                      <Checkbox
                        label="Recent isotretinoin or retinoid acid use"
                        checked={isotretinoinOrAcids}
                        onChange={(e) => setIsotretinoinOrAcids(e.target.checked)}
                      />
                      <Checkbox
                        label="Pacemaker or metallic implants"
                        checked={pacemaker}
                        onChange={(e) => setPacemaker(e.target.checked)}
                      />
                      <Checkbox
                        label="Recent surgeries (last 90 days)"
                        checked={recentSurgeries}
                        onChange={(e) => setRecentSurgeries(e.target.checked)}
                      />
                    </Grid>

                    <Textarea
                      label="Medications & clinical history notes"
                      placeholder="List current medications, skin sensitivities, or prior aesthetic procedures..."
                      value={clinicalNotes}
                      onChange={(e) => setClinicalNotes(e.target.value)}
                    />

                    <FileUpload
                      label="Upload prior exams or baseline photos"
                      accept="image/*,.pdf"
                      multiple
                      files={clinicalFiles}
                      onFilesChange={setClinicalFiles}
                      hint="Optional: attach dermatology reports or before photos."
                    />

                    <Alert
                      tone="info"
                      title="Pre & Post-Procedure Care"
                    >
                      {careInstructions.join(' • ')}
                    </Alert>

                    <Checkbox
                      label="I confirm that the health information provided is accurate and accept the informed consent term."
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                    />

                    <Inline className="w-full justify-end">
                      <Button
                        variant="primary"
                        disabled={!consentAccepted}
                        onClick={() => {
                          onSubmitAnamnesis?.({
                            allergies,
                            pregnancyOrLactation,
                            isotretinoinOrAcids,
                            pacemaker,
                            recentSurgeries,
                            notes: clinicalNotes,
                            consentAccepted,
                            files: clinicalFiles,
                          })
                          setAnamnesisSaved(true)
                        }}
                        startIcon={<ShieldCheck aria-hidden="true" className="size-4" />}
                      >
                        Save Clinical Record
                      </Button>
                    </Inline>

                    {anamnesisSaved ? (
                      <Alert
                        tone="success"
                        title="Anamnesis & consent recorded"
                      >
                        Your specialist will review your clinical screening prior to the session.
                      </Alert>
                    ) : null}

                    <Divider />

                    <Stack space={3}>
                      <Heading level={3} className="text-base font-semibold text-am-foreground">
                        Evolution &amp; Return Timeline
                      </Heading>
                      <Timeline items={evolutionTimeline} variant="default" />
                    </Stack>
                  </Stack>
                ),
              },
              {
                value: 'lash-brow',
                label: 'Lash & Brow Mapping',
                content: (
                  <Stack space={5} className="pt-5">
                    <Inline space={2} align="center">
                      <Eye aria-hidden="true" className="size-5 text-am-primary" />
                      <Heading level={2} className="text-lg font-semibold text-am-foreground">
                        Lash &amp; Brow Design Mapping
                      </Heading>
                    </Inline>

                    <Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={4}>
                      <Select
                        label="Technique"
                        options={LASH_TECHNIQUES}
                        value={lashTechnique}
                        onValueChange={(val) => setLashTechnique(val ?? 'brazilian-volume')}
                      />
                      <Select
                        label="Curl"
                        options={LASH_CURLS}
                        value={lashCurl}
                        onValueChange={(val) => setLashCurl(val ?? 'CC')}
                      />
                      <Select
                        label="Mapping style"
                        options={LASH_STYLES}
                        value={lashStyle}
                        onValueChange={(val) => setLashStyle(val ?? 'cat')}
                      />
                      <Input
                        label="Thickness"
                        value={lashThickness}
                        onChange={(e) => setLashThickness(e.target.value)}
                      />
                      <Input
                        label="Quadrant lengths"
                        value={quadrantSizes}
                        onChange={(e) => setQuadrantSizes(e.target.value)}
                      />
                      <Input
                        label="Days since last application"
                        type="number"
                        min={0}
                        value={daysSinceLastVisit}
                        onChange={(e) => setDaysSinceLastVisit(e.target.value)}
                      />
                    </Grid>

                    <Box className="flex flex-wrap items-center justify-between gap-3 rounded-am-md border border-am-border bg-am-surface-muted p-4">
                      <Stack space={0.5}>
                        <Text variant="body-small" className="font-semibold text-am-foreground">
                          15–21 Day Maintenance Eligibility
                        </Text>
                        <Text variant="caption" color="muted">
                          {maintenanceEligible
                            ? `Eligible for infill maintenance (${parsedDays} days since last visit).`
                            : `Exceeds 21-day window (${Number.isNaN(parsedDays) ? 0 : parsedDays} days) — full set recommended.`}
                        </Text>
                      </Stack>
                      <Badge
                        tone={maintenanceEligible ? 'success' : 'warning'}
                        appearance="solid"
                      >
                        {maintenanceEligible ? 'Maintenance Eligible' : 'Full Set Required'}
                      </Badge>
                    </Box>

                    <Alert
                      tone="info"
                      title="Retention Care Guide"
                    >
                      Keep lashes dry for the first 24 hours, avoid oil-based or biphasic makeup removers, and brush gently daily.
                    </Alert>

                    <Inline className="w-full justify-end">
                      <Button
                        variant="primary"
                        onClick={() => {
                          onSaveLashMapping?.({
                            technique: lashTechnique,
                            curl: lashCurl,
                            thickness: lashThickness,
                            style: lashStyle,
                            quadrantSizes,
                            daysSinceLastVisit: Number.isNaN(parsedDays) ? 0 : parsedDays,
                          })
                          setLashSaved(true)
                        }}
                      >
                        Save Mapping Sheet
                      </Button>
                    </Inline>

                    {lashSaved ? (
                      <Alert
                        tone="success"
                        title="Mapping sheet saved"
                      >
                        {`Curl ${lashCurl} • ${lashThickness} • ${quadrantSizes}`}
                      </Alert>
                    ) : null}
                  </Stack>
                ),
              },
              {
                value: 'tattoo-piercing',
                label: 'Tattoo & Piercing Quote',
                content: (
                  <Stack space={5} className="pt-5">
                    <Inline space={2} align="center">
                      <PenTool aria-hidden="true" className="size-5 text-am-primary" />
                      <Heading level={2} className="text-lg font-semibold text-am-foreground">
                        Custom Tattoo &amp; Piercing Quote
                      </Heading>
                    </Inline>

                    <Grid columns={{ mobile: 1, tablet: 2 }} space={4}>
                      <Select
                        label="Style"
                        options={TATTOO_STYLES}
                        value={tattooStyle}
                        onValueChange={(val) => setTattooStyle(val ?? 'fine-line')}
                      />
                      <Select
                        label="Jewelry material (Piercing)"
                        options={JEWELRY_MATERIALS}
                        value={jewelryMaterial}
                        onValueChange={(val) => setJewelryMaterial(val ?? 'titanium')}
                      />
                      <Input
                        label="Body placement"
                        placeholder="e.g. Inner forearm, helix, collarbone"
                        value={bodyPlacement}
                        onChange={(e) => setBodyPlacement(e.target.value)}
                      />
                      <Input
                        label="Estimated size (cm)"
                        placeholder="e.g. 8cm x 5cm"
                        value={estimatedSizeCm}
                        onChange={(e) => setEstimatedSizeCm(e.target.value)}
                      />
                    </Grid>

                    <FileUpload
                      label="Reference images"
                      accept="image/*"
                      multiple
                      files={tattooFiles}
                      onFilesChange={setTattooFiles}
                      hint="Attach visual references or placement photos."
                    />

                    <Checkbox
                      label="I confirm I am 18+ (or have legal guardian authorization) and acknowledge healing care guidelines."
                      checked={ageConsentAccepted}
                      onChange={(e) => setAgeConsentAccepted(e.target.checked)}
                    />

                    <Inline className="w-full justify-end">
                      <Button
                        variant="primary"
                        disabled={!bodyPlacement.trim() || !ageConsentAccepted}
                        onClick={() => {
                          onSubmitTattooQuote?.({
                            style: tattooStyle,
                            bodyPlacement,
                            estimatedSizeCm,
                            jewelryMaterial,
                            ageConsentAccepted,
                            referenceFiles: tattooFiles,
                          })
                          setTattooSubmitted(true)
                        }}
                      >
                        Request Custom Quote
                      </Button>
                    </Inline>

                    {tattooSubmitted ? (
                      <Alert
                        tone="success"
                        title="Quote request sent"
                      >
                        Our studio artist will reply with an estimate and session duration.
                      </Alert>
                    ) : null}
                  </Stack>
                ),
              },
              {
                value: 'podology',
                label: 'Podology Triage',
                content: (
                  <Stack space={5} className="pt-5">
                    <Inline space={2} align="center">
                      <Footprints aria-hidden="true" className="size-5 text-am-primary" />
                      <Heading level={2} className="text-lg font-semibold text-am-foreground">
                        Podology &amp; Foot Health Triage
                      </Heading>
                    </Inline>

                    <Stack space={2}>
                      <Text variant="body-small" className="font-medium text-am-foreground">
                        Select primary complaints or treatments
                      </Text>
                      <Grid columns={{ mobile: 1, tablet: 2 }} space={2.5}>
                        {PODOLOGY_COMPLAINTS.map((complaint) => (
                          <Checkbox
                            key={complaint}
                            label={complaint}
                            checked={podologyComplaints.includes(complaint)}
                            onChange={(e) =>
                              toggleComplaint(complaint, e.target.checked)
                            }
                          />
                        ))}
                      </Grid>
                    </Stack>

                    <Textarea
                      label="Foot region & sensitivity notes"
                      placeholder="Specify left/right foot, hallux, plantar region, or diabetic care notes..."
                      value={podologyNotes}
                      onChange={(e) => setPodologyNotes(e.target.value)}
                    />

                    <Alert
                      tone="info"
                      title="Preventive Monthly Return"
                    >
                      Podology maintenance is recommended every 30 days to prevent recurrence.
                    </Alert>

                    <Inline className="w-full justify-end">
                      <Button
                        variant="primary"
                        disabled={podologyComplaints.length === 0}
                        onClick={() => {
                          onSubmitPodologyTriage?.({
                            complaints: podologyComplaints,
                            regionNotes: podologyNotes,
                          })
                          setPodologySaved(true)
                        }}
                        startIcon={
                          podologyComplaints.includes('Diabetic foot care') ? (
                            <AlertTriangle aria-hidden="true" className="size-4" />
                          ) : (
                            <CheckCircle2 aria-hidden="true" className="size-4" />
                          )
                        }
                      >
                        Save Podology Triage
                      </Button>
                    </Inline>

                    {podologySaved ? (
                      <Alert
                        tone="success"
                        title="Podology triage recorded"
                      >
                        {`Selected focus: ${podologyComplaints.join(', ')}`}
                      </Alert>
                    ) : null}
                  </Stack>
                ),
              },
            ]}
          />
        </Card.Content>
      </Card>
    </Region>
  )
}
