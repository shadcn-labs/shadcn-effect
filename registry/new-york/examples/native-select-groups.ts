import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/registry/new-york/ui/native-select"

const departments = [
  { label: "Engineering", options: ["Frontend", "Backend", "DevOps"] },
  { label: "Sales", options: ["Sales Rep", "Account Manager", "Sales Director"] },
  { label: "Operations", options: ["Support", "Product Manager", "Ops Manager"] }
]

const NativeSelectGroupsMessage = UiSchema.TaggedEnum({ PickedRole: { value: Schema.String } })

export const NativeSelectGroups = Html.component({
  name: "NativeSelectGroups",
  model: Schema.Struct({ role: Schema.String }),
  message: NativeSelectGroupsMessage
}).make({
  init: () => ({ role: "Frontend" }),
  update: {
    PickedRole: ($, { value }) => $.evolve({ role: value })
  },
  view: (h, model) =>
    NativeSelect(h, { value: model.role, onChange: ({ value }) => NativeSelectGroupsMessage.PickedRole({ value }) })
      .attr("aria-label", "Role")
      .children(
        departments.map((department) =>
          NativeSelectOptGroup(h).key(department.label).attr("label", department.label).children(
            department.options.map((option) => NativeSelectOption(h).key(option).attr("value", option).children(option))
          )
        )
      )
})
