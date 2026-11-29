import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Message, MessageContent } from "@/registry/new-york/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerRoot,
  MessageScrollerViewport
} from "@/registry/new-york/ui/message-scroller"

const lines = Array.from({ length: 24 }, (_, index) => ({
  id: index,
  mine: index % 3 === 2,
  text: index % 3 === 2 ? `Got it, thanks (${index + 1}).` : `Message number ${index + 1} in a long conversation.`
}))

/** A long conversation that opens at its end; scroll up and a button brings you back. */
export const MessageScrollerDemo = Html.component({
  name: "MessageScrollerDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("h-80 w-full max-w-md rounded-xl border").children(
      MessageScroller(h, {
        props: {},
        view: (scroller) =>
          MessageScrollerRoot(h, scroller).children(
            MessageScrollerViewport(h, scroller).children(
              MessageScrollerContent(h, scroller, { class: "gap-3 p-4" }).children(
                lines.map((line) =>
                  MessageScrollerItem(h).key(String(line.id)).children(
                    Message(h, { align: line.mine ? "end" : "start" }).children(
                      MessageContent(h, { class: line.mine ? "items-end" : "" }).children(
                        Bubble(h, { variant: line.mine ? "default" : "muted", align: line.mine ? "end" : "start" }).children(
                          BubbleContent(h).children(line.text)
                        )
                      )
                    )
                  )
                )
              )
            ),
            MessageScrollerButton(h, scroller)
          )
      })
    )
})
