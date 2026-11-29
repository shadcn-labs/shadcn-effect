import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { Switch } from "@/registry/new-york/ui/switch"

const SwitchSizeMessage = UiSchema.TaggedEnum({
  ToggledSmall: { checked: Schema.Boolean },
  ToggledDefault: { checked: Schema.Boolean }
})

export const SwitchSize = Html.component({
  name: "SwitchSize",
  model: Schema.Struct({ small: Schema.Boolean, regular: Schema.Boolean }),
  message: SwitchSizeMessage
}).make({
  init: () => ({ small: true, regular: true }),
  update: {
    ToggledSmall: ($, { checked }) => $.evolve({ small: checked }),
    ToggledDefault: ($, { checked }) => $.evolve({ regular: checked })
  },
  view: (h, model) =>
    h.div.class("flex flex-col gap-4").children(
      h.div.class("flex items-center gap-2").children(
        Switch(h, {
          size: "sm",
          props: { checked: model.small },
          onToggle: ({ checked }) => SwitchSizeMessage.ToggledSmall({ checked })
        }).attr("id", "switch-size-sm"),
        Label(h).attr("for", "switch-size-sm").children("Small")
      ),
      h.div.class("flex items-center gap-2").children(
        Switch(h, {
          props: { checked: model.regular },
          onToggle: ({ checked }) => SwitchSizeMessage.ToggledDefault({ checked })
        }).attr("id", "switch-size-default"),
        Label(h).attr("for", "switch-size-default").children("Default")
      )
    )
})
