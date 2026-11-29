import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { Switch } from "@/registry/new-york/ui/switch"

export const SwitchDisabled = Html.component({
  name: "SwitchDisabled",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col gap-4").children(
      h.div.class("flex items-center gap-2").children(
        Switch(h, { props: { checked: false, disabled: true } }).attr("id", "switch-disabled"),
        Label(h).attr("for", "switch-disabled").children("Disabled")
      ),
      h.div.class("flex items-center gap-2").children(
        Switch(h, { props: { checked: true, readOnly: true } }).attr("id", "switch-read-only"),
        Label(h).attr("for", "switch-read-only").children("Read-only")
      )
    )
})
