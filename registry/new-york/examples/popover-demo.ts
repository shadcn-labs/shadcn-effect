import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/new-york/ui/popover"

const Dimension = Schema.Literals(["width", "maxWidth", "height", "maxHeight"])

const dimensions = [
  { field: "width", label: "Width" },
  { field: "maxWidth", label: "Max. width" },
  { field: "height", label: "Height" },
  { field: "maxHeight", label: "Max. height" }
] as const

const PopoverDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenDimensions: {},
  RequestedCloseDimensions: {},
  UpdatedDimension: { field: Dimension, value: Schema.String }
})

export const PopoverDemo = Html.component({
  name: "PopoverDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    width: Schema.String,
    maxWidth: Schema.String,
    height: Schema.String,
    maxHeight: Schema.String
  }),
  message: PopoverDemoMessage
}).make({
  init: () => ({ open: false, width: "100%", maxWidth: "300px", height: "25px", maxHeight: "none" }),
  update: {
    RequestedOpenDimensions: ($) => $.evolve({ open: true }),
    RequestedCloseDimensions: ($) => $.evolve({ open: false }),
    UpdatedDimension: ($, { field, value }) => $.evolve({ [field]: value })
  },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, sideOffset: 4 },
      onEmit: {
        RequestedOpen: () => PopoverDemoMessage.RequestedOpenDimensions(),
        RequestedClose: () => PopoverDemoMessage.RequestedCloseDimensions(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div(
          Button(h, { variant: "outline", element: PopoverTrigger(h, popover) }).children("Open popover"),
          PopoverContent(h, popover, { class: "w-80" }).children(
            h.div.class("grid gap-4").children(
              h.div.class("space-y-2").children(
                popover.title(h.h4.class("leading-none font-medium")).children("Dimensions"),
                popover.description(h.p.class("text-muted-foreground text-sm")).children(
                  "Set the dimensions for the layer."
                )
              ),
              h.div.class("grid gap-2").children(
                dimensions.map(({ field, label }) =>
                  h.div.key(field).class("grid grid-cols-3 items-center gap-4").children(
                    Label(h).attr("for", `popover-demo-${field}`).children(label),
                    Input(h, {
                      class: "col-span-2 h-8",
                      props: { value: model[field] },
                      onUpdate: ({ value }) => PopoverDemoMessage.UpdatedDimension({ field, value })
                    }).attr("id", `popover-demo-${field}`)
                  )
                )
              )
            )
          )
        )
    })
})
