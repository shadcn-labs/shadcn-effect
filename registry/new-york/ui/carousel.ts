import { Component, Mount, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronLeftIcon, ChevronRightIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { buttonVariants } from "@/registry/new-york/ui/button"

/**
 * Slides in a row that scroll one at a time, with previous and next buttons
 * and the arrow keys. shadcn/ui builds it on Embla; this one scrolls a
 * CSS scroll-snap track, so swiping works natively. It owns the slide on
 * screen and emits `Settled` with its index whenever a scroll stops on a
 * new one.
 *
 * ```ts
 * Carousel(h, {
 *   props: { count: 5 },
 *   onEmit: { Settled: () => undefined },
 *   view: (carousel) =>
 *     CarouselRoot(h, carousel, { class: "w-full max-w-xs" }).children(
 *       CarouselContent(h, carousel).children(
 *         [0, 1, 2, 3, 4].map((index) => CarouselItem(h, carousel, { index }).children(...))
 *       ),
 *       CarouselPrevious(h, carousel),
 *       CarouselNext(h, carousel)
 *     )
 * })
 * ```
 */

export const CarouselOrientation = Schema.Literals(["horizontal", "vertical"])
export type CarouselOrientation = typeof CarouselOrientation.Type

const CarouselMessage = UiSchema.TaggedEnum({
  ScrolledTrack: { index: Schema.Number, canScrollPrev: Schema.Boolean, canScrollNext: Schema.Boolean },
  ClickedPrevious: {},
  ClickedNext: {},
  PressedKey: { key: Schema.String }
})

const CarouselEvents = UiSchema.TaggedEnum({
  Settled: { index: Schema.Number }
})

const Slide = Html.ref("Carousel.slide", "div")

const silent = () => Component.noop

interface Position {
  readonly index: number
  readonly canScrollPrev: boolean
  readonly canScrollNext: boolean
}

const positionOf = (viewport: HTMLElement): Position => {
  const vertical = viewport.dataset["orientation"] === "vertical"
  const rtl = !vertical && getComputedStyle(viewport).direction === "rtl"
  const box = viewport.getBoundingClientRect()
  const slides = Array.from(viewport.querySelectorAll<HTMLElement>("[data-slot=carousel-item]"))
  let index = 0
  let best = Number.POSITIVE_INFINITY
  slides.forEach((slide, at) => {
    const rect = slide.getBoundingClientRect()
    const distance = vertical
      ? Math.abs(rect.top - box.top)
      : rtl
      ? Math.abs(rect.right - box.right)
      : Math.abs(rect.left - box.left)
    if (distance < best) {
      best = distance
      index = at
    }
  })
  const scrolled = Math.abs(vertical ? viewport.scrollTop : viewport.scrollLeft)
  const room = vertical ? viewport.scrollHeight - viewport.clientHeight : viewport.scrollWidth - viewport.clientWidth
  return { index, canScrollPrev: scrolled > 1, canScrollNext: scrolled < room - 1 }
}

/** Reports where the track stopped, now and after each scroll. */
const TrackCarousel = Mount.makeStream("TrackCarousel", {}, (viewport: HTMLElement) =>
  Stream.callback<Position>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        let frame = 0
        const report = () => {
          cancelAnimationFrame(frame)
          frame = requestAnimationFrame(() => Queue.offerUnsafe(queue, positionOf(viewport)))
        }
        const observer = new ResizeObserver(report)
        observer.observe(viewport)
        viewport.addEventListener("scroll", report, { passive: true })
        report()
        return () => {
          cancelAnimationFrame(frame)
          observer.disconnect()
          viewport.removeEventListener("scroll", report)
        }
      }),
      (detach) => Effect.sync(detach)
    )
  ))

