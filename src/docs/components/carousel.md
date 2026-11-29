---
title: Carousel
description: A carousel with motion and swipe built using CSS scroll snapping.
---

::ComponentPreview{name="carousel-demo"}

## Installation

::InstallCommand{name="carousel"}

Or copy the source into `components/ui/carousel.ts`:

::ComponentSource{name="carousel"}

## Usage

shadcn/ui's carousel is built on Embla. This one scrolls a track with CSS scroll snapping, so touch swiping is native and nothing runs to lay it out. It owns which slide is on screen.

```ts
Carousel(h, {
  props: { count: 5 },
  onEmit: { Settled: ({ index }) => Message.SettledSlide({ index }) },
  view: (carousel) =>
    CarouselRoot(h, carousel, { class: "w-full max-w-xs" }).children(
      CarouselContent(h, carousel).children(
        [0, 1, 2, 3, 4].map((index) => CarouselItem(h, carousel, { index }).children(...))
      ),
      CarouselPrevious(h, carousel),
      CarouselNext(h, carousel)
    )
})
```

Size the slides with a `basis-*` class on `CarouselItem`: `basis-1/3` shows three at once. Pass `orientation: "vertical"` in `props` for a vertical track; give it a height.

`Settled` reports each new slide on screen, as Embla's `select` event does.
