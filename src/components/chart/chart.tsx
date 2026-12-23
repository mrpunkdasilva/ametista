import { useId, useState } from 'react'
import { cn } from '../../lib/cn'
import { Box, Heading, Inline, List, ListItem, Region, Span, Stack, Text } from '../../primitives'
import {
  renderFunnelChart,
  renderGaugeChart,
  renderHeatmapChart,
  renderHorizontalBarOrBullet,
  renderMultiSeriesChart,
  renderPolarPieOrDonut,
  renderRadarChart,
  renderRadialBarChart,
  renderScatterOrBubble,
  renderStandardCartesian,
  renderTreemapChart,
  renderWaterfallChart,
  type RendererProps,
} from './chart-renderers'
import {
  type ActiveInspection,
  type ChartDatum,
  type ChartProps,
  type ChartSeries,
  type ChartType,
  defaultFormatValue,
  getDatumColor,
  getSeriesColor,
  resolveChartSeries,
} from './chart-utils'

export type { ChartDatum, ChartProps, ChartSeries, ChartType }

function renderChartSvg(props: RendererProps) {
  switch (props.type) {
    case 'donut':
    case 'pie':
      return renderPolarPieOrDonut(props)
    case 'horizontal-bar':
    case 'bullet':
      return renderHorizontalBarOrBullet(props)
    case 'stacked-bar':
    case 'grouped-bar':
    case 'stacked-area':
    case 'multi-line':
      return renderMultiSeriesChart(props)
    case 'scatter':
    case 'bubble':
      return renderScatterOrBubble(props)
    case 'radar':
      return renderRadarChart(props)
    case 'radial-bar':
      return renderRadialBarChart(props)
    case 'gauge':
      return renderGaugeChart(props)
    case 'funnel':
      return renderFunnelChart(props)
    case 'waterfall':
      return renderWaterfallChart(props)
    case 'treemap':
      return renderTreemapChart(props)
    case 'heatmap':
      return renderHeatmapChart(props)
    case 'line':
    case 'bar':
    case 'area':
    case 'smooth-line':
    case 'smooth-area':
    case 'step-line':
    case 'lollipop':
    default:
      return renderStandardCartesian(props)
  }
}

export function Chart({
  data,
  type = 'bar',
  title,
  subtitle,
  height = 240,
  showGrid = true,
  showLegend = true,
  showInspectHint = true,
  inspectHint = 'Hover or focus a data point to inspect its value.',
  formatValue = defaultFormatValue,
  emptyMessage = 'No data available.',
  series,
  max,
  className,
}: ChartProps) {
  const titleId = useId()
  const [activeInspection, setActiveInspection] = useState<ActiveInspection | null>(null)

  const safeHeight = Math.max(140, height)
  const resolvedSeries = series && series.length > 0 ? series : resolveChartSeries(data, series)
  const hasExplicitSeries = Boolean(series && series.length > 0)

  const activeDatum = activeInspection !== null ? (data[activeInspection.index] ?? null) : null
  const activeSeries =
    activeInspection?.seriesIndex !== undefined
      ? (resolvedSeries[activeInspection.seriesIndex] ?? null)
      : null

  const inspectedValue = activeSeries
    ? (activeSeries.values[activeInspection!.index] ?? 0)
    : (activeDatum?.value ?? 0)
  const inspectedColor = activeSeries
    ? getSeriesColor(activeSeries, activeInspection!.seriesIndex!)
    : activeDatum && activeInspection !== null
      ? getDatumColor(activeDatum, activeInspection.index)
      : 'var(--am-color-primary)'
  const inspectedLabel =
    activeDatum && activeSeries
      ? `${activeDatum.label} (${activeSeries.label}):`
      : activeDatum
        ? `${activeDatum.label}:`
        : ''

  return (
    <Region
      padding={4}
      radius="md"
      border
      background="surface"
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? 'Chart' : undefined}
      className={cn('w-full', className)}
    >
      <Stack space={3}>
        {(title || subtitle) && (
          <Stack space={1}>
            {title && (
              <Heading id={titleId} level={3} variant="title-3">
                {title}
              </Heading>
            )}
            {subtitle && (
              <Text variant="body-small" color="muted">
                {subtitle}
              </Text>
            )}
          </Stack>
        )}

        {data.length === 0 ? (
          <Box
            padding={6}
            radius="md"
            border
            background="muted"
            className="flex items-center justify-center text-center"
            style={{ minHeight: safeHeight }}
          >
            <Text variant="body-small" color="muted">
              {emptyMessage}
            </Text>
          </Box>
        ) : (
          <Stack space={3}>
            <Box className="w-full">
              {renderChartSvg({
                type,
                data,
                series,
                max,
                safeHeight,
                showGrid,
                title,
                formatValue,
                activeInspection,
                onInspect: setActiveInspection,
              })}
            </Box>

            {showInspectHint ? (
              <Box
                paddingX={3}
                paddingY={2}
                radius="sm"
                background="muted"
                aria-live="polite"
                className="min-h-8 flex items-center"
              >
                {activeDatum && activeInspection !== null ? (
                  <Inline space={2} align="center">
                    <Span
                      aria-hidden="true"
                      className="inline-block size-2.5 rounded-am-full shrink-0"
                      style={{ backgroundColor: inspectedColor }}
                    />
                    <Span className="text-xs font-medium text-am-foreground">{inspectedLabel}</Span>
                    <Span className="text-xs font-semibold text-am-foreground">
                      {formatValue(inspectedValue)}
                    </Span>
                  </Inline>
                ) : (
                  <Text variant="caption" color="muted">
                    {inspectHint}
                  </Text>
                )}
              </Box>
            ) : null}

            {showLegend && (
              <List className="flex flex-wrap gap-x-4 gap-y-1.5 list-none m-0 p-0">
                {hasExplicitSeries && series
                  ? series.map((item, index) => (
                      <ListItem
                        key={`${item.id}-${index}`}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        <Span
                          aria-hidden="true"
                          className="inline-block size-2.5 rounded-am-full shrink-0"
                          style={{ backgroundColor: getSeriesColor(item, index) }}
                        />
                        <Span className="text-am-muted">{item.label}</Span>
                      </ListItem>
                    ))
                  : data.map((datum, index) => (
                      <ListItem
                        key={`${datum.label}-${index}`}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        <Span
                          aria-hidden="true"
                          className="inline-block size-2.5 rounded-am-full shrink-0"
                          style={{ backgroundColor: getDatumColor(datum, index) }}
                        />
                        <Span className="text-am-muted">{datum.label}</Span>
                        <Span className="font-medium text-am-foreground">
                          {formatValue(datum.value)}
                        </Span>
                      </ListItem>
                    ))}
              </List>
            )}
          </Stack>
        )}
      </Stack>
    </Region>
  )
}
