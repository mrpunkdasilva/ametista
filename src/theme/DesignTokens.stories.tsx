import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'
import { Badge } from '../components/badge/badge'
import { Button } from '../components/button/button'
import { CopyButton } from '../components/copy-button/copy-button'
import { Tabs } from '../components/tabs/tabs'
import { Box, Grid, Heading, Inline, Region, Span, Stack, Text } from '../primitives'
import { ThemeProvider } from './ThemeProvider'
import {
  exportFigmaVariablesJson,
  exportTokensAsCss,
  exportTokensAsJson,
  getSkinTokens,
} from './export-tokens'
import { skinLabels, skins, type Skin } from './skins'
import type { ThemeTokens } from './tokens'

interface SwatchDefinition {
  key: keyof ThemeTokens
  cssVar: string
  label: string
}

const COLOR_SWATCHES: SwatchDefinition[] = [
  { key: 'background', cssVar: '--am-color-background', label: 'Background' },
  { key: 'surface', cssVar: '--am-color-surface', label: 'Surface' },
  { key: 'surfaceMuted', cssVar: '--am-color-surface-muted', label: 'Surface Muted' },
  { key: 'foreground', cssVar: '--am-color-foreground', label: 'Foreground' },
  { key: 'muted', cssVar: '--am-color-muted', label: 'Muted Text' },
  { key: 'border', cssVar: '--am-color-border', label: 'Border' },
  { key: 'primary', cssVar: '--am-color-primary', label: 'Primary' },
  { key: 'primaryHover', cssVar: '--am-color-primary-hover', label: 'Primary Hover' },
  { key: 'primaryActive', cssVar: '--am-color-primary-active', label: 'Primary Active' },
  { key: 'primaryFg', cssVar: '--am-color-primary-fg', label: 'Primary Foreground' },
  { key: 'secondary', cssVar: '--am-color-secondary', label: 'Secondary' },
  { key: 'secondaryFg', cssVar: '--am-color-secondary-fg', label: 'Secondary Foreground' },
  { key: 'success', cssVar: '--am-color-success', label: 'Success' },
  { key: 'warning', cssVar: '--am-color-warning', label: 'Warning' },
  { key: 'danger', cssVar: '--am-color-danger', label: 'Danger' },
  { key: 'focus', cssVar: '--am-color-focus', label: 'Focus Ring' },
]

const RADIUS_TOKENS = [
  { name: 'sm', cssVar: '--am-radius-sm', value: '0.375rem (6px)', className: 'rounded-am-sm' },
  { name: 'md', cssVar: '--am-radius-md', value: '0.625rem (10px)', className: 'rounded-am-md' },
  { name: 'lg', cssVar: '--am-radius-lg', value: '1rem (16px)', className: 'rounded-am-lg' },
  { name: 'full', cssVar: '--am-radius-full', value: '9999px', className: 'rounded-am-full' },
] as const

const SPACING_SCALE = [
  { token: '1', px: '4px', rem: '0.25rem', widthClass: 'w-1' },
  { token: '2', px: '8px', rem: '0.5rem', widthClass: 'w-2' },
  { token: '3', px: '12px', rem: '0.75rem', widthClass: 'w-3' },
  { token: '4', px: '16px', rem: '1rem', widthClass: 'w-4' },
  { token: '6', px: '24px', rem: '1.5rem', widthClass: 'w-6' },
  { token: '8', px: '32px', rem: '2rem', widthClass: 'w-8' },
  { token: '12', px: '48px', rem: '3rem', widthClass: 'w-12' },
  { token: '16', px: '64px', rem: '4rem', widthClass: 'w-16' },
] as const

function CodeExportBlock({
  code,
  copyLabel,
}: {
  code: string
  copyLabel: string
}) {
  return (
    <Stack space={3}>
      <Inline space={2} align="center" className="justify-between">
        <Text variant="body-small" color="muted">
          {copyLabel}
        </Text>
        <CopyButton value={code} label="Copy" copiedLabel="Copied" />
      </Inline>
      <pre className="max-h-96 overflow-auto rounded-am-md border border-am-border bg-am-surface-muted p-4 font-mono text-xs leading-5 text-am-foreground">
        <code>{code}</code>
      </pre>
    </Stack>
  )
}

