import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Toggle } from "@/registry/new-york/ui/toggle"
import { ItalicIcon } from "@/registry/new-york/lib/icons"

const ToggleOutlineMessage = UiSchema.TaggedEnum({ ToggledItalic: { pressed: Schema.Boolean } })

export const ToggleOutline = Html.component({
  name: "ToggleOutline",
  model: Schema.Struct({ italic: Schema.Boolean }),
  message: ToggleOutlineMessage
}).make({
  init: () => ({ italic: false }),
  update: {
    ToggledItalic: ($, { pressed }) => $.evolve({ italic: pressed })
  },
  view: (h, model) =>
    Toggle(h, {
      variant: "outline",
      props: { pressed: model.italic },
      onToggle: ({ pressed }) => ToggleOutlineMessage.ToggledItalic({ pressed })
    })
      .attr("aria-label", "Toggle italic")
      .children(Icon(h, ItalicIcon))
})
