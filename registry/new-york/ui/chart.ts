import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Icon, type IconData } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * Charts drawn with SVG and HTML, in the theme's `--chart-*` colours.
 * shadcn/ui's chart wraps Recharts; these take the same `ChartConfig` and
 * draw the common kinds directly: area, bar, line, pie, radar and radial.
 * They need no JavaScript to show their tooltips (CSS hover), so they render
 * on the server as they look in the browser.
 *
 * ```ts
 * const config = {
 *   desktop: { label: "Desktop", color: "var(--chart-1)" },
 *   mobile: { label: "Mobile", color: "var(--chart-2)" }
 * } satisfies ChartConfig
 *
 * BarChart(h, { config, data, xKey: "month", series: ["desktop", "mobile"], class: "min-h-[200px] w-full" })
 * ```
 *
 * Each series reads its colour from `--color-<key>`, which the container
 * sets from `config`, so a class such as `fill-(--color-desktop)` works in
 * your own markup too.
 */

/** Each key a series, or a slice of a pie: its label, icon and colour. */
export type ChartConfig = Readonly<
  Record<
    string,
    {
      readonly label?: string | undefined
      readonly icon?: IconData | IconData | undefined
      readonly color?: string | undefined
      /** Colours for the light and the dark theme, instead of `color`. */
      readonly theme?: { readonly light: string; readonly dark: string } | undefined
    }
  >
>

/** One row of data: the x value and a number per series. */
export type ChartDatum = Readonly<Record<string, string | number>>

export type ChartIndicator = "dot" | "line" | "dashed"

export type ChartCurve = "natural" | "linear" | "step"

interface ClassOption {
  readonly class?: string | undefined
}

/** How a tooltip looks; `false` turns it off. */
export interface ChartTooltipOptions {
  readonly indicator?: ChartIndicator | undefined
  readonly hideLabel?: boolean | undefined
  readonly hideIndicator?: boolean | undefined
  /** Formats the label, the x value by default. */
  readonly labelFormat?: ((label: string) => string) | undefined
  /** Formats each value, `toLocaleString()` by default. */
  readonly valueFormat?: ((value: number) => string) | undefined
}

export interface ChartAxisOptions {
  /** Formats a tick, such as `(month) => month.slice(0, 3)`. */
  readonly format?: ((value: string) => string) | undefined
}

const keyId = (key: string) => key.replace(/[^a-zA-Z0-9_-]/g, "-")

/** `var(--color-<key>)`: a series' colour, inside a `ChartContainer`. */
export const chartColor = (key: string) => `var(--color-${keyId(key)})`

const numberOf = (datum: ChartDatum, key: string) => {
  const value = datum[key]
  return typeof value === "number" ? value : Number(value ?? 0)
}

const labelOf = (config: ChartConfig, key: string) => config[key]?.label ?? key

const defaultValueFormat = (value: number) => value.toLocaleString()

const chartIdOf = (config: ChartConfig, id: string | undefined) =>
  `chart-${keyId(id ?? Object.keys(config).join("-"))}`

const themeCss = (chartId: string, config: ChartConfig) => {
  const themed = Object.entries(config).filter(([, item]) => item.theme !== undefined)
  if (themed.length === 0) return null
  const block = (prefix: string, theme: "light" | "dark") =>
    `${prefix}[data-chart=${chartId}] {\n${
      themed.map(([key, item]) => `  --color-${keyId(key)}: ${item.theme![theme]};`).join("\n")
    }\n}`
  return `${block("", "light")}\n${block(".dark ", "dark")}`
}

/**
 * The box a chart draws in: sets `--color-<key>` for each entry of `config`
 * and sizes the chart, `aspect-video` by default. The chart functions below
 * draw one; use it directly to draw your own.
 */
export const ChartContainer = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly config: ChartConfig; readonly id?: string | undefined }
) => {
  const chartId = chartIdOf(options.config, options.id)
  const colors = Object.fromEntries(
    Object.entries(options.config).flatMap(([key, item]) =>
      item.color === undefined ? [] : [[`--color-${keyId(key)}`, item.color] as const]
    )
  )
  const css = themeCss(chartId, options.config)
  return h.div
    .class(cn("relative flex aspect-video justify-center text-xs", options.class))
    .attrs({ "data-slot": "chart", "data-chart": chartId })
    .style(colors)
    .forward((container) => (css === null ? container : container.children(h.el("style").children(css))))
}

/** One row of a tooltip. */
export interface ChartTooltipItem {
  readonly key: string
  readonly value: number
  /** Defaults to `chartColor(key)`. */
  readonly color?: string | undefined
}

/**
 * A tooltip's box: the label, then a row per item with its indicator, its
 * label from `config` and its value.
 */
