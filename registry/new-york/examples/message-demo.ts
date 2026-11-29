import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Avatar } from "@/registry/new-york/ui/avatar"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from "@/registry/new-york/ui/message"

/** Messages with avatars, names and times, from both sides. */
export const MessageDemo = Html.component({
  name: "MessageDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    MessageGroup(h, { class: "w-full max-w-md gap-4" }).children(
      Message(h).children(
        MessageAvatar(h, { class: "size-8" }).children(
          Avatar(h, { key: "shadcn", props: { src: "https://github.com/shadcn.png" }, alt: "@shadcn", fallback: "CN" })
        ),
        MessageContent(h, { class: "gap-1" }).children(
          MessageHeader(h, { class: "text-muted-foreground gap-2 text-xs" }).children(h.span.class("text-foreground font-medium").children("shadcn"), "9:41 AM"),
          Bubble(h, { variant: "muted" }).children(BubbleContent(h).children("Did you try the new message component?"))
        )
      ),
      Message(h, { align: "end" }).children(
        MessageContent(h, { class: "items-end gap-1" }).children(
          Bubble(h, { align: "end" }).children(BubbleContent(h).children("Yes! It mirrors for my own messages.")),
          MessageFooter(h, { class: "text-muted-foreground text-xs" }).children("Read 9:42 AM")
        )
      )
    )
})
