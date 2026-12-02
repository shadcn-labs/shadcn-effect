import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Progress as ProgressPrimitive } from "effect/ui/kit"
import { cn } from "@/registry/new-york/lib/utils"

type ProgressParts = Component.Headless.Parts<typeof ProgressPrimitive>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The outer element, `role="progressbar"`: a grid with the label and the
 * value on one row and the track below. Use it inside `ProgressPrimitive`'s
 * `view` for custom layouts.
 */
export const ProgressRoot = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress
    .root(h.div.class(cn("flex flex-wrap gap-3", options.class)))
    .attr("data-slot", "progress")

/** What the bar measures. The bar points at it with `aria-labelledby`. */
export const ProgressLabel = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress
    .label(h.span.class(cn("text-sm font-medium", options.class)))
    .attr("data-slot", "progress-label")

/** The value as text, a percentage unless `valueText` says otherwise. */
export const ProgressValue = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress
    .value(h.span.class(cn("text-muted-foreground ml-auto text-sm tabular-nums", options.class)))
    .attr("data-slot", "progress-value")

/** The bar's background. Draw `ProgressIndicator` inside it. */
export const ProgressTrack = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress
    .track(h.div.class(cn("bg-muted h-1 rounded-full relative flex w-full items-center overflow-x-hidden", options.class)))
    .attr("data-slot", "progress-track")

/** The filled part, as wide as the value; a pulsing full bar while the value is `null`. */
export const ProgressIndicator = <Msg>(h: Html.H<Msg>, progress: ProgressParts, options: ClassOption = {}) =>
  progress
    .indicator(
      h.div.class(cn("bg-primary h-full transition-all data-[indeterminate]:w-full data-[indeterminate]:animate-pulse", options.class))
    )
    .attr("data-slot", "progress-indicator")

/**
 * A progress bar, styled as shadcn/ui's. With a `label`, it shows the label
 * and the value above the bar; without one, name it with `aria-label` in
 * `attrs`.
 *
 * ```ts
 * Progress(h, { props: { value: model.progress }, class: "w-[60%]", attrs: { "aria-label": "Upload" } })
 * ```
 */
export const Progress = <Msg>(
  h: Html.H<Msg>,
  options: View.Child.Options<typeof ProgressPrimitive.props.Type, never, NoInfer<Msg>> & {
    readonly class?: string | undefined
    /** Text drawn as the label, with the value beside it. */
    readonly label?: string | undefined
    readonly attrs?: Readonly<Record<string, string | undefined>> | undefined
  }
) => {
  const { attrs, class: className, label, ...child } = options
  return ProgressPrimitive(h, {
    ...child,
    view: (progress) =>
      ProgressRoot(h, progress, { class: className })
        .attrs(attrs ?? {})
        .children(
          label === undefined
            ? []
            : [ProgressLabel(h, progress).children(label), ProgressValue(h, progress)],
          ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
        )
  })
}
