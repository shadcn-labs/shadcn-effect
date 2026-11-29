import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Dialog } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { XIcon } from "@/registry/new-york/lib/icons"

/**
 * The root, the kit's `Dialog`: owns open state, focus, dismissal and the top
 * layer. Draw the parts below in its `view`.
 */
export { Dialog as Sheet }

export type SheetParts = Component.Headless.Parts<typeof Dialog>

export type SheetSide = "top" | "right" | "bottom" | "left"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The button that opens the sheet. To draw it as a `Button`, pass the part as
 * its element: `Button(h, { variant: "outline", element: SheetTrigger(h, sheet) })`.
 */
export const SheetTrigger = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.trigger(h.button.class(options.class)).attr("data-slot", "sheet-trigger")

/** A button that closes the sheet. Style it with `Button(h, { element: SheetClose(h, sheet) })`. */
export const SheetClose = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.close(h.button.class(options.class)).attr("data-slot", "sheet-close")

/** The layer that dims the page. `SheetContent` draws it for you. */
export const SheetOverlay = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.backdrop(
    h.div.class(
      cn(
        "cn-sheet-overlay fixed inset-0 z-50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0",
        options.class
      )
    )
  )?.attr("data-slot", "sheet-overlay")

/**
 * The panel, sliding in from `side` (`"right"` by default), with the overlay
 * and the close button. It renders nothing while the sheet is closed. Chain
 * its content on the result:
 * `SheetContent(h, sheet, { side: "left" }).children(SheetHeader(h).children(...), ...)`.
 */
export const SheetContent = <Msg>(
  h: Html.H<Msg>,
  sheet: SheetParts,
  options: ClassOption & {
    readonly side?: SheetSide | undefined
    readonly showCloseButton?: boolean | undefined
  } = {}
) => {
  const side = options.side ?? "right"
  return sheet
    .popup(
      h.div.class(
        cn(
          "cn-sheet-content data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]",
          options.class
        )
      )
    )
    .attrs({ "data-slot": "sheet-content", "data-side": side })
    .forward((popup) => {
      const portal = sheet.portal(h.dialog)
      if (portal === undefined) return h.el("template")
      return portal.attr("data-slot", "sheet-portal").children(
        SheetOverlay(h, sheet),
        options.showCloseButton === false
          ? popup
          : popup.children(
            Button(h, { variant: "ghost", size: "icon-sm", class: "cn-sheet-close", element: sheet.close(h.button) })
              .attr("data-slot", "sheet-close")
              .children(Icon(h, XIcon), h.span.class("sr-only").children("Close"))
          )
      )
    })
}

export const SheetHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-sheet-header flex flex-col", options.class)).attr("data-slot", "sheet-header")

export const SheetFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-sheet-footer mt-auto flex flex-col", options.class)).attr("data-slot", "sheet-footer")

export const SheetTitle = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet.title(h.h2.class(cn("cn-sheet-title cn-font-heading", options.class))).attr("data-slot", "sheet-title")

export const SheetDescription = <Msg>(h: Html.H<Msg>, sheet: SheetParts, options: ClassOption = {}) =>
  sheet
    .description(h.p.class(cn("cn-sheet-description", options.class)))
    .attr("data-slot", "sheet-description")
