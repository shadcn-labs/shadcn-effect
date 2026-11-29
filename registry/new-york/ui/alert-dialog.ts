import type { Html } from "@effect/ui/html"
import { AlertDialog, type AlertDialogParts } from "@effect/ui-kit"
import { Button, type ButtonOptions } from "@/registry/new-york/ui/button"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: a modal `Dialog` with `role="alertdialog"` that a press outside
 * doesn't close. Draw the parts below in its `view`.
 */
export { AlertDialog }

export type { AlertDialogParts }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The button that opens the alert dialog. To draw it as a `Button`, pass the
 * part as its element: `Button(h, { variant: "outline", element: AlertDialogTrigger(h, alertDialog) })`.
 */
export const AlertDialogTrigger = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog.trigger(h.button.class(options.class)).attr("data-slot", "alert-dialog-trigger")

/** The layer that dims the page. `AlertDialogContent` draws it for you. */
export const AlertDialogOverlay = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog.backdrop(
    h.div.class(
      cn(
        "cn-alert-dialog-overlay fixed inset-0 isolate z-50",
        options.class
      )
    )
  )?.attr("data-slot", "alert-dialog-overlay")

/**
 * The alert dialog's box, with the overlay. It renders nothing while the
 * alert dialog is closed. `size: "sm"` draws a narrow box with the footer's
 * buttons side by side.
 *
 * `AlertDialogContent(h, alertDialog).children(AlertDialogHeader(h).children(...), AlertDialogFooter(h).children(...))`
 */
export const AlertDialogContent = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: ClassOption & { readonly size?: "default" | "sm" | undefined } = {}
) =>
  alertDialog
    .popup(
      h.div.class(
        cn(
          "cn-alert-dialog-content group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none",
          options.class
        )
      )
    )
    .attrs({ "data-slot": "alert-dialog-content", "data-size": options.size ?? "default" })
    .forward((popup) => {
      const portal = alertDialog.portal(h.dialog)
      if (portal === undefined) return h.el("template")
      return portal.attr("data-slot", "alert-dialog-portal").children(AlertDialogOverlay(h, alertDialog), popup)
    })

export const AlertDialogHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "cn-alert-dialog-header",
        options.class
      )
    )
    .attr("data-slot", "alert-dialog-header")

export const AlertDialogFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "cn-alert-dialog-footer flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end",
        options.class
      )
    )
    .attr("data-slot", "alert-dialog-footer")

export const AlertDialogTitle = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog
    .title(
      h.h2.class(
        cn(
          "cn-alert-dialog-title cn-font-heading",
          options.class
        )
      )
    )
    .attr("data-slot", "alert-dialog-title")

export const AlertDialogDescription = <Msg>(h: Html.H<Msg>, alertDialog: AlertDialogParts, options: ClassOption = {}) =>
  alertDialog
    .description(h.p.class(cn("cn-alert-dialog-description", options.class)))
    .attr("data-slot", "alert-dialog-description")

/** An icon or an image above the title: `AlertDialogMedia(h).children(Icon(h, Trash2))`. */
export const AlertDialogMedia = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "cn-alert-dialog-media",
        options.class
      )
    )
    .attr("data-slot", "alert-dialog-media")

/**
 * The answer that acts, a `Button` that sends your message. Close the alert
 * dialog in `update`: `AlertDialogAction(h, { onPress: Message.ClickedContinue() }).children("Continue")`.
 */
export const AlertDialogAction = <Msg>(h: Html.H<Msg>, options: Omit<ButtonOptions<Msg, never>, "element"> = {}) =>
  Button(h, { ...options, class: cn("cn-alert-dialog-action", options.class) }).attr("data-slot", "alert-dialog-action")

/**
 * The answer that closes the alert dialog, an outline `Button` that takes
 * focus when it opens: `AlertDialogCancel(h, alertDialog).children("Cancel")`.
 */
export const AlertDialogCancel = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: Omit<ButtonOptions<Msg, never>, "element" | "onPress"> = {}
) =>
  Button(h, {
    ...options,
    variant: options.variant ?? "outline",
    class: cn("cn-alert-dialog-cancel", options.class),
    element: alertDialog.initialFocus(alertDialog.close(h.button))
  }).attr("data-slot", "alert-dialog-cancel")
