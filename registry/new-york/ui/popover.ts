import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Popover } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: owns the ids, focus, dismissal and the popup's position next to
 * its trigger. Place it with the `side`, `align` and `sideOffset` props
 * (shadcn's default is `sideOffset: 4`). Draw the parts below in its `view`.
 */
export { Popover }

export type PopoverParts = Component.Headless.Parts<typeof Popover>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The button that opens the popover. To draw it as a `Button`, pass the part
 * as its element: `Button(h, { variant: "outline", element: PopoverTrigger(h, popover) })`.
 * `openOnHover` opens it after the pointer rests on it for `delay` ms.
 */
export const PopoverTrigger = <Msg>(
  h: Html.H<Msg>,
  popover: PopoverParts,
  options: ClassOption & {
    readonly openOnHover?: boolean | undefined
    readonly delay?: number | undefined
    readonly closeDelay?: number | undefined
    readonly disabled?: boolean | undefined
  } = {}
) =>
  popover
    .trigger({
      element: h.button.class(options.class),
      openOnHover: options.openOnHover,
      delay: options.delay,
      closeDelay: options.closeDelay,
      disabled: options.disabled
    })
    .attr("data-slot", "popover-trigger")

/** A button that closes the popover. Style it with `Button(h, { element: PopoverClose(h, popover) })`. */
export const PopoverClose = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover.close(h.button.class(options.class)).attr("data-slot", "popover-close")

/**
 * The popup, placed next to the trigger. It renders nothing while the popover
 * is closed. Chain its content on the result:
 * `PopoverContent(h, popover, { class: "w-80" }).children(...)`.
 */
export const PopoverContent = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover
    .popup(
      h.div.class(
        cn(
          "cn-popover-content cn-popover-content-logical z-50 w-72 origin-(--transform-origin) outline-hidden",
          options.class
        )
      )
    )
    .attr("data-slot", "popover-content")
    .forward((popup) => {
      const portal = popover.portal(h.dialog)
      if (portal === undefined) return h.el("template")
      return portal
        .attr("data-slot", "popover-portal")
        .children(popover.positioner(h.div.class("z-50")).children(popup))
    })

export const PopoverHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-popover-header", options.class)).attr("data-slot", "popover-header")

/** The popover's heading, which labels it. */
export const PopoverTitle = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover.title(h.h2.class(cn("cn-popover-title cn-font-heading", options.class))).attr("data-slot", "popover-title")

export const PopoverDescription = <Msg>(h: Html.H<Msg>, popover: PopoverParts, options: ClassOption = {}) =>
  popover
    .description(h.p.class(cn("cn-popover-description", options.class)))
    .attr("data-slot", "popover-description")
