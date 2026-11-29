import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/new-york/ui/tooltip"

const TooltipDemoMessage = UiSchema.TaggedEnum({ RequestedOpenTooltip: {}, RequestedCloseTooltip: {} })

export const TooltipDemo = Html.component({
  name: "TooltipDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: TooltipDemoMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenTooltip: ($) => $.evolve({ open: true }),
    RequestedCloseTooltip: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Tooltip(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => TooltipDemoMessage.RequestedOpenTooltip(),
        RequestedClose: () => TooltipDemoMessage.RequestedCloseTooltip()
      },
      view: (tooltip) =>
        h.div(
          Button(h, { variant: "outline", element: TooltipTrigger(h, tooltip) }).children("Hover"),
          TooltipContent(h, tooltip).children(h.p("Add to library"))
        )
    })
})
