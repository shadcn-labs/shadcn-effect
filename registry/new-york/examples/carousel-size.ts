import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Card, CardContent } from "@/registry/new-york/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselRoot } from "@/registry/new-york/ui/carousel"

const slides = [0, 1, 2, 3, 4]

/** Three slides per view on wide screens: size the items with `basis-*`. */
export const CarouselSize = Html.component({
  name: "CarouselSize",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Carousel(h, {
      props: { count: slides.length },
      onEmit: { Settled: () => undefined },
      view: (carousel) =>
        CarouselRoot(h, carousel, { class: "w-full max-w-[12rem] sm:max-w-xs md:max-w-sm" }).children(
          CarouselContent(h, carousel).children(
            slides.map((index) =>
              CarouselItem(h, carousel, { index, class: "basis-1/2 lg:basis-1/3" }).children(
                h.div.class("p-1").children(
                  Card(h).children(
                    CardContent(h, { class: "flex aspect-square items-center justify-center p-6" }).children(
                      h.span.class("text-3xl font-semibold").children(String(index + 1))
                    )
                  )
                )
              )
            )
          ),
          CarouselPrevious(h, carousel),
          CarouselNext(h, carousel)
        )
    })
})
