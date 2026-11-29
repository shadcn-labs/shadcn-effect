import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Collapsible } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

/** The root: owns the panel's id, ARIA and size. Whether it is open lives in your Model. */
export { Collapsible }

export type CollapsibleParts = Component.Headless.Parts<typeof Collapsible>

interface ClassOption {
  readonly class?: string | undefined
}

/** The element around the trigger and the panel. Optional. */
export const CollapsibleRoot = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.root(h.div.class(cn(options.class))).attr("data-slot", "collapsible")

/**
 * The button that opens and closes the panel. To draw it as a `Button`, pass
 * the part as its element: `Button(h, { variant: "ghost", element: CollapsibleTrigger(h, collapsible) })`.
 */
export const CollapsibleTrigger = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible.trigger(h.button.class(cn(options.class))).attr("data-slot", "collapsible-trigger")

/**
 * The panel. Its height animates from and to 0 with the kit's
 * `--collapsible-panel-height`. It returns `undefined` once it has closed:
 * `CollapsibleContent(h, collapsible)?.children(...)`.
 */
export const CollapsibleContent = <Msg>(h: Html.H<Msg>, collapsible: CollapsibleParts, options: ClassOption = {}) =>
  collapsible
    .panel(
      h.div.class(
        cn(
          "h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-out data-[starting-style]:h-0 data-[ending-style]:h-0",
          options.class
        )
      )
    )
    ?.attr("data-slot", "collapsible-content")
