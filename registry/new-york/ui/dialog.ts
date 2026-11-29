import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Dialog } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"

/** The root: owns open state, focus, dismissal and the top layer. Draw the parts below in its `view`. */
export { Dialog }

export type DialogParts = Component.Headless.Parts<typeof Dialog>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The button that opens the dialog. To draw it as a `Button`, pass the part as
 * its element: `Button(h, { variant: "outline", element: dialog.trigger(h.button) })`.
 */
export const DialogTrigger = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.trigger(h.button.class(options.class)).attr("data-slot", "dialog-trigger")

/** A button that closes the dialog. Style it with `Button(h, { element: DialogClose(h, dialog) })`. */
export const DialogClose = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.close(h.button.class(options.class)).attr("data-slot", "dialog-close")

/** The layer that dims the page. `DialogContent` draws it for you. */
export const DialogOverlay = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.backdrop(h.div.class(cn("cn-dialog-overlay fixed inset-0 isolate z-50", options.class)))?.attr(
    "data-slot",
    "dialog-overlay"
  )

/**
 * The dialog's box, with the overlay and the close button. It renders nothing
 * while the dialog is closed. Chain its content on the result:
 * `DialogContent(h, dialog).children(DialogHeader(h).children(...), ...)`.
 * `showCloseButton: false` leaves out the close button in the corner.
 */
export const DialogContent = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: ClassOption & { readonly showCloseButton?: boolean | undefined } = {}
) =>
  dialog
    .popup(
      h.div.class(
        cn(
          "cn-dialog-content fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none",
          options.class
        )
      )
    )
    .attr("data-slot", "dialog-content")
    .forward((popup) => {
      const portal = dialog.portal(h.dialog)
      if (portal === undefined) return h.el("template")
      return portal.attr("data-slot", "dialog-portal").children(
        DialogOverlay(h, dialog),
        options.showCloseButton === false
          ? popup
          : popup.children(
            Button(h, {
              variant: "ghost",
              size: "icon-sm",
              class: "cn-dialog-close",
              element: dialog.close(h.button)
            })
              .attr("data-slot", "dialog-close")
              .children(Icon(h, XIcon), h.span.class("sr-only").children("Close"))
          )
      )
    })

export const DialogHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-dialog-header flex flex-col", options.class)).attr("data-slot", "dialog-header")

/**
 * The row of actions under the content. Pass the dialog's parts and
 * `showCloseButton: true` to end it with an outline "Close" button:
 * `DialogFooter(h, dialog, { showCloseButton: true })`.
 */
export const DialogFooter = <Msg>(
  h: Html.H<Msg>,
  dialogOrOptions: DialogParts | ClassOption = {},
  options: ClassOption & { readonly showCloseButton?: boolean | undefined } = {}
) => {
  const dialog = "trigger" in dialogOrOptions ? dialogOrOptions : undefined
  const { class: className } = dialog === undefined ? (dialogOrOptions as ClassOption) : options
  return h.div
    .class(cn("cn-dialog-footer flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className))
    .attr("data-slot", "dialog-footer")
    .forward((footer) =>
      dialog !== undefined && options.showCloseButton === true
        ? footer.children(Button(h, { variant: "outline", element: dialog.close(h.button) }).children("Close"))
        : footer
    )
}

export const DialogTitle = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog.title(h.h2.class(cn("cn-dialog-title cn-font-heading", options.class))).attr("data-slot", "dialog-title")

export const DialogDescription = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: ClassOption = {}) =>
  dialog
    .description(h.p.class(cn("cn-dialog-description", options.class)))
    .attr("data-slot", "dialog-description")
