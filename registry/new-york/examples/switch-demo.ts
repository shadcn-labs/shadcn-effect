import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { Switch } from "@/registry/new-york/ui/switch"

const SwitchDemoMessage = UiSchema.TaggedEnum({ ToggledAirplaneMode: { checked: Schema.Boolean } })

export const SwitchDemo = Html.component({
  name: "SwitchDemo",
  model: Schema.Struct({ airplaneMode: Schema.Boolean }),
  message: SwitchDemoMessage
}).make({
  init: () => ({ airplaneMode: false }),
  update: {
    ToggledAirplaneMode: ($, { checked }) => $.evolve({ airplaneMode: checked })
  },
  view: (h, model) =>
    h.div.class("flex items-center space-x-2").children(
      Switch(h, {
        props: { checked: model.airplaneMode },
        onToggle: ({ checked }) => SwitchDemoMessage.ToggledAirplaneMode({ checked })
      }).attr("id", "airplane-mode"),
      Label(h).attr("for", "airplane-mode").children("Airplane Mode")
    )
})
