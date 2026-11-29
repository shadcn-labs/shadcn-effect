import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { ButtonGroup } from "@/registry/new-york/ui/button-group"
import { MinusIcon, PlusIcon } from "@/registry/new-york/lib/icons"

export const ButtonGroupOrientation = Html.component({
  name: "ButtonGroupOrientation",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ButtonGroup(h, { orientation: "vertical", class: "h-fit" })
      .attr("aria-label", "Media controls")
      .children(
        Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Increase").children(Icon(h, PlusIcon)),
        Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Decrease").children(Icon(h, MinusIcon))
      )
})
