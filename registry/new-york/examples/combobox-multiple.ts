import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem
} from "@/registry/new-york/ui/combobox"

const labels = [
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature" },
  { value: "documentation", label: "Documentation" },
  { value: "design", label: "Design" },
  { value: "performance", label: "Performance" },
  { value: "security", label: "Security" },
  { value: "good-first-issue", label: "Good first issue" }
]

const ComboboxMultipleMessage = UiSchema.TaggedEnum({
  RequestedOpenLabels: {},
  RequestedCloseLabels: {},
  PickedLabels: { value: Schema.Array(Schema.String) },
  UpdatedQuery: { query: Schema.String }
})

/** Picks several; Backspace in the empty input removes the last chip. */
export const ComboboxMultiple = Html.component({
  name: "ComboboxMultiple",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.Array(Schema.String), query: Schema.String }),
  message: ComboboxMultipleMessage
}).make({
  init: () => ({ open: false, value: ["bug", "design"], query: "" }),
  update: {
    RequestedOpenLabels: ($) => $.evolve({ open: true }),
    RequestedCloseLabels: ($) => $.evolve({ open: false }),
    PickedLabels: ($, { value }) => $.evolve({ value }),
    UpdatedQuery: ($, { query }) => $.evolve({ query })
  },
  view: (h, model) =>
    Combobox(h, {
      props: { open: model.open, value: model.value, inputValue: model.query, items: labels, multiple: true },
      onEmit: {
        RequestedOpen: () => ComboboxMultipleMessage.RequestedOpenLabels(),
        RequestedClose: () => ComboboxMultipleMessage.RequestedCloseLabels(),
        Picked: ({ value }) =>
          ComboboxMultipleMessage.PickedLabels({ value: typeof value === "string" ? [value] : value ?? [] }),
        RequestedInputValue: ({ inputValue }) => ComboboxMultipleMessage.UpdatedQuery({ query: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.div.class("w-full max-w-xs").children(
          ComboboxChips(h, combobox).children(
            combobox.selectedItems.map((item) => ComboboxChip(h, combobox, { value: item.value }).children(item.label)),
            ComboboxChipsInput(h, combobox).attrs({
              placeholder: model.value.length === 0 ? "Add labels" : "",
              "aria-label": "Labels"
            })
          ),
          ComboboxContent(h, combobox).children(
            combobox.items.map((item) => ComboboxItem(h, combobox, { value: item.value }).children(item.label)),
            ComboboxEmpty(h, combobox).children(combobox.listEmpty ? "No labels found." : "")
          )
        )
    })
})
