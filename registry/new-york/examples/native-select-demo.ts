import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { NativeSelect, NativeSelectOption } from "@/registry/new-york/ui/native-select"

const statuses = [
  { value: "", label: "Select status" },
  { value: "todo", label: "Todo" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "cancelled", label: "Cancelled" }
]

const NativeSelectDemoMessage = UiSchema.TaggedEnum({ PickedStatus: { value: Schema.String } })

export const NativeSelectDemo = Html.component({
  name: "NativeSelectDemo",
  model: Schema.Struct({ status: Schema.String }),
  message: NativeSelectDemoMessage
}).make({
  init: () => ({ status: "" }),
  update: {
    PickedStatus: ($, { value }) => $.evolve({ status: value })
  },
  view: (h, model) =>
    NativeSelect(h, { value: model.status, onChange: ({ value }) => NativeSelectDemoMessage.PickedStatus({ value }) })
      .attr("aria-label", "Status")
      .children(
        statuses.map((status) =>
          NativeSelectOption(h).key(status.value).attrs({ value: status.value, disabled: status.value === "" ? "" : undefined }).children(status.label)
        )
      )
})
