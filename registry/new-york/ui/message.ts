import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/** Messages in a run, from one sender. */
export const MessageGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-message-group flex min-w-0 flex-col", options.class)).attr("data-slot", "message-group")

/**
 * A message: an avatar beside its content. `align: "end"` mirrors it, for
 * your own messages.
 */
export const Message = <Msg>(h: Html.H<Msg>, options: ClassOption & { readonly align?: "start" | "end" | undefined } = {}) =>
  h.div
    .class(cn("cn-message group/message relative flex w-full min-w-0 data-[align=end]:flex-row-reverse", options.class))
    .attrs({ "data-slot": "message", "data-align": options.align ?? "start" })

export const MessageAvatar = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-message-avatar bg-muted flex w-fit shrink-0 items-center justify-center self-end overflow-hidden rounded-full", options.class))
    .attr("data-slot", "message-avatar")

export const MessageContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-message-content flex w-full min-w-0 flex-col wrap-break-word", options.class)).attr("data-slot", "message-content")

export const MessageHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-message-header flex max-w-full min-w-0 items-center", options.class)).attr("data-slot", "message-header")

export const MessageFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-message-footer flex max-w-full min-w-0 items-center group-data-[align=end]/message:justify-end", options.class))
    .attr("data-slot", "message-footer")
