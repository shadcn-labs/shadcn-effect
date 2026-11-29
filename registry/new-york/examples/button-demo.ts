import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { ArrowUpRightIcon } from "@/registry/new-york/lib/icons"

const ButtonDemoMessage = UiSchema.TaggedEnum({ ClickedButton: {} })

export const ButtonDemo = Html.component({
  name: "ButtonDemo",
  model: Schema.Struct({ presses: Schema.Number }),
  message: ButtonDemoMessage
}).make({
  init: () => ({ presses: 0 }),
  update: {
    ClickedButton: ($) => $.evolve({ presses: (presses) => presses + 1 })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      h.div.class("flex flex-wrap items-center gap-2 md:flex-row").children(
        Button(h, { variant: "outline", onPress: ButtonDemoMessage.ClickedButton() }).children("Button"),
        Button(h, { variant: "outline", size: "icon", onPress: ButtonDemoMessage.ClickedButton() })
          .attr("aria-label", "Submit")
          .children(Icon(h, ArrowUpRightIcon))
      ),
      h.p.class("text-muted-foreground text-sm tabular-nums").children(`Pressed ${model.presses} times`)
    )
})