function DesignTokensExplorer() {
  const [selectedSkin, setSelectedSkin] = useState<Skin>('ametista')

  const resolvedTokens = useMemo(() => getSkinTokens(selectedSkin), [selectedSkin])
  const jsonExport = useMemo(() => exportTokensAsJson(selectedSkin), [selectedSkin])
  const cssExport = useMemo(() => exportTokensAsCss(selectedSkin), [selectedSkin])
  const figmaExport = useMemo(() => exportFigmaVariablesJson(selectedSkin), [selectedSkin])

  return (
    <ThemeProvider skin={selectedSkin} className="min-h-screen p-6">
      <Stack space={8} className="mx-auto max-w-6xl">
        <Region aria-labelledby="tokens-explorer-title">
          <Stack space={4}>
            <Inline space={3} align="center" className="justify-between">
              <Stack space={1}>
                <Heading id="tokens-explorer-title" level={2} variant="title-2">
                  Design Tokens Explorer
                </Heading>
                <Text variant="body-small" color="muted">
                  Inspect semantic colors, border radii, spacing scale, and export tokens as JSON,
                  CSS custom properties, or Figma Variables.
                </Text>
              </Stack>
              <Badge tone="primary">{skinLabels[selectedSkin]}</Badge>
            </Inline>

            <Inline space={2} aria-label="Select skin">
              {skins.map((skin) => (
                <Button
                  key={skin}
                  size="sm"
                  variant={selectedSkin === skin ? 'primary' : 'secondary'}
                  aria-pressed={selectedSkin === skin}
                  onClick={() => setSelectedSkin(skin)}
                >
                  {skinLabels[skin]}
                </Button>
              ))}
            </Inline>
          </Stack>
        </Region>

        <Region aria-labelledby="tokens-colors-title">
          <Stack space={4}>
            <Heading id="tokens-colors-title" level={3} variant="title-3">
              Color Tokens
            </Heading>
            <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={3}>
              {COLOR_SWATCHES.map((swatch) => {
                const value = resolvedTokens[swatch.key] ?? ''
                return (
                  <Box
                    key={swatch.key}
                    padding={3}
                    background="surface"
                    radius="md"
                    border
                    className="shadow-am-sm"
                  >
                    <Stack space={3}>
                      <div
                        aria-hidden="true"
                        className="h-12 w-full rounded-am-sm border border-am-border"
                        style={{ backgroundColor: value }}
                      />
                      <Stack space={1}>
                        <Inline space={2} align="center" className="justify-between">
                          <Text variant="body-small" className="font-semibold">
                            {swatch.label}
                          </Text>
                          <Span className="font-mono text-xs text-am-muted">{value}</Span>
                        </Inline>
                        <Text variant="caption" color="muted" className="font-mono">
                          {swatch.cssVar}
                        </Text>
                      </Stack>
                    </Stack>
                  </Box>
                )
              })}
            </Grid>
          </Stack>
        </Region>

        <Region aria-labelledby="tokens-radii-title">
          <Stack space={4}>
            <Heading id="tokens-radii-title" level={3} variant="title-3">
              Border Radii
            </Heading>
            <Grid columns={{ mobile: 1, tablet: 2, desktop: 4 }} space={3}>
              {RADIUS_TOKENS.map((item) => (
                <Box key={item.name} padding={4} background="surface" radius="md" border>
                  <Stack space={3}>
                    <div
                      aria-hidden="true"
                      className={`h-14 w-full border-2 border-am-primary bg-am-secondary ${item.className}`}
                    />
                    <Stack space={1}>
                      <Inline space={2} align="center" className="justify-between">
                        <Text variant="body-small" className="font-semibold">
                          radius-{item.name}
                        </Text>
                        <Span className="font-mono text-xs text-am-muted">{item.value}</Span>
                      </Inline>
                      <Text variant="caption" color="muted" className="font-mono">
                        {item.cssVar}
                      </Text>
                    </Stack>
                  </Stack>
                </Box>
              ))}
            </Grid>
          </Stack>
        </Region>

        <Region aria-labelledby="tokens-spacing-title">
          <Stack space={4}>
            <Heading id="tokens-spacing-title" level={3} variant="title-3">
              Spacing Scale (4px Base)
            </Heading>
            <Box padding={4} background="surface" radius="md" border>
              <Stack space={3}>
                {SPACING_SCALE.map((step) => (
                  <Inline key={step.token} space={4} align="center">
                    <Span className="w-16 font-mono text-xs font-semibold text-am-foreground">
                      space-{step.token}
                    </Span>
                    <Span className="w-24 font-mono text-xs text-am-muted">
                      {step.px} ({step.rem})
                    </Span>
                    <div
                      aria-hidden="true"
                      className={`h-4 rounded-am-sm bg-am-primary ${step.widthClass}`}
                    />
                  </Inline>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Region>

        <Region aria-labelledby="tokens-export-title">
          <Stack space={4}>
            <Heading id="tokens-export-title" level={3} variant="title-3">
              Export Tokens
            </Heading>
            <Box padding={4} background="surface" radius="md" border>
              <Tabs
                label="Token export formats"
                items={[
                  {
                    value: 'json',
                    label: 'JSON',
                    content: (
                      <CodeExportBlock
                        code={jsonExport}
                        copyLabel={`Resolved ThemeTokens JSON for ${skinLabels[selectedSkin]}`}
                      />
                    ),
                  },
                  {
                    value: 'css',
                    label: 'CSS',
                    content: (
                      <CodeExportBlock
                        code={cssExport}
                        copyLabel={`CSS custom properties for [data-skin='${selectedSkin}']`}
                      />
                    ),
                  },
                  {
                    value: 'figma',
                    label: 'Figma Variables',
                    content: (
                      <CodeExportBlock
                        code={figmaExport}
                        copyLabel={`Figma Variables JSON collection for ${skinLabels[selectedSkin]}`}
                      />
                    ),
                  },
                ]}
              />
            </Box>
          </Stack>
        </Region>
      </Stack>
    </ThemeProvider>
  )
}

const meta = {
  title: 'Foundation/Design Tokens',
  component: DesignTokensExplorer,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Interactive Design Tokens explorer for Ametista skins, color swatches, border radii, 4px spacing scale, and live JSON / CSS / Figma Variables export.',
      },
    },
  },
} satisfies Meta<typeof DesignTokensExplorer>

export default meta
type Story = StoryObj<typeof meta>

export const Explorer: Story = {}
