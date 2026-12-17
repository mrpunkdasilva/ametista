import {
  type ActiveInspection,
  buildLinearPath,
  buildSmoothPath,
  buildStepPath,
  type ChartDatum,
  type ChartSeries,
  type ChartType,
  computeScale,
  computeTreemapLayout,
  DEFAULT_COLORS,
  describeDonutArc,
  getDatumColor,
  getInteractiveProps,
  getSeriesColor,
  PAD_BOTTOM,
  PAD_LEFT,
  PAD_LEFT_WIDE,
  PAD_RIGHT,
  PAD_TOP,
  polarToCartesian,
  resolveChartSeries,
  VIEWBOX_WIDTH,
} from './chart-utils'

export interface RendererProps {
  type: ChartType
  data: ChartDatum[]
  series?: ChartSeries[]
  max?: number
  safeHeight: number
  showGrid: boolean
  title?: string
  formatValue: (value: number) => string
  activeInspection: ActiveInspection | null
  onInspect: (next: ActiveInspection | null) => void
}

const GRID_RATIOS = [0, 0.33, 0.66, 1]

function renderHorizontalGrid(
  minVal: number,
  maxVal: number,
  yFor: (v: number) => number,
  leftPad: number,
  formatValue: (v: number) => string,
) {
  return GRID_RATIOS.map((ratio) => {
    const val = minVal + (maxVal - minVal) * ratio
    const y = yFor(val)
    return (
      <g key={ratio}>
        <line
          x1={leftPad}
          x2={VIEWBOX_WIDTH - PAD_RIGHT}
          y1={y}
          y2={y}
          stroke="var(--am-color-border)"
          strokeDasharray="3 3"
          strokeWidth={1}
        />
        <text
          x={leftPad - 8}
          y={y + 4}
          textAnchor="end"
          fontSize={11}
          fill="var(--am-color-muted)"
        >
          {formatValue(Math.round(val))}
        </text>
      </g>
    )
  })
}

function renderVerticalGrid(
  minVal: number,
  maxVal: number,
  xFor: (v: number) => number,
  plotTop: number,
  plotBottom: number,
  formatValue: (v: number) => string,
) {
  return GRID_RATIOS.map((ratio) => {
    const val = minVal + (maxVal - minVal) * ratio
    const x = xFor(val)
    return (
      <g key={ratio}>
        <line
          x1={x}
          x2={x}
          y1={plotTop}
          y2={plotBottom}
          stroke="var(--am-color-border)"
          strokeDasharray="3 3"
          strokeWidth={1}
        />
        <text
          x={x}
          y={plotBottom + 16}
          textAnchor="middle"
          fontSize={11}
          fill="var(--am-color-muted)"
        >
          {formatValue(Math.round(val))}
        </text>
      </g>
    )
  })
}

function renderXAxisLabels(
  data: ChartDatum[],
  xForIndex: (i: number) => number,
  safeHeight: number,
) {
  return data.map((d, i) => (
    <text
      key={`${d.label}-${i}-axis`}
      x={xForIndex(i)}
      y={safeHeight - 8}
      textAnchor="middle"
      fontSize={11}
      fill="var(--am-color-muted)"
    >
      {d.label}
    </text>
  ))
}

