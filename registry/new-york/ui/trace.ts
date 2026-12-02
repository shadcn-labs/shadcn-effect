import type { Html } from "effect/ui/html"
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronRightIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Collapsible, type CollapsibleParts } from "@/registry/new-york/ui/collapsible"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The steps an agent took, one line each, such as "Searched the web" or
 * "Read 3 files". A step with details opens them with a `TraceCollapsible`.
 */
export const Trace = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "gap-2 *:has-[>[data-slot=trace-line]]:rounded-md *:has-[>[data-slot=trace-line]]:focus-visible:ring-3 *:has-[>[data-slot=trace-line]]:focus-visible:ring-ring/50 flex w-full min-w-0 flex-col *:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:text-left *:has-[>[data-slot=trace-line]]:outline-none",
        options.class
      )
    )
    .attr("data-slot", "trace")

export type TraceStatus = "running" | "error" | "pending"

/** One step. `running` shimmers its title; `error` turns it red. */
export const TraceLine = <Msg>(h: Html.H<Msg>, options: ClassOption & { readonly status?: TraceStatus | undefined } = {}) =>
  h.span
    .class(
      cn(
        "gap-2 text-sm text-muted-foreground flex w-fit max-w-full min-w-0 items-center transition-colors in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground data-[status=error]:text-destructive data-[status=error]:in-[a:hover,button:hover]:text-destructive data-[status=pending]:opacity-60 data-[status=running]:*:data-[slot=trace-title]:shimmer",
        options.class
      )
    )
    .attrs({ "data-slot": "trace-line", "data-status": options.status })

export const TraceIcon = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(cn("size-4 [&_svg:not([class*='size-'])]:size-4 [[data-slot=trace-title]~&]:-ml-1 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none", options.class))
    .attrs({ "data-slot": "trace-icon", "aria-hidden": "true" })

export const TraceTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("min-w-0 truncate motion-reduce:shimmer-none", options.class)).attr("data-slot", "trace-title")

export const TraceDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(cn("text-muted-foreground/70 shrink-0 tabular-nums", options.class))
    .attr("data-slot", "trace-description")

/** A step whose details open below it: the kit's `Collapsible`, with its open state in your Model. */
export { Collapsible as TraceCollapsible }

export const TraceCollapsibleRoot = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.root(h.div.class(cn("flex w-full min-w-0 flex-col", options.class))).attr("data-slot", "trace-collapsible")

/** The step's line, which opens its details. End its children with a `TraceCollapsibleChevron`. */
export const TraceCollapsibleTrigger = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible
    .trigger(
      h.button.class(
        cn(
          "gap-1 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 group/trace-collapsible-trigger text-muted-foreground hover:text-foreground flex w-fit max-w-full min-w-0 cursor-pointer items-center text-left transition-colors outline-none has-[[data-status=error]]:text-destructive",
          options.class
        )
      )
    )
    .attr("data-slot", "trace-collapsible-trigger")

/** The chevron for a trigger's end; it turns while the details are open. */
export const TraceCollapsibleChevron = <Msg>(h: Html.H<Msg>) =>
  TraceIcon(h, { class: "transition-transform group-aria-expanded/trace-collapsible-trigger:rotate-90" }).children(Icon(h, ChevronRightIcon))

/** The details: their height animates open and closed. `undefined` once closed. */
export const TraceCollapsibleContent = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) => {
  const panel = collapsible
    .panel(
      h.div.class(
        "duration-200 h-(--collapsible-panel-height) min-w-0 overflow-hidden transition-[height] data-[ending-style]:h-0 data-[starting-style]:h-0"
      )
    )
    ?.attr("data-slot", "trace-collapsible-content")
  return panel === undefined
    ? undefined
    : h.div
      .class(cn("mt-2 mb-1 ml-[calc(--spacing(2)-1px)] border-l pr-1 pl-4 leading-relaxed text-muted-foreground min-w-0 wrap-break-word", options.class))
      .attr("data-slot", "trace-collapsible-content-inner")
      .forward((inner) => panel.children(inner))
}
