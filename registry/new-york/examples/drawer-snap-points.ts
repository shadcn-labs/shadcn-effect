import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DrawerSnapPoint } from "@effect/ui-kit"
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

const snapPoints = ["148px", "355px", 1]

const DrawerSnapPointsMessage = UiSchema.TaggedEnum({
  RequestedOpenSheet: {},
  RequestedCloseSheet: {},
  SnappedSheet: { snapPoint: DrawerSnapPoint }
})

export const DrawerSnapPoints = Html.component({
  name: "DrawerSnapPoints",
  model: Schema.Struct({ open: Schema.Boolean, snapPoint: DrawerSnapPoint }),
  message: DrawerSnapPointsMessage
}).make({
  init: () => ({ open: false, snapPoint: "148px" }),
  update: {
    RequestedOpenSheet: ($) => $.evolve({ open: true, snapPoint: "148px" }),
    RequestedCloseSheet: ($) => $.evolve({ open: false }),
    SnappedSheet: ($, { snapPoint }) => $.evolve({ snapPoint })
  },
  view: (h, model) =>
    Drawer(h, {
      props: { open: model.open, snapPoints, snapPoint: model.snapPoint },
      onEmit: {
        RequestedOpen: () => DrawerSnapPointsMessage.RequestedOpenSheet(),
        RequestedClose: () => DrawerSnapPointsMessage.RequestedCloseSheet(),
        Settled: () => undefined,
        Snapped: ({ snapPoint }) => DrawerSnapPointsMessage.SnappedSheet({ snapPoint })
      },
      view: (drawer) =>
        h.div(
          Button(h, { variant: "outline", element: DrawerTrigger(h, drawer) }).children("Open Snap Drawer"),
          DrawerContent(h, drawer, { class: "h-[calc(100dvh-1.5rem)] max-h-none" }).children(
            h.div.class("mx-auto flex w-full max-w-md flex-1 flex-col").children(
              DrawerHeader(h).children(
                DrawerTitle(h, drawer).children("Snap Points"),
                DrawerDescription(h, drawer).children(
                  "Drag the handle, or press the button below, to rest the drawer at 148px, 355px or full height."
                )
              ),
              h.div.class("flex flex-col gap-2 px-4").children(
                drawer
                  .snapTrigger(h.button.class("bg-muted hover:bg-muted/80 rounded-md px-3 py-2 text-sm font-medium"))
                  .attr("aria-label", "Resize drawer")
                  .children("Next snap point"),
                drawer.snapStatus(h.div.class("text-muted-foreground text-center text-sm")).children(
                  `Resting at ${model.snapPoint === 1 ? "full height" : model.snapPoint}`
                )
              ),
              drawer.content(h.div.class("grid gap-3 p-4")).children(
                Array.from({ length: 12 }, (_, index) =>
                  h.div
                    .key(String(index))
                    .class("bg-muted/50 rounded-md border p-4 text-sm")
                    .children(`Item ${index + 1}`))
              ),
              DrawerFooter(h).children(
                Button(h, { variant: "outline", element: DrawerClose(h, drawer) }).children("Close")
              )
            )
          )
        )
    })
})