export function renderStandardCartesian(props: RendererProps) {
  const { type, data, safeHeight, showGrid, title, formatValue, activeInspection, onInspect } =
    props
  const plotWidth = VIEWBOX_WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM
  const { minVal, maxVal } = computeScale(data.map((d) => d.value))

  const yFor = (val: number) =>
    PAD_TOP + plotHeight - ((val - minVal) / (maxVal - minVal)) * plotHeight
  const baselineY = yFor(0)

  const isBarLike = type === 'bar' || type === 'lollipop' || type === 'waterfall'
  const stepX = isBarLike
    ? plotWidth / Math.max(data.length, 1)
    : data.length > 1
      ? plotWidth / (data.length - 1)
      : plotWidth / 2

  const xForIndex = (i: number) => {
    if (isBarLike) return PAD_LEFT + i * stepX + stepX / 2
    return data.length === 1 ? PAD_LEFT + plotWidth / 2 : PAD_LEFT + i * stepX
  }

  const lineColor = data[0]?.color ?? DEFAULT_COLORS[0]
  const points = data.map((datum, index) => ({
    x: xForIndex(index),
    y: yFor(datum.value),
    datum,
    index,
  }))

  const isSmooth = type === 'smooth-line' || type === 'smooth-area'
  const isStep = type === 'step-line'
  const isArea = type === 'area' || type === 'smooth-area'
  const isLine = type === 'line' || type === 'smooth-line' || type === 'step-line' || isArea

  const linePath = isSmooth
    ? buildSmoothPath(points)
    : isStep
      ? buildStepPath(points)
      : buildLinearPath(points)

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${points[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
      : ''

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {showGrid && renderHorizontalGrid(minVal, maxVal, yFor, PAD_LEFT, formatValue)}

      {type === 'bar' &&
        points.map((p) => {
          const barWidth = Math.max(8, Math.min(48, stepX * 0.58))
          const barTop = Math.min(p.y, baselineY)
          const barHeight = Math.max(2, Math.abs(baselineY - p.y))
          const isActive = activeInspection?.index === p.index
          const isDimmed = activeInspection !== null && !isActive

          return (
            <rect
              key={`${p.datum.label}-${p.index}`}
              x={p.x - barWidth / 2}
              y={barTop}
              width={barWidth}
              height={barHeight}
              rx={4}
              fill={getDatumColor(p.datum, p.index)}
              opacity={isDimmed ? 0.55 : 1}
              className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(
                `${p.datum.label}: ${formatValue(p.datum.value)}`,
                p.index,
                onInspect,
              )}
            />
          )
        })}

      {type === 'lollipop' &&
        points.map((p) => {
          const isActive = activeInspection?.index === p.index
          const color = getDatumColor(p.datum, p.index)
          return (
            <g key={`${p.datum.label}-${p.index}`}>
              <line
                x1={p.x}
                x2={p.x}
                y1={baselineY}
                y2={p.y}
                stroke={color}
                strokeWidth={2.5}
                aria-hidden="true"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? 7 : 5.5}
                fill={color}
                stroke="var(--am-color-surface)"
                strokeWidth={2}
                className="cursor-pointer transition-all focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                {...getInteractiveProps(
                  `${p.datum.label}: ${formatValue(p.datum.value)}`,
                  p.index,
                  onInspect,
                )}
              />
            </g>
          )
        })}

      {isArea && areaPath && (
        <path d={areaPath} fill={lineColor} fillOpacity={0.16} aria-hidden="true" />
      )}

      {isLine && linePath && (
        <path
          d={linePath}
          fill="none"
          stroke={lineColor}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        />
      )}

      {isLine &&
        points.map((p) => {
          const isActive = activeInspection?.index === p.index
          return (
            <circle
              key={`${p.datum.label}-${p.index}`}
              cx={p.x}
              cy={p.y}
              r={isActive ? 6 : 4}
              fill={getDatumColor(p.datum, p.index)}
              stroke="var(--am-color-surface)"
              strokeWidth={2}
              className="cursor-pointer transition-all focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(
                `${p.datum.label}: ${formatValue(p.datum.value)}`,
                p.index,
                onInspect,
              )}
            />
          )
        })}

      {renderXAxisLabels(data, xForIndex, safeHeight)}
    </svg>
  )
}

export function renderWaterfallChart(props: RendererProps) {
  const { data, safeHeight, showGrid, title, formatValue, activeInspection, onInspect } = props
  const plotWidth = VIEWBOX_WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM

  let running = 0
  const steps = data.map((datum, index) => {
    const step = datum.delta ?? datum.value
    const start = running
    const end = running + step
    running = end
    return { datum, index, step, start, end }
  })

  const allVals = steps.flatMap((s) => [s.start, s.end])
  const { minVal, maxVal } = computeScale(allVals)
  const yFor = (val: number) =>
    PAD_TOP + plotHeight - ((val - minVal) / (maxVal - minVal)) * plotHeight

  const stepX = plotWidth / Math.max(data.length, 1)
  const barWidth = Math.max(10, Math.min(48, stepX * 0.58))
  const xForIndex = (i: number) => PAD_LEFT + i * stepX + stepX / 2

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Waterfall chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {showGrid && renderHorizontalGrid(minVal, maxVal, yFor, PAD_LEFT, formatValue)}

      {steps.map((s, i) => {
        const x = xForIndex(i)
        const y1 = yFor(s.start)
        const y2 = yFor(s.end)
        const top = Math.min(y1, y2)
        const barH = Math.max(2, Math.abs(y2 - y1))
        const isActive = activeInspection?.index === i
        const isDimmed = activeInspection !== null && !isActive
        const color =
          s.datum.color ??
          (s.step >= 0 ? 'var(--am-color-success)' : 'var(--am-color-danger)')

        return (
          <g key={`${s.datum.label}-${i}`}>
            {i > 0 && (
              <line
                x1={xForIndex(i - 1) + barWidth / 2}
                x2={x - barWidth / 2}
                y1={y1}
                y2={y1}
                stroke="var(--am-color-border)"
                strokeDasharray="2 2"
                strokeWidth={1}
                aria-hidden="true"
              />
            )}
            <rect
              x={x - barWidth / 2}
              y={top}
              width={barWidth}
              height={barH}
              rx={4}
              fill={color}
              opacity={isDimmed ? 0.55 : 1}
              className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(
                `${s.datum.label}: ${formatValue(s.step)} (total ${formatValue(s.end)})`,
                i,
                onInspect,
              )}
            />
          </g>
        )
      })}

      {renderXAxisLabels(data, xForIndex, safeHeight)}
    </svg>
  )
}

