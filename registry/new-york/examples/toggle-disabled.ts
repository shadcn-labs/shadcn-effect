import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Toggle } from "@/registry/new-york/ui/toggle"
import { UnderlineIcon } from "@/registry/new-york/lib/icons"

export const ToggleDisabled = Html.component({
  name: "ToggleDisabled",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Toggle(h, { props: { pressed: false, disabled: true } })
      .attr("aria-label", "Toggle underline")
      .children(Icon(h, UnderlineIcon))
})
