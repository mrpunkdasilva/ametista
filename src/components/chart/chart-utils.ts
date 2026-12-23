export type ChartType =
  | 'line'
  | 'bar'
  | 'area'
  | 'donut'
  | 'pie'
  | 'horizontal-bar'
  | 'stacked-bar'
  | 'grouped-bar'
  | 'smooth-line'
  | 'smooth-area'
  | 'step-line'
  | 'stacked-area'
  | 'multi-line'
  | 'scatter'
  | 'bubble'
  | 'radar'
  | 'radial-bar'
  | 'gauge'
  | 'funnel'
  | 'waterfall'
  | 'lollipop'
  | 'bullet'
  | 'treemap'
  | 'heatmap'

export interface ChartDatum {
  label: string
  value: number
  color?: string
  secondaryValue?: number
  target?: number
  size?: number
  x?: number
  delta?: number
}

export interface ChartSeries {
  id: string
  label: string
  color?: string
  values: number[]
}

export interface ChartProps {
  data: ChartDatum[]
  type?: ChartType
  title?: string
  subtitle?: string
  height?: number
  showGrid?: boolean
  showLegend?: boolean
  /** Shows or hides the interactive inspection bar below the chart. Defaults to `true`. */
  showInspectHint?: boolean
  /** Custom hint text shown in the inspection bar before a data point is focused or hovered. */
  inspectHint?: string
  formatValue?: (value: number) => string
  emptyMessage?: string
  series?: ChartSeries[]
  max?: number
  className?: string
}

export interface ActiveInspection {
  index: number
  seriesIndex?: number
}

export interface Point {
  x: number
  y: number
}

export const DEFAULT_COLORS = [
  'var(--am-color-primary)',
  'var(--am-color-focus)',
  'var(--am-color-success)',
  'var(--am-color-warning)',
  'var(--am-color-secondary-fg)',
  '#0891b2',
  '#7c3aed',
] as const

export const VIEWBOX_WIDTH = 600
export const PAD_TOP = 16
export const PAD_RIGHT = 16
export const PAD_BOTTOM = 32
export const PAD_LEFT = 48
export const PAD_LEFT_WIDE = 96

export function getDatumColor(datum: ChartDatum, index: number): string {
  return datum.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length]
}

export function getSeriesColor(series: ChartSeries, index: number): string {
  return series.color ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length]
}

export function defaultFormatValue(value: number): string {
  return value.toLocaleString()
}

export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleInRadians: number,
): Point {
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  }
}

export function describeDonutArc(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  startAngle: number,
  endAngle: number,
): string {
  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle)
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngle)
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngle)
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle)
  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0

  if (innerRadius <= 0) {
    return [
      `M ${cx.toFixed(2)} ${cy.toFixed(2)}`,
      `L ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
      'Z',
    ].join(' ')
  }

  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    'Z',
  ].join(' ')
}

export function buildLinearPath(points: Point[]): string {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ')
}

export function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`

  const segments = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`]
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    segments.push(
      `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    )
  }
  return segments.join(' ')
}

export function buildStepPath(points: Point[]): string {
  if (points.length === 0) return ''
  const segments = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`]
  for (let i = 1; i < points.length; i += 1) {
    segments.push(`H ${points[i].x.toFixed(2)} V ${points[i].y.toFixed(2)}`)
  }
  return segments.join(' ')
}

export function computeScale(values: number[], includeZero = true) {
  const rawMin = includeZero ? Math.min(...values, 0) : Math.min(...values)
  const rawMax = includeZero ? Math.max(...values, 0) : Math.max(...values)
  const minVal = rawMin
  const maxVal = rawMax === rawMin ? rawMin + 1 : rawMax
  return { minVal, maxVal }
}

export function resolveChartSeries(data: ChartDatum[], series?: ChartSeries[]): ChartSeries[] {
  if (series && series.length > 0) {
    return series
  }
  const hasSecondary = data.some((d) => d.secondaryValue !== undefined)
  const primary: ChartSeries = {
    id: 'primary',
    label: 'Primary',
    values: data.map((d) => d.value),
  }
  if (!hasSecondary) {
    return [primary]
  }
  return [
    primary,
    {
      id: 'secondary',
      label: 'Secondary',
      values: data.map((d) => d.secondaryValue ?? 0),
    },
  ]
}

export function getInteractiveProps(
  ariaLabel: string,
  index: number,
  onInspect: (next: ActiveInspection | null) => void,
  seriesIndex?: number,
) {
  const target: ActiveInspection = seriesIndex !== undefined ? { index, seriesIndex } : { index }

  return {
    tabIndex: 0,
    role: 'button' as const,
    'aria-label': ariaLabel,
    onMouseEnter: () => onInspect(target),
    onMouseLeave: () => onInspect(null),
    onFocus: () => onInspect(target),
    onBlur: () => onInspect(null),
  }
}

export interface TreemapRect {
  datum: ChartDatum
  index: number
  x: number
  y: number
  width: number
  height: number
}

export function computeTreemapLayout(
  data: ChartDatum[],
  x: number,
  y: number,
  width: number,
  height: number,
): TreemapRect[] {
  const items = data
    .map((datum, index) => ({ datum, index, value: Math.max(0, datum.value) }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)

  if (items.length === 0) return []

  const results: TreemapRect[] = []

  function partition(slice: typeof items, rx: number, ry: number, rw: number, rh: number) {
    if (slice.length === 0) return
    if (slice.length === 1) {
      results.push({
        datum: slice[0].datum,
        index: slice[0].index,
        x: rx,
        y: ry,
        width: rw,
        height: rh,
      })
      return
    }

    const total = slice.reduce((acc, item) => acc + item.value, 0)
    let running = 0
    let splitIdx = 1
    for (let i = 0; i < slice.length - 1; i += 1) {
      running += slice[i].value
      if (running >= total / 2) {
        splitIdx = i + 1
        break
      }
    }

    const left = slice.slice(0, splitIdx)
    const right = slice.slice(splitIdx)
    const leftSum = left.reduce((acc, item) => acc + item.value, 0)
    const ratio = total > 0 ? leftSum / total : 0.5

    if (rw >= rh) {
      const lw = rw * ratio
      partition(left, rx, ry, lw, rh)
      partition(right, rx + lw, ry, rw - lw, rh)
    } else {
      const lh = rh * ratio
      partition(left, rx, ry, rw, lh)
      partition(right, rx, ry + lh, rw, rh - lh)
    }
  }

  partition(items, x, y, width, height)
  return results
}
