import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "@/registry/new-york/ui/bubble"

/** A short exchange: their bubbles on the left, yours on the right. */
export const BubbleDemo = Html.component({
  name: "BubbleDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-sm flex-col gap-4").children(
      BubbleGroup(h).children(
        Bubble(h, { variant: "muted" }).children(BubbleContent(h).children("Hey! Are we still on for tomorrow?")),
        Bubble(h, { variant: "muted" }).children(BubbleContent(h).children("I can bring the slides."))
      ),
      BubbleGroup(h, { class: "items-end" }).children(
        Bubble(h, { align: "end" }).children(
          BubbleContent(h).children("Yes, 10am works. See you there!"),
          BubbleReactions(h).children("👍")
        )
      )
    )
})
