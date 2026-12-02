import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { PreviewCard } from "effect/ui/kit"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root, the kit's `PreviewCard`: owns the hover and focus timing and the
 * card's position next to its link. Place it with the `side`, `align` and
 * `sideOffset` props (shadcn's default is `sideOffset: 4`). Draw the parts
 * below in its `view`.
 */
export { PreviewCard as HoverCard }

export type HoverCardParts = Component.Headless.Parts<typeof PreviewCard>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The link the card previews. Chain its `href` and label:
 * `HoverCardTrigger(h, hoverCard).attr("href", "/docs").children("Docs")`.
 * The card opens after the pointer rests on it for `delay` ms (600 by default).
 */
export const HoverCardTrigger = <Msg>(
  h: Html.H<Msg>,
  hoverCard: HoverCardParts,
  options: ClassOption & {
    readonly delay?: number | undefined
    readonly closeDelay?: number | undefined
  } = {}
) =>
  hoverCard
    .trigger({ element: h.a.class(options.class), delay: options.delay, closeDelay: options.closeDelay })
    .attr("data-slot", "hover-card-trigger")

/**
 * The card, placed next to the link. It renders nothing while closed. Chain
 * its content on the result: `HoverCardContent(h, hoverCard, { class: "w-80" }).children(...)`.
 */
export const HoverCardContent = <Msg>(h: Html.H<Msg>, hoverCard: HoverCardParts, options: ClassOption = {}) =>
  hoverCard
    .popup(
      h.div.class(
        cn(
          "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground w-64 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 origin-(--transform-origin) outline-hidden",
          options.class
        )
      )
    )
    .attr("data-slot", "hover-card-content")
    .forward((popup) => {
      const portal = hoverCard.portal(h.div)
      if (portal === undefined) return h.el("template")
      return portal
        .attr("data-slot", "hover-card-portal")
        .children(hoverCard.positioner(h.div.class("z-50")).children(popup))
    })
