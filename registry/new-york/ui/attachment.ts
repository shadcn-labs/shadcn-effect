import type { Html } from "@effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"
import { Button, type ButtonOptions } from "@/registry/new-york/ui/button"

interface ClassOption {
  readonly class?: string | undefined
}

export type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done"

export const attachmentVariants = cva(
  "cn-attachment group/attachment relative flex max-w-full min-w-0 shrink-0 flex-wrap border bg-card text-card-foreground transition-colors has-[>a,>button]:hover:bg-muted/50 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed",
  {
    variants: {
      size: {
        default: "cn-attachment-size-default",
        sm: "cn-attachment-size-sm",
        xs: "cn-attachment-size-xs"
      },
      orientation: {
        horizontal: "cn-attachment-orientation-horizontal items-center",
        vertical: "cn-attachment-orientation-vertical flex-col"
      }
    }
  }
)

/**
 * A file attached to a message or a prompt: its icon or picture, its name
 * and its actions. `state` drives the look while it uploads or fails.
 */
export const Attachment = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & VariantProps<typeof attachmentVariants> & { readonly state?: AttachmentState | undefined } = {}
) => {
  const size = options.size ?? "default"
  const orientation = options.orientation ?? "horizontal"
  return h.div.class(cn(attachmentVariants({ size, orientation }), options.class)).attrs({
    "data-slot": "attachment",
    "data-state": options.state ?? "done",
    "data-size": size,
    "data-orientation": orientation
  })
}

export const attachmentMediaVariants = cva(
  "cn-attachment-media relative flex aspect-square shrink-0 items-center justify-center overflow-hidden group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        icon: "cn-attachment-media-variant-icon",
        image: "cn-attachment-media-variant-image *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover"
      }
    }
  }
)

/** The file's icon, or with `variant: "image"`, its picture. */
export const AttachmentMedia = <Msg>(h: Html.H<Msg>, options: ClassOption & VariantProps<typeof attachmentMediaVariants> = {}) =>
  h.div
    .class(cn(attachmentMediaVariants({ variant: options.variant ?? "icon" }), options.class))
    .attrs({ "data-slot": "attachment-media", "data-variant": options.variant ?? "icon" })

export const AttachmentContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-attachment-content max-w-full min-w-0 flex-1", options.class)).attr("data-slot", "attachment-content")

/** The file's name; it shimmers while the file uploads. */
export const AttachmentTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(
      cn(
        "cn-attachment-title block max-w-full min-w-0 truncate group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer",
        options.class
      )
    )
    .attr("data-slot", "attachment-title")

export const AttachmentDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(
      cn(
        "cn-attachment-description text-muted-foreground block max-w-full min-w-0 truncate group-data-[state=error]/attachment:text-destructive/80",
        options.class
      )
    )
    .attr("data-slot", "attachment-description")

export const AttachmentActions = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-attachment-actions flex shrink-0 items-center", options.class)).attr("data-slot", "attachment-actions")

/** A small ghost button, such as remove or retry. Name it with `aria-label`. */
export const AttachmentAction = <Msg, R = never>(h: { readonly button: Html.H<Msg>["button"] }, options: ButtonOptions<Msg, R> = {}) =>
  Button<Msg, R>(h, {
    ...options,
    variant: options.variant ?? "ghost",
    size: options.size ?? "icon-xs",
    class: cn("cn-attachment-action", options.class)
  }).attr("data-slot", "attachment-action")

/**
 * Covers the whole attachment, so a click anywhere opens it. Pass `element`
 * to make it a link: `AttachmentTrigger(h, { element: h.a.attr("href", url) })`.
 */
export const AttachmentTrigger = <Msg, E extends Html.Element<Msg, never, any, any, any> = Html.Element<Msg, never, any, HTMLButtonElement, "button">>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: E | undefined } = {}
) =>
  ((options.element ?? h.button.attr("type", "button")) as E)
    .class(cn("cn-attachment-trigger absolute inset-0 z-10 outline-none", options.class))
    .attr("data-slot", "attachment-trigger") as E

/** Attachments in a row that scrolls sideways. */
export const AttachmentGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "cn-attachment-group scroll-fade-x scrollbar-none flex min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start",
        options.class
      )
    )
    .attr("data-slot", "attachment-group")
