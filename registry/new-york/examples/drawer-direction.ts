import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DrawerSwipeDirection } from "@effect/ui-kit"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from "@/registry/new-york/ui/drawer"

const directions = [
  { direction: "up", label: "Top" },
  { direction: "right", label: "Right" },
  { direction: "down", label: "Bottom" },
  { direction: "left", label: "Left" }
] as const

const DrawerDirectionMessage = UiSchema.TaggedEnum({
  RequestedOpenDrawer: { direction: DrawerSwipeDirection },
  RequestedCloseDrawer: {}
})

export const DrawerDirection = Html.component({
  name: "DrawerDirection",
  model: Schema.Struct({ open: Schema.NullOr(DrawerSwipeDirection) }),
  message: DrawerDirectionMessage
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpenDrawer: ($, { direction }) => $.evolve({ open: direction }),
    RequestedCloseDrawer: ($) => $.evolve({ open: null })
  },
  view: (h, model) =>
    h.div.class("flex flex-wrap gap-2").children(
      directions.map(({ direction, label }) =>
        Drawer(h, {
          key: direction,
          props: { open: model.open === direction, swipeDirection: direction },
          onEmit: {
            RequestedOpen: () => DrawerDirectionMessage.RequestedOpenDrawer({ direction }),
            RequestedClose: () => DrawerDirectionMessage.RequestedCloseDrawer(),
            Settled: () => undefined,
            Snapped: () => undefined
          },
          view: (drawer) =>
            h.div(
              Button(h, { variant: "outline", element: DrawerTrigger(h, drawer) }).children(label),
              DrawerContent(h, drawer).children(
                DrawerHeader(h).children(
                  DrawerTitle(h, drawer).children(`${label} drawer`),
                  DrawerDescription(h, drawer).children(
                    `Swipe ${direction} to dismiss it, or press Escape.`
                  )
                ),
                h.div.class("text-muted-foreground px-4 text-sm").children(
                  "The kit's Drawer follows the pointer or the finger while it's swiped, and settles back or closes on release."
                ),
                DrawerFooter(h).children(
                  Button(h, { variant: "outline", element: DrawerClose(h, drawer) }).children("Close")
                )
              )
            )
        })
      )
    )
})
