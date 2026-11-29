import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { ScrollArea } from "@/registry/new-york/ui/scroll-area"
import { Separator } from "@/registry/new-york/ui/separator"

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`)

export const ScrollAreaDemo = Html.component({
  name: "ScrollAreaDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      class: "h-72 w-48 rounded-md border",
      children: [
        h.div.class("p-4").children(
          h.h4.class("mb-4 text-sm leading-none font-medium").children("Tags"),
          tags.map((tag) =>
            h.div.key(tag).children(h.div.class("text-sm").children(tag), Separator(h, { class: "my-2" }))
          )
        )
      ]
    })
})