export const ChartTooltipContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & ChartTooltipOptions & {
    readonly config: ChartConfig
    readonly label?: string | undefined
    readonly items: ReadonlyArray<ChartTooltipItem>
  }
) => {
  const indicator = options.indicator ?? "dot"
  const format = options.valueFormat ?? defaultValueFormat
  const label = options.label === undefined || options.hideLabel === true
    ? null
    : h.div.class("font-medium").children(options.labelFormat?.(options.label) ?? options.label)
  const nestLabel = options.items.length === 1 && indicator !== "dot"
  return h.div
    .class(cn("border-border/50 bg-background gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl grid min-w-32 items-start", options.class))
    .attr("data-slot", "chart-tooltip")
    .children(
      nestLabel ? null : label,
      h.div.class("grid gap-1.5").children(
        options.items.map((item) => {
          const config = options.config[item.key]
          const color = item.color ?? chartColor(item.key)
          return h.div
            .key(item.key)
            .class(
              cn(
                "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                indicator === "dot" && "items-center"
              )
            )
            .children(
              config?.icon !== undefined
                ? Icon(h, config.icon)
                : options.hideIndicator === true
                ? null
                : h.div
                  .class(
                    cn(
                      "shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)",
                      indicator === "dot" && "h-2.5 w-2.5",
                      indicator === "line" && "w-1",
                      indicator === "dashed" && "w-0 border-[1.5px] border-dashed bg-transparent",
                      nestLabel && indicator === "dashed" && "my-0.5"
                    )
                  )
                  .style({ "--color-bg": color, "--color-border": color }),
              h.div
                .class(cn("flex flex-1 justify-between leading-none", nestLabel ? "items-end" : "items-center"))
                .children(
                  h.div.class("grid gap-1.5").children(
                    nestLabel ? label : null,
                    h.span.class("text-muted-foreground").children(labelOf(options.config, item.key))
                  ),
                  h.span.class("text-foreground font-mono font-medium tabular-nums").children(format(item.value))
                )
            )
        })
      )
    )
}

/** The legend under (or over) a chart: a swatch or icon and a label per key. */
export const ChartLegendContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly config: ChartConfig
    readonly keys: ReadonlyArray<string>
    readonly hideIcon?: boolean | undefined
    readonly verticalAlign?: "top" | "bottom" | undefined
  }
) =>
  h.div
    .class(cn("flex items-center justify-center gap-4", options.verticalAlign === "top" ? "pb-3" : "pt-3", options.class))
    .attr("data-slot", "chart-legend")
    .children(
      options.keys.map((key) => {
        const config = options.config[key]
        return h.div
          .key(key)
          .class("flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground")
          .children(
            config?.icon !== undefined && options.hideIcon !== true
              ? Icon(h, config.icon)
              : h.div.class("h-2 w-2 shrink-0 rounded-[2px]").style({ backgroundColor: chartColor(key) }),
            labelOf(options.config, key)
          )
      })
    )

// Scales -----------------------------------------------------------------------

/** A round top for the y axis and its ticks: 1, 2 or 5 times a power of ten. */
const niceTicks = (min: number, max: number, count = 4) => {
  if (max === min) max = min + 1
  const raw = (max - min) / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= raw) ?? raw
  const low = Math.floor(min / step) * step
  const high = Math.ceil(max / step) * step
  const ticks: Array<number> = []
  for (let tick = low; tick <= high + step / 2; tick += step) ticks.push(Math.round(tick * 1e6) / 1e6)
  return { low, high, ticks }
}

type Point = readonly [number, number]

/** A path through `points` in `curve`'s shape; a monotone cubic for "natural". */
const linePath = (points: ReadonlyArray<Point>, curve: ChartCurve, move = true): string => {
  if (points.length === 0) return ""
  const [first, ...rest] = points
  const start = `${move ? "M" : "L"}${first![0]},${first![1]}`
  if (curve === "linear" || points.length < 3) return start + rest.map(([x, y]) => `L${x},${y}`).join("")
  if (curve === "step") {
    return start + rest.map(([x, y], index) => {
      const previous = points[index]!
      const middle = (previous[0] + x) / 2
      return `L${middle},${previous[1]}L${middle},${y}L${x},${y}`
    }).join("")
  }
  // Fritsch–Carlson monotone cubic: smooth without overshooting the data.
  const n = points.length
  const slopes: Array<number> = []
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1]![0] - points[i]![0]
    slopes.push(dx === 0 ? 0 : (points[i + 1]![1] - points[i]![1]) / dx)
  }
  const tangents: Array<number> = [slopes[0]!]
  for (let i = 1; i < n - 1; i++) {
    const a = slopes[i - 1]!
    const b = slopes[i]!
    tangents.push(a * b <= 0 ? 0 : (3 * a * b) / (Math.max(a, b) * 2 + Math.min(a, b)))
  }
  tangents.push(slopes[n - 2]!)
  let path = start
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i]!
    const [x1, y1] = points[i + 1]!
    const dx = (x1 - x0) / 3
    path += `C${x0 + dx},${y0 + dx * tangents[i]!},${x1 - dx},${y1 - dx * tangents[i + 1]!},${x1},${y1}`
  }
  return path
}

// Cartesian charts ---------------------------------------------------------------

interface CartesianOptions extends ClassOption {
  readonly config: ChartConfig
  readonly data: ReadonlyArray<ChartDatum>
  /** The key of each row's x value, such as "month". */
  readonly xKey: string
  /** The keys of the series to draw, in order. */
  readonly series: ReadonlyArray<string>
  readonly id?: string | undefined
  /** Stacks the series on each other. */
  readonly stacked?: boolean | undefined
  /** Horizontal grid lines by default; `"both"` adds vertical ones. */
  readonly grid?: boolean | "horizontal" | "vertical" | "both" | undefined
  readonly xAxis?: false | ChartAxisOptions | undefined
  /** Off by default. */
  readonly yAxis?: boolean | ChartAxisOptions | undefined
  readonly tooltip?: false | ChartTooltipOptions | undefined
  readonly legend?: boolean | undefined
}

interface Frame {
  readonly low: number
  readonly high: number
  readonly ticks: ReadonlyArray<number>
  /** A value's distance from the top, in percent. */
  readonly y: (value: number) => number
}

