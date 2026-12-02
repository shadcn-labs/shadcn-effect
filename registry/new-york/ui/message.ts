import type { Html } from "effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/** Messages in a run, from one sender. */
export const MessageGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("gap-2 flex min-w-0 flex-col", options.class)).attr("data-slot", "message-group")

/**
 * A message: an avatar beside its content. `align: "end"` mirrors it, for
 * your own messages.
 */
export const Message = <Msg>(h: Html.H<Msg>, options: ClassOption & { readonly align?: "start" | "end" | undefined } = {}) =>
  h.div
    .class(cn("text-sm gap-2 group/message relative flex w-full min-w-0 data-[align=end]:flex-row-reverse", options.class))
    .attrs({ "data-slot": "message", "data-align": options.align ?? "start" })

export const MessageAvatar = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("min-w-8 group-has-data-[slot=message-footer]/message:-translate-y-8 bg-muted flex w-fit shrink-0 items-center justify-center self-end overflow-hidden rounded-full", options.class))
    .attr("data-slot", "message-avatar")

export const MessageContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("gap-2.5 group-data-[align=end]/message:*:data-slot:self-end flex w-full min-w-0 flex-col wrap-break-word", options.class)).attr("data-slot", "message-content")

export const MessageHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("text-xs font-medium text-muted-foreground px-3 group-has-data-[variant=ghost]/message:px-0 flex max-w-full min-w-0 items-center", options.class)).attr("data-slot", "message-header")

export const MessageFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("text-xs font-medium text-muted-foreground px-3 group-has-data-[variant=ghost]/message:px-0 flex max-w-full min-w-0 items-center group-data-[align=end]/message:justify-end", options.class))
    .attr("data-slot", "message-footer")