export function renderMultiSeriesChart(props: RendererProps) {
  const {
    type,
    data,
    series,
    safeHeight,
    showGrid,
    title,
    formatValue,
    activeInspection,
    onInspect,
  } = props

  const resolved = resolveChartSeries(data, series)
  const plotWidth = VIEWBOX_WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM

  const isStacked = type === 'stacked-bar' || type === 'stacked-area'
  const isBar = type === 'stacked-bar' || type === 'grouped-bar'

  const categoryTotals = data.map((_, i) =>
    resolved.reduce((sum, s) => sum + Math.max(0, s.values[i] ?? 0), 0),
  )
  const allSeriesValues = resolved.flatMap((s) => s.values)
  const { minVal, maxVal } = computeScale(isStacked ? categoryTotals : allSeriesValues)

  const yFor = (val: number) =>
    PAD_TOP + plotHeight - ((val - minVal) / (maxVal - minVal)) * plotHeight
  const baselineY = yFor(0)

  const stepX = isBar
    ? plotWidth / Math.max(data.length, 1)
    : data.length > 1
      ? plotWidth / (data.length - 1)
      : plotWidth / 2

  const xForIndex = (i: number) =>
    isBar
      ? PAD_LEFT + i * stepX + stepX / 2
      : data.length === 1
        ? PAD_LEFT + plotWidth / 2
        : PAD_LEFT + i * stepX

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Multi-series chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {showGrid && renderHorizontalGrid(minVal, maxVal, yFor, PAD_LEFT, formatValue)}

      {type === 'stacked-bar' &&
        data.map((datum, i) => {
          let running = 0
          const barWidth = Math.max(8, Math.min(48, stepX * 0.58))
          const cx = xForIndex(i)

          return resolved.map((s, sIdx) => {
            const val = s.values[i] ?? 0
            const startY = yFor(running)
            running += val
            const endY = yFor(running)
            const top = Math.min(startY, endY)
            const barH = Math.max(2, Math.abs(endY - startY))
            const isActive =
              activeInspection?.index === i && activeInspection?.seriesIndex === sIdx
            const isDimmed = activeInspection !== null && !isActive

            return (
              <rect
                key={`${datum.label}-${s.id}-${i}`}
                x={cx - barWidth / 2}
                y={top}
                width={barWidth}
                height={barH}
                rx={sIdx === resolved.length - 1 ? 4 : 0}
                fill={getSeriesColor(s, sIdx)}
                opacity={isDimmed ? 0.55 : 1}
                className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                {...getInteractiveProps(
                  `${datum.label} (${s.label}): ${formatValue(val)}`,
                  i,
                  onInspect,
                  sIdx,
                )}
              />
            )
          })
        })}

      {type === 'grouped-bar' &&
        data.map((datum, i) => {
          const groupWidth = Math.min(64, stepX * 0.72)
          const barWidth = Math.max(6, groupWidth / Math.max(resolved.length, 1) - 2)
          const startX = xForIndex(i) - groupWidth / 2

          return resolved.map((s, sIdx) => {
            const val = s.values[i] ?? 0
            const y = yFor(val)
            const top = Math.min(y, baselineY)
            const barH = Math.max(2, Math.abs(baselineY - y))
            const isActive =
              activeInspection?.index === i && activeInspection?.seriesIndex === sIdx
            const isDimmed = activeInspection !== null && !isActive

            return (
              <rect
                key={`${datum.label}-${s.id}-${i}`}
                x={startX + sIdx * (barWidth + 2)}
                y={top}
                width={barWidth}
                height={barH}
                rx={3}
                fill={getSeriesColor(s, sIdx)}
                opacity={isDimmed ? 0.55 : 1}
                className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                {...getInteractiveProps(
                  `${datum.label} (${s.label}): ${formatValue(val)}`,
                  i,
                  onInspect,
                  sIdx,
                )}
              />
            )
          })
        })}

      {type === 'stacked-area' &&
        (() => {
          const cumulative = data.map(() => 0)
          return resolved.map((s, sIdx) => {
            const prevYs = cumulative.map((v) => yFor(v))
            const currPoints = data.map((_, i) => {
              cumulative[i] += Math.max(0, s.values[i] ?? 0)
              return { x: xForIndex(i), y: yFor(cumulative[i]) }
            })
            const color = getSeriesColor(s, sIdx)
            const topPath = buildLinearPath(currPoints)
            const bottomReverse = [...currPoints]
              .reverse()
              .map((p, revIdx) => {
                const origIdx = currPoints.length - 1 - revIdx
                return `L ${p.x.toFixed(2)} ${prevYs[origIdx].toFixed(2)}`
              })
              .join(' ')
            const areaD = currPoints.length > 0 ? `${topPath} ${bottomReverse} Z` : ''

            return (
              <g key={`${s.id}-${sIdx}`}>
                {areaD && <path d={areaD} fill={color} fillOpacity={0.28} aria-hidden="true" />}
                {topPath && (
                  <path d={topPath} fill="none" stroke={color} strokeWidth={2} aria-hidden="true" />
                )}
                {currPoints.map((pt, i) => {
                  const val = s.values[i] ?? 0
                  const isActive =
                    activeInspection?.index === i && activeInspection?.seriesIndex === sIdx
                  return (
                    <circle
                      key={`${s.id}-${i}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6 : 4}
                      fill={color}
                      stroke="var(--am-color-surface)"
                      strokeWidth={2}
                      className="cursor-pointer transition-all focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                      {...getInteractiveProps(
                        `${data[i].label} (${s.label}): ${formatValue(val)}`,
                        i,
                        onInspect,
                        sIdx,
                      )}
                    />
                  )
                })}
              </g>
            )
          })
        })()}

      {type === 'multi-line' &&
        resolved.map((s, sIdx) => {
          const color = getSeriesColor(s, sIdx)
          const pts = data.map((_, i) => ({
            x: xForIndex(i),
            y: yFor(s.values[i] ?? 0),
          }))
          const pathD = buildLinearPath(pts)

          return (
            <g key={`${s.id}-${sIdx}`}>
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                />
              )}
              {pts.map((pt, i) => {
                const val = s.values[i] ?? 0
                const isActive =
                  activeInspection?.index === i && activeInspection?.seriesIndex === sIdx
                return (
                  <circle
                    key={`${s.id}-${i}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? 6 : 4}
                    fill={color}
                    stroke="var(--am-color-surface)"
                    strokeWidth={2}
                    className="cursor-pointer transition-all focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                    {...getInteractiveProps(
                      `${data[i].label} (${s.label}): ${formatValue(val)}`,
                      i,
                      onInspect,
                      sIdx,
                    )}
                  />
                )
              })}
            </g>
          )
        })}

      {renderXAxisLabels(data, xForIndex, safeHeight)}
    </svg>
  )
}

