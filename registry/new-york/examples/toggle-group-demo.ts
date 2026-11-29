import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ToggleGroup, ToggleGroupItem, ToggleGroupRoot } from "@/registry/new-york/ui/toggle-group"
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@/registry/new-york/lib/icons"

const ToggleGroupDemoMessage = UiSchema.TaggedEnum({
  ToggledFormatting: { value: Schema.Array(Schema.String) }
})

const items = [
  { value: "bold", label: "Toggle bold", icon: BoldIcon },
  { value: "italic", label: "Toggle italic", icon: ItalicIcon },
  { value: "strikethrough", label: "Toggle underline", icon: UnderlineIcon }
]

export const ToggleGroupDemo = Html.component({
  name: "ToggleGroupDemo",
  model: Schema.Struct({ formatting: Schema.Array(Schema.String) }),
  message: ToggleGroupDemoMessage
}).make({
  init: () => ({ formatting: [] }),
  update: {
    ToggledFormatting: ($, { value }) => $.evolve({ formatting: value })
  },
  view: (h, model) =>
    ToggleGroup(h, {
      props: { value: model.formatting, items: items.map(({ value }) => ({ value })), multiple: true },
      onEmit: { Toggled: ({ value }) => ToggleGroupDemoMessage.ToggledFormatting({ value }) },
      view: (toggleGroup) =>
        ToggleGroupRoot(h, toggleGroup, { variant: "outline" }).attr("aria-label", "Text formatting").children(
          items.map((item) =>
            ToggleGroupItem(h, toggleGroup, { value: item.value, variant: "outline" })
              .key(item.value)
              .attr("aria-label", item.label)
              .children(Icon(h, item.icon))
          )
        )
    })
})
