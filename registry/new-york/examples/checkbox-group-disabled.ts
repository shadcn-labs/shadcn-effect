import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Checkbox } from "@/registry/new-york/ui/checkbox"
import { CheckboxGroup, CheckboxGroupRoot } from "@/registry/new-york/ui/checkbox-group"
import { Label } from "@/registry/new-york/ui/label"

const permissions = [
  { value: "read", label: "Read", disabled: true },
  { value: "write", label: "Write", disabled: false },
  { value: "delete", label: "Delete", disabled: false },
  { value: "admin", label: "Administer", disabled: true }
] as const

const allPermissions = permissions.map((permission) => permission.value)

const CheckboxGroupDisabledMessage = UiSchema.TaggedEnum({
  UpdatedPermissions: { value: Schema.Array(Schema.String) }
})

// A disabled member keeps its state while the parent ticks and unticks the rest.
export const CheckboxGroupDisabled = Html.component({
  name: "CheckboxGroupDisabled",
  model: Schema.Struct({ permissions: Schema.Array(Schema.String) }),
  message: CheckboxGroupDisabledMessage
}).make({
  init: () => ({ permissions: ["read"] }),
  update: {
    UpdatedPermissions: ($, { value }) => $.evolve({ permissions: value })
  },
  view: (h, model) =>
    CheckboxGroup(h, {
      props: { value: model.permissions, allValues: allPermissions, name: "permission" },
      onEmit: { Updated: ({ value }) => CheckboxGroupDisabledMessage.UpdatedPermissions({ value }) },
      view: (checkboxGroup) =>
        CheckboxGroupRoot(h, checkboxGroup).attr("aria-labelledby", "permissions-caption").children(
          h.div.class("flex items-center gap-3").children(
            Checkbox(h, { key: "all", props: { parent: true, id: "permissions-all" } }),
            Label(h).attr("for", "permissions-all").attr("id", "permissions-caption").children("Permissions")
          ),
          permissions.map((permission) =>
            h.div.key(permission.value).class("ml-6 flex items-center gap-3").children(
              Checkbox(h, {
                key: permission.value,
                props: { value: permission.value, disabled: permission.disabled, id: `permission-${permission.value}` }
              }),
              Label(h).attr("for", `permission-${permission.value}`).children(permission.label)
            )
          )
        )
    })
})
