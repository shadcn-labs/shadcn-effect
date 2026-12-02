import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Drawer, DrawerProvider } from "effect/ui/kit"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: a `Dialog` that slides in from an edge and is swiped away. Its
 * `swipeDirection` prop picks the edge, `"down"` (a bottom sheet) by default.
 * Draw the parts below in its `view`.
 */
export { Drawer }

/**
 * Scales the page behind the drawers below it, as a native sheet does. Draw
 * the page in `drawerProvider.indent(h.div)`.
 */
export { DrawerProvider }

export type DrawerParts = Component.Headless.Parts<typeof Drawer>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The button that opens the drawer. To draw it as a `Button`, pass the part as
 * its element: `Button(h, { variant: "outline", element: DrawerTrigger(h, drawer) })`.
 */
export const DrawerTrigger = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.trigger(h.button.class(options.class)).attr("data-slot", "drawer-trigger")

/** A button that closes the drawer. Style it with `Button(h, { element: DrawerClose(h, drawer) })`. */
export const DrawerClose = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.close(h.button.class(options.class)).attr("data-slot", "drawer-close")

/** The layer that dims the page, fading as the drawer is swiped away. `DrawerContent` draws it for you. */
export const DrawerOverlay = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.backdrop(
    h.div.class(
      cn(
        "bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50 opacity-[calc(1_-_var(--drawer-swipe-progress,0))] transition-opacity duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-[calc(var(--drawer-swipe-strength,1)*400ms)] data-[swiping]:duration-0",
        options.class
      )
    )
  )?.attr("data-slot", "drawer-overlay")

/**
 * The drawer's panel, with the overlay and, for a bottom drawer, the handle.
 * It renders nothing while the drawer is closed, and follows the finger while
 * it's swiped. Chain its content on the result:
 * `DrawerContent(h, drawer).children(DrawerHeader(h).children(...), ...)`.
 */
export const DrawerContent = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer
    .popup(
      h.div.class(
        cn(
          "bg-popover text-popover-foreground text-sm data-[swipe-direction=down]:rounded-t-xl data-[swipe-direction=down]:border-t data-[swipe-direction=left]:rounded-r-xl data-[swipe-direction=left]:border-r data-[swipe-direction=right]:rounded-l-xl data-[swipe-direction=right]:border-l data-[swipe-direction=up]:rounded-b-xl data-[swipe-direction=up]:border-b group/drawer-content fixed z-50 flex h-auto flex-col outline-none",
          "transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] data-[ending-style]:duration-[calc(var(--drawer-swipe-strength,1)*400ms)] data-[swiping]:duration-0",
          "data-[swipe-direction=up]:inset-x-0 data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:mb-24 data-[swipe-direction=up]:max-h-[80vh] data-[swipe-direction=up]:rounded-b-lg data-[swipe-direction=up]:border-b",
          "data-[swipe-direction=up]:translate-y-[calc(var(--drawer-swipe-movement-y,0px)_-_var(--drawer-snap-point-offset,0px))] data-[swipe-direction=up]:data-[starting-style]:-translate-y-full data-[swipe-direction=up]:data-[ending-style]:-translate-y-full",
          "data-[swipe-direction=down]:inset-x-0 data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:mt-24 data-[swipe-direction=down]:max-h-[80vh] data-[swipe-direction=down]:rounded-t-lg data-[swipe-direction=down]:border-t",
          "data-[swipe-direction=down]:translate-y-[calc(var(--drawer-snap-point-offset,0px)_+_var(--drawer-swipe-movement-y,0px))] data-[swipe-direction=down]:data-[starting-style]:translate-y-full data-[swipe-direction=down]:data-[ending-style]:translate-y-full",
          "data-[swipe-direction=right]:inset-y-0 data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:w-3/4 data-[swipe-direction=right]:border-l data-[swipe-direction=right]:sm:max-w-sm",
          "data-[swipe-direction=right]:translate-x-(--drawer-swipe-movement-x) data-[swipe-direction=right]:data-[starting-style]:translate-x-full data-[swipe-direction=right]:data-[ending-style]:translate-x-full",
          "data-[swipe-direction=left]:inset-y-0 data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:w-3/4 data-[swipe-direction=left]:border-r data-[swipe-direction=left]:sm:max-w-sm",
          "data-[swipe-direction=left]:translate-x-(--drawer-swipe-movement-x) data-[swipe-direction=left]:data-[starting-style]:-translate-x-full data-[swipe-direction=left]:data-[ending-style]:-translate-x-full",
          options.class
        )
      )
    )
    .attr("data-slot", "drawer-content")
    .forward((popup) => {
      const portal = drawer.portal(h.div)
      if (portal === undefined) return h.el("template")
      return portal.attr("data-slot", "drawer-portal").children(
        DrawerOverlay(h, drawer),
        popup.children(
          h.div
            .class(
              "bg-muted mx-auto mt-4 hidden h-2 w-[100px] shrink-0 rounded-full group-data-[swipe-direction=down]/drawer-content:block"
            )
            .attr("aria-hidden", "true")
        )
      )
    })

export const DrawerHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "gap-0.5 p-4 pb-0 md:gap-0.5 md:text-left flex shrink-0 flex-col group-data-[swipe-direction=down]/drawer-content:text-center group-data-[swipe-direction=up]/drawer-content:text-center md:gap-1.5 md:text-left",
        options.class
      )
    )
    .attr("data-slot", "drawer-header")

export const DrawerFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("gap-2 p-4 pt-0 mt-auto flex shrink-0 flex-col", options.class)).attr("data-slot", "drawer-footer")

export const DrawerTitle = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer.title(h.h2.class(cn("text-foreground text-base font-medium", options.class))).attr("data-slot", "drawer-title")

export const DrawerDescription = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: ClassOption = {}) =>
  drawer
    .description(h.p.class(cn("text-muted-foreground text-sm text-balance", options.class)))
    .attr("data-slot", "drawer-description")