const frameOf = (options: CartesianOptions, padToZero: boolean): Frame => {
  const values = options.data.flatMap((datum) =>
    options.stacked === true
      ? [options.series.reduce((sum, key) => sum + Math.max(numberOf(datum, key), 0), 0), options.series.reduce((sum, key) => sum + Math.min(numberOf(datum, key), 0), 0)]
      : options.series.map((key) => numberOf(datum, key))
  )
  const min = Math.min(padToZero ? 0 : Infinity, ...values)
  const max = Math.max(padToZero ? 0 : -Infinity, ...values)
  const { low, high, ticks } = niceTicks(min, max)
  return { low, high, ticks, y: (value) => (high === low ? 100 : ((high - value) / (high - low)) * 100) }
}

const marginsOf = (options: CartesianOptions) => ({
  top: 8,
  right: 12,
  bottom: options.xAxis === false ? 8 : 28,
  left: options.yAxis === undefined || options.yAxis === false ? 12 : 44
})

const axisFormat = (axis: boolean | ChartAxisOptions | undefined, value: string) =>
  typeof axis === "object" && axis.format !== undefined ? axis.format(value) : value

/**
 * The frame every cartesian chart shares: the grid, the axes, the hover
 * columns with their tooltips, and the legend, around `plot`.
 */
const cartesian = <Msg>(
  h: Html.H<Msg>,
  options: CartesianOptions,
  frame: Frame,
  /** Where row `index` sits across the plot, in percent, and its band width. */
  column: (index: number) => { readonly center: number; readonly width: number },
  plot: ReadonlyArray<View.Input<Msg, never>>,
  cursor: "line" | "band"
) => {
  const margins = marginsOf(options)
  const grid = options.grid ?? true
  const horizontalLines = grid === true || grid === "horizontal" || grid === "both"
  const verticalLines = grid === "vertical" || grid === "both"
  const tooltip = options.tooltip
  const showX = options.xAxis !== false
  const showY = options.yAxis !== undefined && options.yAxis !== false
  const count = options.data.length
  // Thin the x labels out so they don't collide: about one per 48px of a 500px chart.
  const every = Math.max(1, Math.ceil(count / 10))
  return h.div.class("flex size-full flex-col").children(
    h.div.class("relative min-h-0 flex-1").children(
      h.div
        .class("absolute")
        .style({ top: `${margins.top}px`, right: `${margins.right}px`, bottom: `${margins.bottom}px`, left: `${margins.left}px` })
        .children(
          // Grid
          horizontalLines
            ? frame.ticks.map((tick) =>
              h.div
                .key(`h${tick}`)
                .class("border-border/50 pointer-events-none absolute inset-x-0 border-t border-dashed")
                .style({ top: `${frame.y(tick)}%` })
            )
            : null,
          verticalLines
            ? options.data.map((_, index) =>
              h.div
                .key(`v${index}`)
                .class("border-border/50 pointer-events-none absolute inset-y-0 border-l border-dashed")
                .style({ left: `${column(index).center}%` })
            )
            : null,
          // Y axis
          showY
            ? frame.ticks.map((tick) =>
              h.span
                .key(`y${tick}`)
                .class("text-muted-foreground pointer-events-none absolute right-full -translate-y-1/2 pr-2 tabular-nums")
                .style({ top: `${frame.y(tick)}%` })
                .children(axisFormat(options.yAxis, tick.toLocaleString()))
            )
            : null,
          // X axis
          showX
            ? options.data.map((datum, index) =>
              index % every === 0
                ? h.span
                  .key(`x${index}`)
                  .class("text-muted-foreground pointer-events-none absolute top-full -translate-x-1/2 pt-2 whitespace-nowrap")
                  .style({ left: `${column(index).center}%` })
                  .children(axisFormat(options.xAxis, String(datum[options.xKey] ?? "")))
                : null
            )
            : null,
          ...plot,
          // Hover columns, each with its cursor and tooltip
          tooltip === false
            ? null
            : options.data.map((datum, index) => {
              const { center, width } = column(index)
              const label = String(datum[options.xKey] ?? "")
              return h.div
                .key(`t${index}`)
                .class("group/column absolute inset-y-0 z-10")
                .style({ left: `${center - width / 2}%`, width: `${width}%` })
                .children(
                  cursor === "band"
                    ? h.div.class("bg-muted pointer-events-none absolute inset-0 -z-10 opacity-0 mix-blend-multiply group-hover/column:opacity-60 dark:mix-blend-screen dark:group-hover/column:opacity-20")
                    : h.div.class("bg-border pointer-events-none absolute inset-y-0 left-1/2 w-px opacity-0 group-hover/column:opacity-100"),
                  ChartTooltipContent(h, {
                    ...tooltip,
                    config: options.config,
                    label,
                    items: options.series.map((key) => ({ key, value: numberOf(datum, key) })),
                    class: cn(
                      "pointer-events-none invisible absolute top-0 group-hover/column:visible",
                      center > 60 ? "right-full mr-2" : "left-full ml-2"
                    )
                  })
                )
            })
        )
    ),
    options.legend === true ? ChartLegendContent(h, { config: options.config, keys: options.series }) : null
  )
}

const pointColumn = (count: number) => (index: number) => ({
  center: count <= 1 ? 50 : (index / (count - 1)) * 100,
  width: count <= 1 ? 100 : 100 / (count - 1)
})

const bandColumn = (count: number) => (index: number) => ({
  center: ((index + 0.5) / count) * 100,
  width: 100 / count
})

