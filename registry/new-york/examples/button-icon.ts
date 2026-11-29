import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { CircleFadingArrowUpIcon } from "@/registry/new-york/lib/icons"

export const ButtonIcon = Html.component({
  name: "ButtonIcon",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Button(h, { variant: "secondary", size: "icon", class: "size-8" })
      .attr("aria-label", "Upgrade")
      .children(Icon(h, CircleFadingArrowUpIcon))
})
