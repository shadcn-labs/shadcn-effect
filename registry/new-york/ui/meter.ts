import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Meter as MeterPrimitive } from "effect/ui/kit"
import { cn } from "@/registry/new-york/lib/utils"

type MeterParts = Component.Headless.Parts<typeof MeterPrimitive>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The outer element, `role="meter"`: a grid with the label and the value on
 * one row and the track below. Use it inside `MeterPrimitive`'s `view` for
 * custom layouts.
 */
export const MeterRoot = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter
    .root(h.div.class(cn("flex flex-wrap gap-3", options.class)))
    .attr("data-slot", "meter")

/** What the meter measures. The meter points at it with `aria-labelledby`. */
export const MeterLabel = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter.label(h.span.class(cn("text-sm font-medium", options.class))).attr("data-slot", "meter-label")

/** The value as text, a percentage unless `valueText` says otherwise. */
export const MeterValue = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter
    .value(h.span.class(cn("text-muted-foreground ml-auto text-sm tabular-nums", options.class)))
    .attr("data-slot", "meter-value")

/** The meter's background. Draw `MeterIndicator` inside it. */
export const MeterTrack = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter
    .track(h.div.class(cn("bg-muted h-1 rounded-full relative flex w-full items-center overflow-x-hidden", options.class)))
    .attr("data-slot", "meter-track")

/** The filled part, as wide as the value's share of the range. */
export const MeterIndicator = <Msg>(h: Html.H<Msg>, meter: MeterParts, options: ClassOption = {}) =>
  meter
    .indicator(h.div.class(cn("bg-primary h-full transition-all", options.class)))
    .attr("data-slot", "meter-indicator")

/**
 * A meter for a measurement within a known range, such as disk usage,
 * styled like the progress bar. With a `label`, it shows the label and the
 * value above the bar; without one, name it with `aria-label` in `attrs`.
 *
 * ```ts
 * Meter(h, { props: { value: 12, max: 16, valueText: "12 of 16 GB" }, label: "Storage" })
 * ```
 */
export const Meter = <Msg>(
  h: Html.H<Msg>,
  options: View.Child.Options<typeof MeterPrimitive.props.Type, never, NoInfer<Msg>> & {
    readonly class?: string | undefined
    /** Text drawn as the label, with the value beside it. */
    readonly label?: string | undefined
    readonly attrs?: Readonly<Record<string, string | undefined>> | undefined
  }
) => {
  const { attrs, class: className, label, ...child } = options
  return MeterPrimitive(h, {
    ...child,
    view: (meter) =>
      MeterRoot(h, meter, { class: className })
        .attrs(attrs ?? {})
        .children(
          label === undefined ? [] : [MeterLabel(h, meter).children(label), MeterValue(h, meter)],
          MeterTrack(h, meter).children(MeterIndicator(h, meter))
        )
  })
}
