import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/new-york/ui/tooltip"

const Side = Schema.Literals(["top", "right", "bottom", "left"])

const TooltipSidesMessage = UiSchema.TaggedEnum({
  RequestedOpenTooltip: { side: Side },
  RequestedCloseTooltip: { side: Side }
})

/** One provider around the four: once one shows, the next opens without the delay. */
export const TooltipSides = Html.component({
  name: "TooltipSides",
  model: Schema.Struct({ open: Schema.NullOr(Side) }),
  message: TooltipSidesMessage
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpenTooltip: ($, { side }) => $.evolve({ open: side }),
    RequestedCloseTooltip: ($, { side }) => $.evolve({ open: (open) => (open === side ? null : open) })
  },
  view: (h, model) =>
    TooltipProvider(h, {
      props: {},
      view: () =>
        h.div.class("flex flex-wrap gap-2").children(
          Side.literals.map((side) =>
            Tooltip(h, {
              key: side,
              props: { open: model.open === side, side },
              onEmit: {
                RequestedOpen: () => TooltipSidesMessage.RequestedOpenTooltip({ side }),
                RequestedClose: () => TooltipSidesMessage.RequestedCloseTooltip({ side })
              },
              view: (tooltip) =>
                h.div(
                  Button(h, { variant: "outline", element: TooltipTrigger(h, tooltip), class: "capitalize" }).children(side),
                  TooltipContent(h, tooltip).children(`Shown on the ${side}`)
                )
            })
          )
        )
    })
})