export function renderHorizontalBarOrBullet(props: RendererProps) {
  const { type, data, max, safeHeight, showGrid, title, formatValue, activeInspection, onInspect } =
    props
  const plotWidth = VIEWBOX_WIDTH - PAD_LEFT_WIDE - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM

  const allVals = data.flatMap((d) => (d.target !== undefined ? [d.value, d.target] : [d.value]))
  const effectiveMax = max ?? Math.max(...allVals, 1)
  const { minVal, maxVal } = computeScale([0, effectiveMax], true)
  const xFor = (val: number) =>
    PAD_LEFT_WIDE + ((val - minVal) / (maxVal - minVal)) * plotWidth

  const rowH = plotHeight / Math.max(data.length, 1)
  const barH = Math.max(8, Math.min(28, rowH * 0.56))

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Horizontal bar chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {showGrid &&
        renderVerticalGrid(minVal, maxVal, xFor, PAD_TOP, PAD_TOP + plotHeight, formatValue)}

      {data.map((datum, i) => {
        const cy = PAD_TOP + i * rowH + rowH / 2
        const x0 = xFor(0)
        const xVal = xFor(datum.value)
        const barW = Math.max(2, Math.abs(xVal - x0))
        const isActive = activeInspection?.index === i
        const isDimmed = activeInspection !== null && !isActive
        const color = getDatumColor(datum, i)

        return (
          <g key={`${datum.label}-${i}`}>
            <text
              x={PAD_LEFT_WIDE - 8}
              y={cy + 4}
              textAnchor="end"
              fontSize={11}
              fill="var(--am-color-muted)"
            >
              {datum.label}
            </text>

            {type === 'bullet' && (
              <>
                <rect
                  x={x0}
                  y={cy - barH * 0.7}
                  width={plotWidth}
                  height={barH * 1.4}
                  rx={4}
                  fill="var(--am-color-border)"
                  opacity={0.22}
                  aria-hidden="true"
                />
                <rect
                  x={x0}
                  y={cy - barH * 0.7}
                  width={plotWidth * 0.75}
                  height={barH * 1.4}
                  rx={4}
                  fill="var(--am-color-border)"
                  opacity={0.32}
                  aria-hidden="true"
                />
                <rect
                  x={x0}
                  y={cy - barH * 0.7}
                  width={plotWidth * 0.5}
                  height={barH * 1.4}
                  rx={4}
                  fill="var(--am-color-border)"
                  opacity={0.45}
                  aria-hidden="true"
                />
              </>
            )}

            <rect
              x={Math.min(x0, xVal)}
              y={cy - barH / 2}
              width={barW}
              height={barH}
              rx={4}
              fill={color}
              opacity={isDimmed ? 0.55 : 1}
              className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(
                datum.target !== undefined
                  ? `${datum.label}: ${formatValue(datum.value)} (target ${formatValue(datum.target)})`
                  : `${datum.label}: ${formatValue(datum.value)}`,
                i,
                onInspect,
              )}
            />

            {type === 'bullet' && datum.target !== undefined && (
              <line
                x1={xFor(datum.target)}
                x2={xFor(datum.target)}
                y1={cy - barH * 0.75}
                y2={cy + barH * 0.75}
                stroke="var(--am-color-foreground)"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function renderScatterOrBubble(props: RendererProps) {
  const { type, data, safeHeight, showGrid, title, formatValue, activeInspection, onInspect } =
    props
  const plotWidth = VIEWBOX_WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM

  const xVals = data.map((d, i) => d.x ?? i + 1)
  const yVals = data.map((d) => d.value)
  const sizeVals = data.map((d) => d.size ?? d.value)

  const xScale = computeScale(xVals, false)
  const yScale = computeScale(yVals, true)
  const maxSize = Math.max(...sizeVals, 1)

  const xFor = (val: number) =>
    PAD_LEFT + ((val - xScale.minVal) / (xScale.maxVal - xScale.minVal)) * plotWidth
  const yFor = (val: number) =>
    PAD_TOP + plotHeight - ((val - yScale.minVal) / (yScale.maxVal - yScale.minVal)) * plotHeight

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : `${type} chart`}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {showGrid && renderHorizontalGrid(yScale.minVal, yScale.maxVal, yFor, PAD_LEFT, formatValue)}
      {showGrid &&
        renderVerticalGrid(
          xScale.minVal,
          xScale.maxVal,
          xFor,
          PAD_TOP,
          PAD_TOP + plotHeight,
          formatValue,
        )}

      {data.map((datum, i) => {
        const xVal = datum.x ?? i + 1
        const cx = xFor(xVal)
        const cy = yFor(datum.value)
        const isActive = activeInspection?.index === i
        const isDimmed = activeInspection !== null && !isActive
        const sizeVal = datum.size ?? datum.value
        const baseR = type === 'bubble' ? 6 + (Math.max(0, sizeVal) / maxSize) * 18 : 5
        const r = isActive ? baseR + 2 : baseR
        const ariaLabel =
          type === 'bubble'
            ? `${datum.label}: ${formatValue(datum.value)} (size ${formatValue(sizeVal)})`
            : `${datum.label}: ${formatValue(datum.value)}`

        return (
          <circle
            key={`${datum.label}-${i}`}
            cx={cx}
            cy={cy}
            r={r}
            fill={getDatumColor(datum, i)}
            fillOpacity={type === 'bubble' ? 0.72 : 0.9}
            stroke="var(--am-color-surface)"
            strokeWidth={2}
            opacity={isDimmed ? 0.45 : 1}
            className="cursor-pointer transition-all focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
            {...getInteractiveProps(ariaLabel, i, onInspect)}
          />
        )
      })}
    </svg>
  )
}

export function renderPolarPieOrDonut(props: RendererProps) {
  const { type, data, safeHeight, title, formatValue, activeInspection, onInspect } = props
  const isDonut = type === 'donut'
  const cx = VIEWBOX_WIDTH / 2
  const cy = safeHeight / 2
  const outerRadius = Math.max(40, Math.min(VIEWBOX_WIDTH, safeHeight) / 2 - 16)
  const innerRadius = isDonut ? outerRadius * 0.58 : 0
  const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0)

  let currentAngle = -Math.PI / 2
  const slices = data.map((datum, index) => {
    const value = Math.max(0, datum.value)
    const fraction = total > 0 ? value / total : 0
    const startAngle = currentAngle
    const endAngle = currentAngle + fraction * Math.PI * 2
    currentAngle = endAngle
    return {
      datum,
      index,
      fraction,
      startAngle,
      endAngle,
      color: getDatumColor(datum, index),
    }
  })

  const activeSlice =
    activeInspection !== null ? data[activeInspection.index] ?? null : null
  const centerLabel = activeSlice ? activeSlice.label : 'Total'
  const centerValue = activeSlice ? formatValue(activeSlice.value) : formatValue(total)

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : isDonut ? 'Donut chart' : 'Pie chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {slices.map((slice) => {
        if (slice.fraction <= 0) return null
        const isActive = activeInspection?.index === slice.index
        const isDimmed = activeInspection !== null && !isActive
        const pct = Math.round(slice.fraction * 100)
        const label = `${slice.datum.label}: ${formatValue(slice.datum.value)} (${pct}%)`

        if (slice.fraction >= 0.9999) {
          const halfAngle = slice.startAngle + Math.PI
          const pathD = [
            describeDonutArc(cx, cy, outerRadius, innerRadius, slice.startAngle, halfAngle),
            describeDonutArc(cx, cy, outerRadius, innerRadius, halfAngle, slice.endAngle),
          ].join(' ')
          return (
            <path
              key={`${slice.datum.label}-${slice.index}`}
              d={pathD}
              fill={slice.color}
              opacity={isDimmed ? 0.55 : 1}
              className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(label, slice.index, onInspect)}
            />
          )
        }

        return (
          <path
            key={`${slice.datum.label}-${slice.index}`}
            d={describeDonutArc(
              cx,
              cy,
              isActive ? outerRadius + 4 : outerRadius,
              innerRadius,
              slice.startAngle,
              slice.endAngle,
            )}
            fill={slice.color}
            opacity={isDimmed ? 0.55 : 1}
            className="cursor-pointer transition-all focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
            {...getInteractiveProps(label, slice.index, onInspect)}
          />
        )
      })}

      {isDonut && (
        <>
          <text
            x={cx}
            y={cy - 4}
            textAnchor="middle"
            fontSize={16}
            fontWeight={600}
            fill="var(--am-color-foreground)"
          >
            {centerValue}
          </text>
          <text
            x={cx}
            y={cy + 14}
            textAnchor="middle"
            fontSize={11}
            fill="var(--am-color-muted)"
          >
            {centerLabel}
          </text>
        </>
      )}
    </svg>
  )
}

