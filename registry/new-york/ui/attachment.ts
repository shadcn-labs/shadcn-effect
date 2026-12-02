import type { Html } from "effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"
import { Button, type ButtonOptions } from "@/registry/new-york/ui/button"

interface ClassOption {
  readonly class?: string | undefined
}

export type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done"

export const attachmentVariants = cva(
  "rounded-xl w-fit focus-within:ring-1 focus-within:ring-ring/50 group/attachment relative flex max-w-full min-w-0 shrink-0 flex-wrap border bg-card text-card-foreground transition-colors has-[>a,>button]:hover:bg-muted/50 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed",
  {
    variants: {
      size: {
        default: "gap-2 has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2 text-sm",
        sm: "gap-2.5 has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5 text-xs",
        xs: "gap-1.5 has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1 text-xs rounded-lg"
      },
      orientation: {
        horizontal: "min-w-40 items-center",
        vertical: "w-24 has-data-[slot=attachment-content]:w-30 flex-col"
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
  "bg-muted text-foreground w-10 rounded-lg group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-md [&_svg:not([class*='size-'])]:size-4 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5 group-data-[orientation=vertical]/attachment:w-full group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6! relative flex aspect-square shrink-0 items-center justify-center overflow-hidden group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        icon: "",
        image: "opacity-60 group-data-[state=idle]/attachment:opacity-100 group-data-[state=done]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover"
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
  h.div.class(cn("leading-tight group-data-[orientation=vertical]/attachment:px-1 max-w-full min-w-0 flex-1", options.class)).attr("data-slot", "attachment-content")

/** The file's name; it shimmers while the file uploads. */
export const AttachmentTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(
      cn(
        "font-medium block max-w-full min-w-0 truncate group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer",
        options.class
      )
    )
    .attr("data-slot", "attachment-title")

export const AttachmentDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(
      cn(
        "mt-0.5 text-xs text-muted-foreground block max-w-full min-w-0 truncate group-data-[state=error]/attachment:text-destructive/80",
        options.class
      )
    )
    .attr("data-slot", "attachment-description")

export const AttachmentActions = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-3 group-data-[orientation=vertical]/attachment:right-3 relative z-20 group-data-[orientation=vertical]/attachment:gap-1 flex shrink-0 items-center", options.class)).attr("data-slot", "attachment-actions")

/** A small ghost button, such as remove or retry. Name it with `aria-label`. */
export const AttachmentAction = <Msg, R = never>(h: { readonly button: Html.H<Msg>["button"] }, options: ButtonOptions<Msg, R> = {}) =>
  Button<Msg, R>(h, {
    ...options,
    variant: options.variant ?? "ghost",
    size: options.size ?? "icon-xs",
    class: cn("", options.class)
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
    .class(cn("absolute inset-0 z-10 outline-none absolute inset-0 z-10 outline-none", options.class))
    .attr("data-slot", "attachment-trigger") as E

/** Attachments in a row that scrolls sideways. */
export const AttachmentGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "gap-3 scroll-px-1 py-1 scroll-fade-x scrollbar-none flex min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start",
        options.class
      )
    )
    .attr("data-slot", "attachment-group")
