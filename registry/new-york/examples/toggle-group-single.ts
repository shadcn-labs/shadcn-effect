import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ToggleGroup, ToggleGroupItem, ToggleGroupRoot } from "@/registry/new-york/ui/toggle-group"
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "@/registry/new-york/lib/icons"

const ToggleGroupSingleMessage = UiSchema.TaggedEnum({
  ToggledAlignment: { value: Schema.Array(Schema.String) }
})

const items = [
  { value: "left", label: "Align left", icon: AlignLeftIcon },
  { value: "center", label: "Align center", icon: AlignCenterIcon },
  { value: "right", label: "Align right", icon: AlignRightIcon }
]

export const ToggleGroupSingle = Html.component({
  name: "ToggleGroupSingle",
  model: Schema.Struct({ alignment: Schema.Array(Schema.String) }),
  message: ToggleGroupSingleMessage
}).make({
  init: () => ({ alignment: ["left"] }),
  update: {
    ToggledAlignment: ($, { value }) => $.evolve({ alignment: value })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-3").children(
      ToggleGroup(h, {
        props: { value: model.alignment, items: items.map(({ value }) => ({ value })) },
        onEmit: { Toggled: ({ value }) => ToggleGroupSingleMessage.ToggledAlignment({ value }) },
        view: (toggleGroup) =>
          ToggleGroupRoot(h, toggleGroup, { spacing: 1 }).attr("aria-label", "Text alignment").children(
            items.map((item) =>
              ToggleGroupItem(h, toggleGroup, { value: item.value })
                .key(item.value)
                .attr("aria-label", item.label)
                .children(Icon(h, item.icon))
            )
          )
      }),
      h.p.class("text-muted-foreground text-sm").children(`Alignment: ${model.alignment[0] ?? "none"}`)
    )
})