/** For each series, the bottom and top of each row's segment, stacked or not. */
const stacksOf = (options: CartesianOptions) => {
  const below = options.data.map(() => 0)
  const above = options.data.map(() => 0)
  return options.series.map((key) =>
    options.data.map((datum, index) => {
      const value = numberOf(datum, key)
      if (options.stacked !== true) return [0, value] as const
      if (value >= 0) {
        const start = above[index]!
        above[index] = start + value
        return [start, start + value] as const
      }
      const start = below[index]!
      below[index] = start + value
      return [start, start + value] as const
    })
  )
}

const plotSvg = <Msg>(h: Html.H<Msg>) =>
  h.svg
    .class("pointer-events-none absolute inset-0 size-full overflow-visible")
    .attrs({ viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" })

export interface AreaChartOptions extends CartesianOptions {
  readonly curve?: ChartCurve | undefined
  /** How opaque the fills are; 0.4 by default. */
  readonly fillOpacity?: number | undefined
  /** Fills with a gradient that fades downwards. */
  readonly gradient?: boolean | undefined
}

/** An area chart: a filled curve per series, stacked with `stacked`. */
export const AreaChart = <Msg>(h: Html.H<Msg>, options: AreaChartOptions) => {
  const frame = frameOf(options, true)
  const column = pointColumn(options.data.length)
  const stacks = stacksOf(options)
  const curve = options.curve ?? "natural"
  const chartId = chartIdOf(options.config, options.id)
  const svg = plotSvg(h).children(
    options.gradient === true
      ? h.el("defs").children(
        options.series.map((key) =>
          h.el("linearGradient").key(key).attrs({ id: `${chartId}-fill-${keyId(key)}`, x1: "0", y1: "0", x2: "0", y2: "1" }).children(
            h.el("stop").attrs({ offset: "5%", "stop-color": chartColor(key), "stop-opacity": "0.8" }),
            h.el("stop").attrs({ offset: "95%", "stop-color": chartColor(key), "stop-opacity": "0.1" })
          )
        )
      )
      : null,
    // The last series draws first, so the first sits on top as in Recharts' order.
    [...options.series.keys()].reverse().map((at) => {
      const key = options.series[at]!
      const top = stacks[at]!.map(([, end], index) => [column(index).center, frame.y(end)] as const)
      const bottom = stacks[at]!.map(([start], index) => [column(index).center, frame.y(start)] as const).reverse()
      return h.el("g").key(key).children(
        h.el("path").attrs({
          d: `${linePath(top, curve)}${linePath(bottom, curve, false)}Z`,
          fill: options.gradient === true ? `url(#${chartId}-fill-${keyId(key)})` : chartColor(key),
          "fill-opacity": options.gradient === true ? "1" : String(options.fillOpacity ?? 0.4),
          stroke: "none"
        }),
        h.el("path").attrs({
          d: linePath(top, curve),
          fill: "none",
          stroke: chartColor(key),
          "stroke-width": "1.5",
          "vector-effect": "non-scaling-stroke"
        })
      )
    })
  )
  return ChartContainer(h, options).children(cartesian(h, options, frame, column, [svg], "line"))
}

export interface LineChartOptions extends CartesianOptions {
  readonly curve?: ChartCurve | undefined
  /** Draws a dot on each point. */
  readonly dots?: boolean | undefined
  /** Prints each value above its point. */
  readonly labels?: boolean | undefined
}

/** A line chart: a line per series. */
export const LineChart = <Msg>(h: Html.H<Msg>, options: LineChartOptions) => {
  const frame = frameOf(options, false)
  const column = pointColumn(options.data.length)
  const curve = options.curve ?? "natural"
  const svg = plotSvg(h).children(
    options.series.map((key) =>
      h.el("path").key(key).attrs({
        d: linePath(options.data.map((datum, index) => [column(index).center, frame.y(numberOf(datum, key))] as const), curve),
        fill: "none",
        stroke: chartColor(key),
        "stroke-width": "2",
        "vector-effect": "non-scaling-stroke"
      })
    )
  )
  const marks = options.series.flatMap((key) =>
    options.data.map((datum, index) => {
      const value = numberOf(datum, key)
      return h.div
        .key(`${key}-${index}`)
        .class("pointer-events-none absolute")
        .style({ left: `${column(index).center}%`, top: `${frame.y(value)}%` })
        .children(
          options.dots === true
            ? h.span.class("absolute size-2 -translate-1/2 rounded-full").style({ backgroundColor: chartColor(key) })
            : null,
          options.labels === true
            ? h.span.class("text-foreground absolute bottom-2 -translate-x-1/2 text-xs whitespace-nowrap").children(value.toLocaleString())
            : null
        )
    })
  )
  return ChartContainer(h, options).children(
    cartesian(h, options, frame, column, [svg, ...(options.dots === true || options.labels === true ? marks : [])], "line")
  )
}

export interface BarChartOptions extends CartesianOptions {
  /** `"horizontal"` lays bars along the y axis instead, one row per datum. */
  readonly layout?: "vertical" | "horizontal" | undefined
  /** Corner radius in px; 4 by default. */
  readonly radius?: number | undefined
  /** Prints each value at the end of its bar. */
  readonly labels?: boolean | undefined
  /** Colours a bar by its datum instead of its series: `(datum, key) => "var(--chart-2)"`. */
  readonly barColor?: ((datum: ChartDatum, key: string) => string) | undefined
}

/**
 * A bar chart: a bar per series in each row, side by side or `stacked`.
 * Negative values hang below the zero line.
 */
export const BarChart = <Msg>(h: Html.H<Msg>, options: BarChartOptions) => {
  if (options.layout === "horizontal") return horizontalBarChart(h, options)
  const frame = frameOf(options, true)
  const count = options.data.length
  const column = bandColumn(count)
  const stacks = stacksOf(options)
  const radius = options.radius ?? 4
  const lanes = options.stacked === true ? 1 : options.series.length
  const bars = options.series.flatMap((key, at) =>
    options.data.map((datum, index) => {
      const [start, end] = stacks[at]![index]!
      const { center, width } = column(index)
      const inner = width * 0.8
      const laneWidth = inner / lanes
      const lane = options.stacked === true ? 0 : at
      const left = center - inner / 2 + lane * laneWidth
      const top = frame.y(Math.max(start, end))
      const bottom = frame.y(Math.min(start, end))
      const negative = end < start
      const topmost = options.stacked !== true || at === options.series.length - 1
      return h.div
        .key(`${key}-${index}`)
        .class("pointer-events-none absolute")
        .style({
          left: `calc(${left}% + 1px)`,
          width: `calc(${laneWidth}% - 2px)`,
          top: `${top}%`,
          height: `${bottom - top}%`,
          backgroundColor: options.barColor?.(datum, key) ?? chartColor(key),
          borderRadius: options.stacked === true
            ? topmost
              ? `${radius}px ${radius}px 0 0`
              : at === 0
              ? `0 0 ${radius}px ${radius}px`
              : "0"
            : negative
            ? `0 0 ${radius}px ${radius}px`
            : `${radius}px ${radius}px 0 0`
        })
        .children(
          options.labels === true && topmost
            ? h.span
              .class(cn("text-foreground absolute left-1/2 -translate-x-1/2 text-xs whitespace-nowrap", negative ? "top-full pt-1" : "bottom-full pb-1"))
              .children(numberOf(datum, key).toLocaleString())
            : null
        )
    })
  )
  return ChartContainer(h, options).children(cartesian(h, options, frame, column, bars, "band"))
}

/** Bars along the y axis: one row per datum, the value across. */
const horizontalBarChart = <Msg>(h: Html.H<Msg>, options: BarChartOptions) => {
  const frame = frameOf(options, true)
  const count = options.data.length
  const stacks = stacksOf(options)
  const radius = options.radius ?? 4
  const lanes = options.stacked === true ? 1 : options.series.length
  const x = (value: number) => 100 - frame.y(value)
  const showLabels = options.yAxis !== false
  const margins = { top: 4, right: options.labels === true ? 40 : 12, bottom: 4, left: showLabels ? 72 : 8 }
  const tooltip = options.tooltip
  return ChartContainer(h, options).children(
    h.div.class("flex size-full flex-col").children(
      h.div.class("relative min-h-0 flex-1").children(
        h.div
          .class("absolute")
          .style({ top: `${margins.top}px`, right: `${margins.right}px`, bottom: `${margins.bottom}px`, left: `${margins.left}px` })
          .children(
            (options.grid ?? false) !== false
              ? frame.ticks.map((tick) =>
                h.div
                  .key(`v${tick}`)
                  .class("border-border/50 pointer-events-none absolute inset-y-0 border-l border-dashed")
                  .style({ left: `${x(tick)}%` })
              )
              : null,
            options.data.map((datum, index) => {
              const band = 100 / count
              const label = String(datum[options.xKey] ?? "")
              return h.div
                .key(`r${index}`)
                .class("group/column absolute inset-x-0")
                .style({ top: `${index * band}%`, height: `${band}%` })
                .children(
                  showLabels
                    ? h.span
                      .class("text-muted-foreground pointer-events-none absolute top-1/2 right-full -translate-y-1/2 pr-2 whitespace-nowrap")
                      .children(axisFormat(options.yAxis === true ? undefined : options.yAxis, label))
                    : null,
                  tooltip === false
                    ? null
                    : h.div.class("bg-muted pointer-events-none absolute inset-0 opacity-0 group-hover/column:opacity-50"),
                  options.series.map((key, at) => {
                    const [start, end] = stacks[at]![index]!
                    const lane = options.stacked === true ? 0 : at
                    const laneHeight = 80 / lanes
                    const left = x(Math.min(start, end))
                    const right = x(Math.max(start, end))
                    const topmost = options.stacked !== true || at === options.series.length - 1
                    return h.div
                      .key(key)
                      .class("pointer-events-none absolute")
                      .style({
                        top: `calc(${10 + lane * laneHeight}% + 1px)`,
                        height: `calc(${laneHeight}% - 2px)`,
                        left: `${left}%`,
                        width: `${right - left}%`,
                        backgroundColor: options.barColor?.(datum, key) ?? chartColor(key),
                        borderRadius: topmost ? `0 ${radius}px ${radius}px 0` : "0"
                      })
                      .children(
                        options.labels === true && topmost
                          ? h.span
                            .class("text-foreground absolute top-1/2 left-full -translate-y-1/2 pl-2 text-xs whitespace-nowrap")
                            .children(numberOf(datum, key).toLocaleString())
                          : null
                      )
                  }),
                  tooltip === false
                    ? null
                    : ChartTooltipContent(h, {
                      ...tooltip,
                      config: options.config,
                      label,
                      items: options.series.map((key) => ({ key, value: numberOf(datum, key) })),
                      class: "pointer-events-none invisible absolute top-full left-1/2 z-10 mt-1 -translate-x-1/2 group-hover/column:visible"
                    })
                )
            })
          )
      ),
      options.legend === true ? ChartLegendContent(h, { config: options.config, keys: options.series }) : null
    )
  )
}

// Polar charts -------------------------------------------------------------------

/** The size polar charts are drawn at; they scale to their container. */
const BOX = 250
const CENTER = BOX / 2

/** A point at `angle` degrees, counter-clockwise from 3 o'clock, as in Recharts. */
const polar = (radius: number, angle: number): Point => {
  const radians = (angle * Math.PI) / 180
  return [CENTER + radius * Math.cos(radians), CENTER - radius * Math.sin(radians)]
}

/** A ring segment from `start` to `end` degrees, counter-clockwise. */
const arcPath = (inner: number, outer: number, start: number, end: number) => {
  const sweep = end - start
  if (Math.abs(sweep) >= 359.999) {
    // A full ring: two half arcs each way.
    const [ox, oy] = polar(outer, start)
    const [ox2, oy2] = polar(outer, start + 180)
    const outerRing = `M${ox},${oy}A${outer},${outer} 0 1 0 ${ox2},${oy2}A${outer},${outer} 0 1 0 ${ox},${oy}Z`
    if (inner <= 0) return outerRing
    const [ix, iy] = polar(inner, start)
    const [ix2, iy2] = polar(inner, start + 180)
    return `${outerRing}M${ix},${iy}A${inner},${inner} 0 1 1 ${ix2},${iy2}A${inner},${inner} 0 1 1 ${ix},${iy}Z`
  }
  const large = Math.abs(sweep) > 180 ? 1 : 0
  const toward = sweep > 0 ? 0 : 1
  const [x0, y0] = polar(outer, start)
  const [x1, y1] = polar(outer, end)
  if (inner <= 0) return `M${CENTER},${CENTER}L${x0},${y0}A${outer},${outer} 0 ${large} ${toward} ${x1},${y1}Z`
  const [x2, y2] = polar(inner, end)
  const [x3, y3] = polar(inner, start)
  return `M${x0},${y0}A${outer},${outer} 0 ${large} ${toward} ${x1},${y1}L${x2},${y2}A${inner},${inner} 0 ${large} ${1 - toward} ${x3},${y3}Z`
}

/** A tooltip inside an SVG: shown while its `group/slice` is hovered. */
const svgTooltip = <Msg>(h: Html.H<Msg>, at: Point, content: View.Input<Msg, never>) =>
  h.el("foreignObject")
    .attr("class", "pointer-events-none invisible overflow-visible group-hover/slice:visible")
    .attrs({ x: String(Math.min(at[0], BOX - 140)), y: String(Math.min(at[1], BOX - 60)), width: "1", height: "1" })
    .children(h.div.class("w-max").children(content))

/** Text in the middle of a donut or radial chart: a big value over a caption. */
export interface ChartCenterLabel {
  readonly value: string
  readonly label?: string | undefined
}

const centerText = <Msg>(h: Html.H<Msg>, label: ChartCenterLabel | undefined) =>
  label === undefined
    ? null
    : h.el("text").attrs({ x: String(CENTER), y: String(CENTER), "text-anchor": "middle", "dominant-baseline": "middle" }).children(
      h.el("tspan").attr("class", "fill-foreground text-3xl font-bold").attrs({ x: String(CENTER), y: String(label.label === undefined ? CENTER : CENTER - 8) }).children(label.value),
      label.label === undefined
        ? null
        : h.el("tspan").attr("class", "fill-muted-foreground").attrs({ x: String(CENTER), y: String(CENTER + 16) }).children(label.label)
    )

const polarSvg = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-full overflow-visible").attrs({ viewBox: `0 0 ${BOX} ${BOX}`, role: "img" })

export interface PieChartOptions extends ClassOption {
  readonly config: ChartConfig
  readonly data: ReadonlyArray<ChartDatum>
  /** The key of each slice's name, which also keys its colour in `config`. */
  readonly nameKey: string
  readonly valueKey: string
  readonly id?: string | undefined
  /** Makes a donut: the hole's radius, of 250. */
  readonly innerRadius?: number | undefined
  /** Spaces the slices, in degrees. */
  readonly paddingAngle?: number | undefined
  /** Prints each value by its slice. */
  readonly labels?: boolean | undefined
  readonly centerLabel?: ChartCenterLabel | undefined
  /** Pulls the slice at this index out a little. */
  readonly activeIndex?: number | undefined
  readonly tooltip?: false | ChartTooltipOptions | undefined
  readonly legend?: boolean | undefined
}

/**
 * A pie chart, or a donut with `innerRadius`. Each slice is a row of `data`:
 * its colour is `--color-<name>`, so key `config` by the names.
 */
export const PieChart = <Msg>(h: Html.H<Msg>, options: PieChartOptions) => {
  const total = options.data.reduce((sum, datum) => sum + numberOf(datum, options.valueKey), 0)
  const outer = 100
  const inner = options.innerRadius ?? 0
  const padding = options.paddingAngle ?? 0
  let angle = 90
  const slices = options.data.map((datum, index) => {
    const name = String(datum[options.nameKey] ?? index)
    const value = numberOf(datum, options.valueKey)
    const sweep = total === 0 ? 0 : (value / total) * 360
    const start = angle
    angle -= sweep
    const middle = start - sweep / 2
    const active = options.activeIndex === index
    return h.el("g").key(name).attr("class", "group/slice").children(
      h.el("path").attrs({
        d: arcPath(inner, active ? outer + 10 : outer, start - padding / 2, start - sweep + padding / 2),
        fill: chartColor(name)
      }),
      options.labels === true
        ? h.el("text")
          .attr("class", "fill-foreground text-xs")
          .attrs({ x: String(polar(outer + 14, middle)[0]), y: String(polar(outer + 14, middle)[1]), "text-anchor": "middle", "dominant-baseline": "middle" })
          .children(value.toLocaleString())
        : null,
      options.tooltip === false
        ? null
        : svgTooltip(
          h,
          polar((inner + outer) / 2, middle),
          ChartTooltipContent(h, {
            hideLabel: true,
            ...options.tooltip,
            config: options.config,
            items: [{ key: name, value }]
          })
        )
    )
  })
  return ChartContainer(h, { ...options, class: cn("mx-auto aspect-square max-h-[250px]", options.class) }).children(
    h.div.class("flex size-full flex-col").children(
      polarSvg(h).children(slices, centerText(h, options.centerLabel)),
      options.legend === true
        ? ChartLegendContent(h, {
          config: options.config,
          keys: options.data.map((datum, index) => String(datum[options.nameKey] ?? index)),
          class: "flex-wrap gap-2 *:basis-1/4 *:justify-center"
        })
        : null
    )
  )
}

export interface RadarChartOptions extends ClassOption {
  readonly config: ChartConfig
  readonly data: ReadonlyArray<ChartDatum>
  /** The key of each spoke's name, such as "month". */
  readonly axisKey: string
  readonly series: ReadonlyArray<string>
  readonly id?: string | undefined
  /** `"circle"` draws round grid lines. */
  readonly gridType?: "polygon" | "circle" | undefined
  /** Hides the grid, or keeps only its outer ring with `"outer"`. */
  readonly grid?: boolean | "outer" | undefined
  /** How opaque the fills are; 0.6 by default, 0 for lines only. */
  readonly fillOpacity?: number | undefined
  readonly dots?: boolean | undefined
  readonly tooltip?: false | ChartTooltipOptions | undefined
  readonly legend?: boolean | undefined
}

/** A radar chart: a polygon per series over spokes, one spoke per row. */
export const RadarChart = <Msg>(h: Html.H<Msg>, options: RadarChartOptions) => {
  const count = options.data.length
  const max = niceTicks(0, Math.max(0, ...options.data.flatMap((datum) => options.series.map((key) => numberOf(datum, key))))).high
  const radius = 90
  const angleOf = (index: number) => 90 - (index * 360) / count
  const at = (index: number, value: number) => polar(max === 0 ? 0 : (value / max) * radius, angleOf(index))
  const levels = options.grid === "outer" ? [1] : [0.2, 0.4, 0.6, 0.8, 1]
  const grid = options.grid === false
    ? null
    : h.el("g").attr("class", "stroke-border").attr("fill", "none").children(
      levels.map((level) =>
        options.gridType === "circle"
          ? h.el("circle").key(String(level)).attrs({ cx: String(CENTER), cy: String(CENTER), r: String(radius * level) })
          : h.el("polygon").key(String(level)).attr(
            "points",
            options.data.map((_, index) => polar(radius * level, angleOf(index)).join(",")).join(" ")
          )
      ),
      options.grid === "outer"
        ? null
        : options.data.map((_, index) => {
          const [x, y] = polar(radius, angleOf(index))
          return h.el("line").key(`s${index}`).attrs({ x1: String(CENTER), y1: String(CENTER), x2: String(x), y2: String(y) })
        })
    )
  const labels = options.data.map((datum, index) => {
    const [x, y] = polar(radius + 16, angleOf(index))
    return h.el("text")
      .key(`l${index}`)
      .attr("class", "fill-muted-foreground text-xs")
      .attrs({ x: String(x), y: String(y), "text-anchor": Math.abs(x - CENTER) < 4 ? "middle" : x > CENTER ? "start" : "end", "dominant-baseline": "middle" })
      .children(String(datum[options.axisKey] ?? ""))
  })
  const shapes = options.series.map((key) =>
    h.el("g").key(key).children(
      h.el("polygon").attrs({
        points: options.data.map((datum, index) => at(index, numberOf(datum, key)).join(",")).join(" "),
        fill: chartColor(key),
        "fill-opacity": String(options.fillOpacity ?? 0.6),
        stroke: chartColor(key),
        "stroke-width": (options.fillOpacity ?? 0.6) === 0 ? "2" : "0"
      }),
      options.dots === true
        ? options.data.map((datum, index) => {
          const [x, y] = at(index, numberOf(datum, key))
          return h.el("circle").key(String(index)).attrs({ cx: String(x), cy: String(y), r: "4", fill: chartColor(key), "fill-opacity": "1" })
        })
        : null
    )
  )
  // A wedge per spoke that shows its tooltip on hover.
  const hovers = options.tooltip === false ? null : options.data.map((datum, index) => {
    const half = 180 / count
    return h.el("g").key(`h${index}`).attr("class", "group/slice").children(
      h.el("path").attrs({ d: arcPath(0, radius + 8, angleOf(index) + half, angleOf(index) - half), fill: "transparent" }),
      svgTooltip(
        h,
        polar(radius * 0.6, angleOf(index)),
        ChartTooltipContent(h, {
          ...(options.tooltip ?? {}),
          config: options.config,
          label: String(datum[options.axisKey] ?? ""),
          items: options.series.map((key) => ({ key, value: numberOf(datum, key) }))
        })
      )
    )
  })
  return ChartContainer(h, { ...options, class: cn("mx-auto aspect-square max-h-[250px]", options.class) }).children(
    h.div.class("flex size-full flex-col").children(
      polarSvg(h).children(grid, shapes, labels, hovers),
      options.legend === true ? ChartLegendContent(h, { config: options.config, keys: options.series }) : null
    )
  )
}

export interface RadialChartOptions extends ClassOption {
  readonly config: ChartConfig
  readonly data: ReadonlyArray<ChartDatum>
  readonly id?: string | undefined
  /**
   * The key of each ring's name, which keys its colour in `config`. With
   * `stacked`, the rings are the `series` of the single row instead.
   */
  readonly nameKey?: string | undefined
  readonly valueKey?: string | undefined
  /** Stacks these keys of the first row in one ring. */
  readonly series?: ReadonlyArray<string> | undefined
  readonly stacked?: boolean | undefined
  /** In degrees, counter-clockwise from 3 o'clock: 0 and 360 by default. */
  readonly startAngle?: number | undefined
  readonly endAngle?: number | undefined
  /** Of 250; 30 and 110 by default. */
  readonly innerRadius?: number | undefined
  readonly outerRadius?: number | undefined
  /** The value a full sweep stands for; the largest value by default. */
  readonly max?: number | undefined
  /** Draws each ring's track under it. */
  readonly background?: boolean | undefined
  /** Draws circles behind the rings, as Recharts' `PolarGrid`. */
  readonly grid?: boolean | undefined
  /** Rounds the ends of the rings. */
  readonly rounded?: boolean | undefined
  readonly centerLabel?: ChartCenterLabel | undefined
  readonly tooltip?: false | ChartTooltipOptions | undefined
  readonly legend?: boolean | undefined
}

/** A radial bar chart: a ring per row, each as long as its value. */
export const RadialChart = <Msg>(h: Html.H<Msg>, options: RadialChartOptions) => {
  const start = options.startAngle ?? 0
  const end = options.endAngle ?? 360
  const inner = options.innerRadius ?? 30
  const outer = options.outerRadius ?? 110
  const valueKey = options.valueKey ?? "value"
  const nameKey = options.nameKey ?? "name"
  const tooltip = (key: string, value: number) =>
    options.tooltip === false
      ? null
      : ChartTooltipContent(h, { hideLabel: true, ...options.tooltip, config: options.config, items: [{ key, value }] })
  const rings = (() => {
    if (options.stacked === true) {
      const datum = options.data[0] ?? {}
      const keys = options.series ?? []
      const total = options.max ?? keys.reduce((sum, key) => sum + numberOf(datum, key), 0)
      let angle = start
      return keys.map((key) => {
        const value = numberOf(datum, key)
        const sweep = total === 0 ? 0 : ((end - start) * value) / total
        const from = angle
        angle += sweep
        return h.el("g").key(key).attr("class", "group/slice").children(
          h.el("path").attrs({
            d: arcPath(inner, outer, from, from + sweep),
            fill: chartColor(key),
            stroke: options.rounded === true ? chartColor(key) : "none",
            "stroke-width": options.rounded === true ? "4" : "0",
            "stroke-linejoin": "round"
          }),
          svgTooltip(h, polar((inner + outer) / 2, from + sweep / 2), tooltip(key, value))
        )
      })
    }
    const max = options.max ?? Math.max(0, ...options.data.map((datum) => numberOf(datum, valueKey)))
    const count = options.data.length
    const band = count === 0 ? 0 : (outer - inner) / count
    return options.data.map((datum, index) => {
      const name = String(datum[nameKey] ?? index)
      const value = numberOf(datum, valueKey)
      const ringInner = inner + index * band + band * 0.1
      const ringOuter = inner + (index + 1) * band - band * 0.1
      const sweep = max === 0 ? 0 : ((end - start) * value) / max
      const middle = (ringInner + ringOuter) / 2
      const width = ringOuter - ringInner
      return h.el("g").key(name).attr("class", "group/slice").children(
        options.background === true
          ? h.el("path").attr("class", "fill-muted").attr("d", arcPath(ringInner, ringOuter, start, end))
          : null,
        options.rounded === true && Math.abs(sweep) < 359.999
          ? h.el("path").attrs({
            d: (() => {
              const [x0, y0] = polar(middle, start)
              const [x1, y1] = polar(middle, start + sweep)
              return `M${x0},${y0}A${middle},${middle} 0 ${Math.abs(sweep) > 180 ? 1 : 0} ${sweep > 0 ? 0 : 1} ${x1},${y1}`
            })(),
            fill: "none",
            stroke: chartColor(name),
            "stroke-width": String(width),
            "stroke-linecap": "round"
          })
          : h.el("path").attrs({ d: arcPath(ringInner, ringOuter, start, start + sweep), fill: chartColor(name) }),
        svgTooltip(h, polar(middle, start + sweep / 2), tooltip(name, value))
      )
    })
  })()
  const grid = options.grid === true
    ? h.el("g").attr("class", "stroke-border").attr("fill", "none").children(
      [inner, (inner + outer) / 2, outer].map((r) =>
        h.el("circle").key(String(r)).attrs({ cx: String(CENTER), cy: String(CENTER), r: String(r) })
      )
    )
    : null
  const keys = options.stacked === true
    ? options.series ?? []
    : options.data.map((datum, index) => String(datum[nameKey] ?? index))
  return ChartContainer(h, { ...options, class: cn("mx-auto aspect-square max-h-[250px]", options.class) }).children(
    h.div.class("flex size-full flex-col").children(
      polarSvg(h).children(grid, rings, centerText(h, options.centerLabel)),
      options.legend === true ? ChartLegendContent(h, { config: options.config, keys }) : null
    )
  )
}