export function renderRadarChart(props: RendererProps) {
  const { data, series, max, safeHeight, showGrid, title, formatValue, activeInspection, onInspect } =
    props
  const cx = VIEWBOX_WIDTH / 2
  const cy = safeHeight / 2
  const radius = Math.max(40, Math.min(VIEWBOX_WIDTH, safeHeight) / 2 - 36)
  const resolved = resolveChartSeries(data, series)
  const allVals = resolved.flatMap((s) => s.values)
  const maxVal = max ?? Math.max(...allVals, 1)
  const count = Math.max(data.length, 3)

  const angleFor = (i: number) => -Math.PI / 2 + (i * Math.PI * 2) / count

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Radar chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {showGrid &&
        [0.25, 0.5, 0.75, 1].map((level) => {
          const pts = data
            .map((_, i) => {
              const pt = polarToCartesian(cx, cy, radius * level, angleFor(i))
              return `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`
            })
            .join(' ')
          return (
            <polygon
              key={level}
              points={pts}
              fill="none"
              stroke="var(--am-color-border)"
              strokeWidth={1}
              aria-hidden="true"
            />
          )
        })}

      {data.map((datum, i) => {
        const angle = angleFor(i)
        const edge = polarToCartesian(cx, cy, radius, angle)
        const labelPt = polarToCartesian(cx, cy, radius + 16, angle)
        return (
          <g key={`${datum.label}-${i}`}>
            {showGrid && (
              <line
                x1={cx}
                y1={cy}
                x2={edge.x}
                y2={edge.y}
                stroke="var(--am-color-border)"
                strokeWidth={1}
                aria-hidden="true"
              />
            )}
            <text
              x={labelPt.x}
              y={labelPt.y + 4}
              textAnchor="middle"
              fontSize={11}
              fill="var(--am-color-muted)"
            >
              {datum.label}
            </text>
          </g>
        )
      })}

      {resolved.map((s, sIdx) => {
        const color = getSeriesColor(s, sIdx)
        const pts = data.map((_, i) => {
          const val = Math.max(0, s.values[i] ?? 0)
          const r = (val / maxVal) * radius
          return polarToCartesian(cx, cy, r, angleFor(i))
        })
        const polyPoints = pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
        const useSeriesIdx = series && series.length > 0 ? sIdx : undefined

        return (
          <g key={`${s.id}-${sIdx}`}>
            <polygon
              points={polyPoints}
              fill={color}
              fillOpacity={0.2}
              stroke={color}
              strokeWidth={2}
              aria-hidden="true"
            />
            {pts.map((pt, i) => {
              const val = s.values[i] ?? 0
              const isActive =
                activeInspection?.index === i &&
                (useSeriesIdx === undefined || activeInspection?.seriesIndex === useSeriesIdx)
              const ariaLabel =
                useSeriesIdx !== undefined
                  ? `${data[i].label} (${s.label}): ${formatValue(val)}`
                  : `${data[i].label}: ${formatValue(val)}`

              return (
                <circle
                  key={`${s.id}-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6 : 4}
                  fill={color}
                  stroke="var(--am-color-surface)"
                  strokeWidth={2}
                  className="cursor-pointer transition-all focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                  {...getInteractiveProps(ariaLabel, i, onInspect, useSeriesIdx)}
                />
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}

export function renderRadialBarChart(props: RendererProps) {
  const { data, max, safeHeight, title, formatValue, activeInspection, onInspect } = props
  const cx = VIEWBOX_WIDTH / 2
  const cy = safeHeight / 2
  const maxOuter = Math.max(44, Math.min(VIEWBOX_WIDTH, safeHeight) / 2 - 16)
  const effectiveMax = max ?? Math.max(...data.map((d) => d.value), 100)
  const ringStep = Math.max(10, (maxOuter * 0.72) / Math.max(data.length, 1))
  const thickness = Math.max(6, ringStep * 0.65)

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Radial bar chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {data.map((datum, i) => {
        const outerR = maxOuter - i * ringStep
        const innerR = Math.max(8, outerR - thickness)
        const fraction = Math.min(0.999, Math.max(0.02, datum.value / effectiveMax))
        const startAngle = -Math.PI / 2
        const endAngle = startAngle + fraction * Math.PI * 2
        const isActive = activeInspection?.index === i
        const isDimmed = activeInspection !== null && !isActive
        const color = getDatumColor(datum, i)

        return (
          <g key={`${datum.label}-${i}`}>
            <path
              d={[
                describeDonutArc(cx, cy, outerR, innerR, -Math.PI / 2, Math.PI / 2),
                describeDonutArc(cx, cy, outerR, innerR, Math.PI / 2, (3 * Math.PI) / 2),
              ].join(' ')}
              fill="var(--am-color-border)"
              opacity={0.35}
              aria-hidden="true"
            />
            <path
              d={describeDonutArc(cx, cy, outerR, innerR, startAngle, endAngle)}
              fill={color}
              opacity={isDimmed ? 0.55 : 1}
              className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(
                `${datum.label}: ${formatValue(datum.value)}`,
                i,
                onInspect,
              )}
            />
          </g>
        )
      })}
    </svg>
  )
}

export function renderGaugeChart(props: RendererProps) {
  const { data, max, safeHeight, title, formatValue, onInspect } = props
  const datum = data[0]
  if (!datum) return null

  const cx = VIEWBOX_WIDTH / 2
  const cy = safeHeight * 0.76
  const outerRadius = Math.max(60, Math.min(VIEWBOX_WIDTH / 2 - 32, safeHeight * 0.62))
  const innerRadius = outerRadius * 0.68
  const effectiveMax = max ?? Math.max(100, datum.value)
  const fraction = Math.min(1, Math.max(0, datum.value / effectiveMax))
  const startAngle = -Math.PI
  const endAngle = startAngle + fraction * Math.PI
  const color = getDatumColor(datum, 0)
  const needleTip = polarToCartesian(cx, cy, innerRadius - 6, endAngle)

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Gauge chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      <path
        d={describeDonutArc(cx, cy, outerRadius, innerRadius, -Math.PI, 0)}
        fill="var(--am-color-border)"
        opacity={0.4}
        aria-hidden="true"
      />
      <path
        d={describeDonutArc(cx, cy, outerRadius, innerRadius, startAngle, Math.max(startAngle + 0.01, endAngle))}
        fill={color}
        className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
        {...getInteractiveProps(
          `${datum.label}: ${formatValue(datum.value)} of ${formatValue(effectiveMax)}`,
          0,
          onInspect,
        )}
      />
      <line
        x1={cx}
        y1={cy}
        x2={needleTip.x}
        y2={needleTip.y}
        stroke="var(--am-color-foreground)"
        strokeWidth={2.5}
        strokeLinecap="round"
        aria-hidden="true"
      />
      <circle cx={cx} cy={cy} r={5} fill="var(--am-color-foreground)" aria-hidden="true" />
      <text
        x={cx}
        y={cy - innerRadius * 0.35}
        textAnchor="middle"
        fontSize={20}
        fontWeight={700}
        fill="var(--am-color-foreground)"
      >
        {formatValue(datum.value)}
      </text>
      <text
        x={cx}
        y={cy + 20}
        textAnchor="middle"
        fontSize={12}
        fill="var(--am-color-muted)"
      >
        {datum.label}
      </text>
    </svg>
  )
}

export function renderFunnelChart(props: RendererProps) {
  const { data, safeHeight, title, formatValue, activeInspection, onInspect } = props
  const plotWidth = VIEWBOX_WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM / 2
  const maxVal = Math.max(...data.map((d) => Math.max(0, d.value)), 1)
  const stageH = plotHeight / Math.max(data.length, 1)
  const gap = 4
  const cx = VIEWBOX_WIDTH / 2

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Funnel chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {data.map((datum, i) => {
        const topRatio = Math.max(0.18, Math.max(0, datum.value) / maxVal)
        const nextVal = i < data.length - 1 ? Math.max(0, data[i + 1].value) : datum.value * 0.72
        const bottomRatio = Math.max(0.14, nextVal / maxVal)
        const topW = plotWidth * topRatio
        const bottomW = plotWidth * bottomRatio
        const y1 = PAD_TOP + i * stageH
        const y2 = y1 + Math.max(12, stageH - gap)

        const points = [
          `${(cx - topW / 2).toFixed(2)},${y1.toFixed(2)}`,
          `${(cx + topW / 2).toFixed(2)},${y1.toFixed(2)}`,
          `${(cx + bottomW / 2).toFixed(2)},${y2.toFixed(2)}`,
          `${(cx - bottomW / 2).toFixed(2)},${y2.toFixed(2)}`,
        ].join(' ')

        const isActive = activeInspection?.index === i
        const isDimmed = activeInspection !== null && !isActive

        return (
          <g key={`${datum.label}-${i}`}>
            <polygon
              points={points}
              fill={getDatumColor(datum, i)}
              opacity={isDimmed ? 0.55 : 0.9}
              className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(
                `${datum.label}: ${formatValue(datum.value)}`,
                i,
                onInspect,
              )}
            />
            <text
              x={cx}
              y={(y1 + y2) / 2 + 4}
              textAnchor="middle"
              fontSize={11}
              fontWeight={600}
              fill="var(--am-color-surface)"
              pointerEvents="none"
            >
              {`${datum.label} (${formatValue(datum.value)})`}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function renderTreemapChart(props: RendererProps) {
  const { data, safeHeight, title, formatValue, activeInspection, onInspect } = props
  const plotWidth = VIEWBOX_WIDTH - PAD_LEFT / 2 - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM / 2
  const rects = computeTreemapLayout(data, PAD_LEFT / 2, PAD_TOP, plotWidth, plotHeight)

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Treemap chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {rects.map((rect) => {
        const isActive = activeInspection?.index === rect.index
        const isDimmed = activeInspection !== null && !isActive
        const w = Math.max(2, rect.width - 3)
        const h = Math.max(2, rect.height - 3)
        const showText = w > 54 && h > 28

        return (
          <g key={`${rect.datum.label}-${rect.index}`}>
            <rect
              x={rect.x + 1.5}
              y={rect.y + 1.5}
              width={w}
              height={h}
              rx={4}
              fill={getDatumColor(rect.datum, rect.index)}
              opacity={isDimmed ? 0.55 : 0.9}
              className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
              {...getInteractiveProps(
                `${rect.datum.label}: ${formatValue(rect.datum.value)}`,
                rect.index,
                onInspect,
              )}
            />
            {showText && (
              <text
                x={rect.x + 8}
                y={rect.y + 20}
                fontSize={11}
                fontWeight={600}
                fill="var(--am-color-surface)"
                pointerEvents="none"
              >
                {rect.datum.label}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function renderHeatmapChart(props: RendererProps) {
  const { data, series, safeHeight, title, formatValue, activeInspection, onInspect } = props
  const hasSeries = Boolean(series && series.length > 0)
  const plotLeft = hasSeries ? PAD_LEFT_WIDE : PAD_LEFT / 2
  const plotWidth = VIEWBOX_WIDTH - plotLeft - PAD_RIGHT
  const plotHeight = safeHeight - PAD_TOP - PAD_BOTTOM

  const rows = hasSeries && series ? series : [{ id: 'row-0', label: '', values: data.map((d) => d.value) }]
  const cols = hasSeries ? data.length : Math.min(data.length, Math.max(3, Math.ceil(Math.sqrt(data.length))))
  const rowCount = hasSeries ? rows.length : Math.ceil(data.length / cols)

  const allValues = hasSeries ? rows.flatMap((r) => r.values) : data.map((d) => d.value)
  const minVal = Math.min(...allValues)
  const maxVal = Math.max(...allValues)
  const span = maxVal === minVal ? 1 : maxVal - minVal

  const cellW = plotWidth / Math.max(cols, 1)
  const cellH = plotHeight / Math.max(rowCount, 1)

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${safeHeight}`}
      aria-label={title ? `${title} chart` : 'Heatmap chart'}
      className="w-full overflow-visible select-none"
      style={{ height: safeHeight }}
    >
      {hasSeries &&
        rows.map((r, rIdx) => (
          <text
            key={`${r.id}-${rIdx}`}
            x={plotLeft - 8}
            y={PAD_TOP + rIdx * cellH + cellH / 2 + 4}
            textAnchor="end"
            fontSize={11}
            fill="var(--am-color-muted)"
          >
            {r.label}
          </text>
        ))}

      {hasSeries
        ? rows.map((r, rIdx) =>
            data.map((datum, cIdx) => {
              const val = r.values[cIdx] ?? 0
              const intensity = 0.18 + ((val - minVal) / span) * 0.82
              const isActive =
                activeInspection?.index === cIdx && activeInspection?.seriesIndex === rIdx
              const isDimmed = activeInspection !== null && !isActive

              return (
                <rect
                  key={`${r.id}-${cIdx}`}
                  x={plotLeft + cIdx * cellW + 2}
                  y={PAD_TOP + rIdx * cellH + 2}
                  width={Math.max(4, cellW - 4)}
                  height={Math.max(4, cellH - 4)}
                  rx={4}
                  fill={r.color ?? 'var(--am-color-primary)'}
                  fillOpacity={intensity}
                  opacity={isDimmed ? 0.55 : 1}
                  className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                  {...getInteractiveProps(
                    `${datum.label} (${r.label}): ${formatValue(val)}`,
                    cIdx,
                    onInspect,
                    rIdx,
                  )}
                />
              )
            }),
          )
        : data.map((datum, i) => {
            const rIdx = Math.floor(i / cols)
            const cIdx = i % cols
            const intensity = 0.18 + ((datum.value - minVal) / span) * 0.82
            const isActive = activeInspection?.index === i
            const isDimmed = activeInspection !== null && !isActive

            return (
              <rect
                key={`${datum.label}-${i}`}
                x={plotLeft + cIdx * cellW + 2}
                y={PAD_TOP + rIdx * cellH + 2}
                width={Math.max(4, cellW - 4)}
                height={Math.max(4, cellH - 4)}
                rx={4}
                fill={datum.color ?? 'var(--am-color-primary)'}
                fillOpacity={intensity}
                opacity={isDimmed ? 0.55 : 1}
                className="cursor-pointer transition-opacity focus:outline-none focus-visible:stroke-am-focus focus-visible:stroke-2"
                {...getInteractiveProps(
                  `${datum.label}: ${formatValue(datum.value)}`,
                  i,
                  onInspect,
                )}
              />
            )
          })}

      {hasSeries &&
        data.map((datum, cIdx) => (
          <text
            key={`${datum.label}-${cIdx}-col`}
            x={plotLeft + cIdx * cellW + cellW / 2}
            y={safeHeight - 8}
            textAnchor="middle"
            fontSize={11}
            fill="var(--am-color-muted)"
          >
            {datum.label}
          </text>
        ))}
    </svg>
  )
}