export const Carousel = Html.component({
  name: "Carousel",
  props: Schema.Struct({
    /** How many slides there are. */
    count: Schema.Number,
    orientation: Schema.optional(CarouselOrientation)
  }),
  model: Schema.Struct({ index: Schema.Number, canScrollPrev: Schema.Boolean, canScrollNext: Schema.Boolean }),
  message: CarouselMessage,
  events: CarouselEvents
}).make({
  init: () => ({ index: 0, canScrollPrev: false, canScrollNext: false }),
  update: ($, message) => {
    const scrollTo = (index: number) => {
      const target = Math.min(Math.max(index, 0), $.props.count - 1)
      return $.evolve({}).run(
        HtmlCommand.scrollIntoView(Slide.at(String(target)), silent, {
          behavior: "smooth",
          block: "nearest",
          inline: "start"
        })
      )
    }
    const vertical = $.props.orientation === "vertical"
    return CarouselMessage.match(message, {
      ScrolledTrack: ({ index, canScrollPrev, canScrollNext }) =>
        index === $.model.index
          ? $.evolve({ canScrollPrev, canScrollNext })
          : $.evolve({ index, canScrollPrev, canScrollNext }).emit(CarouselEvents.Settled({ index })),
      ClickedPrevious: () => scrollTo($.model.index - 1),
      ClickedNext: () => scrollTo($.model.index + 1),
      PressedKey: ({ key }) =>
        key === (vertical ? "ArrowUp" : "ArrowLeft")
          ? scrollTo($.model.index - 1)
          : key === (vertical ? "ArrowDown" : "ArrowRight")
          ? scrollTo($.model.index + 1)
          : $.model
    })
  },
  parts: (p, model) => {
    const orientation = p.props.orientation ?? "horizontal"
    return {
      orientation,
      index: model.index,
      canScrollPrev: model.canScrollPrev,
      canScrollNext: model.canScrollNext,
      root: p.part("div", (b) =>
        b.attrs({ role: "region", "aria-roledescription": "carousel", "data-orientation": orientation }).on(
          "keydown",
          ({ key }) =>
            (orientation === "vertical" ? key === "ArrowUp" || key === "ArrowDown" : key === "ArrowLeft" || key === "ArrowRight")
              ? CarouselMessage.PressedKey({ key })
              : undefined,
          { preventDefault: true }
        )),
      viewport: p.part("div", (b) =>
        b.attr("data-orientation", orientation).onMount(
          TrackCarousel().pipe(Mount.map((position) => CarouselMessage.ScrolledTrack(position)))
        )),
      slide: p.part("div", (b, index: number) =>
        b.ref(Slide.at(String(index))).attrs({
          role: "group",
          "aria-roledescription": "slide",
          "aria-label": `${index + 1} of ${p.props.count}`
        })),
      previous: p.part("button", (b) =>
        b.attrs({ type: "button", disabled: model.canScrollPrev ? undefined : "" }).on("click", () => CarouselMessage.ClickedPrevious())),
      next: p.part("button", (b) =>
        b.attrs({ type: "button", disabled: model.canScrollNext ? undefined : "" }).on("click", () => CarouselMessage.ClickedNext()))
    }
  }
})

export type CarouselParts = Component.Headless.Parts<typeof Carousel>

interface ClassOption {
  readonly class?: string | undefined
}

/** The region around the track and the buttons. */
export const CarouselRoot = <Msg>(h: Html.H<Msg>, carousel: CarouselParts, options: ClassOption = {}) =>
  carousel.root(h.div.class(cn("relative", options.class))).attr("data-slot", "carousel")

/** The scrolling track. Chain the `CarouselItem`s on it. */
export const CarouselContent = <Msg>(h: Html.H<Msg>, carousel: CarouselParts, options: ClassOption = {}) =>
  h.div
    .class(cn("flex", carousel.orientation === "horizontal" ? "-ml-4" : "-mt-4 h-full flex-col", options.class))
    .forward((track) =>
      carousel
        .viewport(
          h.div.class(
            cn(
              "overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              carousel.orientation === "horizontal" ? "snap-x snap-mandatory overflow-x-auto" : "h-full snap-y snap-mandatory overflow-y-auto"
            )
          )
        )
        .attr("data-slot", "carousel-content")
        .children(track)
    )

/** Slide `index`, counted from 0. Size it with a `basis-*` class: one per view by default. */
export const CarouselItem = <Msg>(h: Html.H<Msg>, carousel: CarouselParts, options: ClassOption & { readonly index: number }) =>
  carousel
    .slide(
      h.div.class(
        cn(
          "min-w-0 shrink-0 grow-0 basis-full snap-start",
          carousel.orientation === "horizontal" ? "pl-4" : "pt-4",
          options.class
        )
      ),
      options.index
    )
    .key(String(options.index))
    .attr("data-slot", "carousel-item")

const navClass = cn(buttonVariants({ variant: "outline", size: "icon-sm" }), "absolute touch-manipulation")

/** The button that scrolls back one slide. */
export const CarouselPrevious = <Msg>(h: Html.H<Msg>, carousel: CarouselParts, options: ClassOption = {}) =>
  carousel
    .previous(
      h.button.class(
        cn(
          navClass,
          "cn-carousel-previous",
          carousel.orientation === "horizontal" ? "inset-y-0 -left-12 my-auto" : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
          options.class
        )
      )
    )
    .attr("data-slot", "carousel-previous")
    .children(Icon(h, ChevronLeftIcon, { class: "cn-rtl-flip" }), h.span.class("sr-only").children("Previous slide"))

/** The button that scrolls on one slide. */
export const CarouselNext = <Msg>(h: Html.H<Msg>, carousel: CarouselParts, options: ClassOption = {}) =>
  carousel
    .next(
      h.button.class(
        cn(
          navClass,
          "cn-carousel-next",
          carousel.orientation === "horizontal" ? "inset-y-0 -right-12 my-auto" : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
          options.class
        )
      )
    )
    .attr("data-slot", "carousel-next")
    .children(Icon(h, ChevronRightIcon, { class: "cn-rtl-flip" }), h.span.class("sr-only").children("Next slide"))
