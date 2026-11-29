import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Card, CardContent } from "@/registry/new-york/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CarouselRoot } from "@/registry/new-york/ui/carousel"

const slides = [0, 1, 2, 3, 4]

const CarouselApiMessage = UiSchema.TaggedEnum({ SettledSlide: { index: Schema.Number } })

/** `Settled` reports the slide on screen, here shown under the carousel. */
export const CarouselApi = Html.component({
  name: "CarouselApi",
  model: Schema.Struct({ current: Schema.Number }),
  message: CarouselApiMessage
}).make({
  init: () => ({ current: 0 }),
  update: { SettledSlide: ($, { index }) => $.evolve({ current: index }) },
  view: (h, model) =>
    h.div.class("mx-auto max-w-[10rem] sm:max-w-xs").children(
      Carousel(h, {
        props: { count: slides.length },
        onEmit: { Settled: ({ index }) => CarouselApiMessage.SettledSlide({ index }) },
        view: (carousel) =>
          CarouselRoot(h, carousel, { class: "w-full max-w-xs" }).children(
            CarouselContent(h, carousel).children(
              slides.map((index) =>
                CarouselItem(h, carousel, { index }).children(
                  Card(h).children(
                    CardContent(h, { class: "flex aspect-square items-center justify-center p-6" }).children(
                      h.span.class("text-4xl font-semibold").children(String(index + 1))
                    )
                  )
                )
              )
            ),
            CarouselPrevious(h, carousel),
            CarouselNext(h, carousel)
          )
      }),
      h.div.class("text-muted-foreground py-2 text-center text-sm").children(`Slide ${model.current + 1} of ${slides.length}`)
    )
})
