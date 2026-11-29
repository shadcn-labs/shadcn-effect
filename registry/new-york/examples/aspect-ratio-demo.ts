import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { AspectRatio } from "@/registry/new-york/ui/aspect-ratio"

export const AspectRatioDemo = Html.component({
  name: "AspectRatioDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("w-[450px] max-w-full").children(
      AspectRatio(h, { ratio: 16 / 9, class: "bg-muted rounded-lg" }).children(
        h.img
          .attrs({
            src: "https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=800&dpr=2&q=80",
            alt: "Photo by Drew Beamer"
          })
          .class("h-full w-full rounded-lg object-cover dark:brightness-[0.2] dark:grayscale")
      )
    )
})
