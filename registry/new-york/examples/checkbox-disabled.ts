import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Checkbox } from "@/registry/new-york/ui/checkbox"

export const CheckboxDisabled = Html.component({
  name: "CheckboxDisabled",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex items-center space-x-2").children(
      Checkbox(h, { props: { disabled: true, id: "terms2" } }),
      h.label
        .class("text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70")
        .attr("for", "terms2")
        .children("Accept terms and conditions")
    )
})
