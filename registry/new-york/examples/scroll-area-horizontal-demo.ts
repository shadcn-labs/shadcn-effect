import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { ScrollArea } from "@/registry/new-york/ui/scroll-area"

const works = [
  { artist: "Ornella Binni", art: "https://images.unsplash.com/photo-1465869185982-5a1a7522cbcb?auto=format&fit=crop&w=300&q=80" },
  { artist: "Tom Byrom", art: "https://images.unsplash.com/photo-1548516173-3cabfa4607e9?auto=format&fit=crop&w=300&q=80" },
  { artist: "Vladimir Malyavko", art: "https://images.unsplash.com/photo-1494337480532-3725c85fd2ab?auto=format&fit=crop&w=300&q=80" }
]

export const ScrollAreaHorizontalDemo = Html.component({
  name: "ScrollAreaHorizontalDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      class: "w-96 max-w-full rounded-md border whitespace-nowrap",
      children: [
        h.div.class("flex w-max space-x-4 p-4").children(
          works.map((work) =>
            h.figure.key(work.artist).class("shrink-0").children(
              h.div.class("overflow-hidden rounded-md").children(
                h.img
                  .class("aspect-[3/4] h-fit w-fit object-cover")
                  .attrs({ src: work.art, alt: `Photo by ${work.artist}`, width: "300", height: "400" })
              ),
              h.figcaption.class("text-muted-foreground pt-2 text-xs").children(
                "Photo by ",
                h.span.class("text-foreground font-semibold").children(work.artist)
              )
            )
          )
        )
      ]
    })
})
