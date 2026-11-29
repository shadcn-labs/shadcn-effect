import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Checkbox } from "@/registry/new-york/ui/checkbox"
import { CheckboxGroup, CheckboxGroupRoot } from "@/registry/new-york/ui/checkbox-group"
import { Label } from "@/registry/new-york/ui/label"

const items = [
  { value: "recents", label: "Recents" },
  { value: "home", label: "Home" },
  { value: "applications", label: "Applications" },
  { value: "desktop", label: "Desktop" },
  { value: "downloads", label: "Downloads" },
  { value: "documents", label: "Documents" }
] as const

const CheckboxGroupSidebarMessage = UiSchema.TaggedEnum({
  UpdatedItems: { value: Schema.Array(Schema.String) }
})

export const CheckboxGroupSidebar = Html.component({
  name: "CheckboxGroupSidebar",
  model: Schema.Struct({ items: Schema.Array(Schema.String) }),
  message: CheckboxGroupSidebarMessage
}).make({
  init: () => ({ items: ["recents", "home"] }),
  update: {
    UpdatedItems: ($, { value }) => $.evolve({ items: value })
  },
  view: (h, model) =>
    h.div.class("flex flex-col gap-4").children(
      h.div.class("flex flex-col gap-1").children(
        h.p.class("text-base font-medium").attr("id", "sidebar-caption").children("Sidebar"),
        h.p.class("text-muted-foreground text-sm").children(
          "Select the items you want to display in the sidebar."
        )
      ),
      CheckboxGroup(h, {
        props: { value: model.items, name: "items" },
        onEmit: { Updated: ({ value }) => CheckboxGroupSidebarMessage.UpdatedItems({ value }) },
        view: (checkboxGroup) =>
          CheckboxGroupRoot(h, checkboxGroup, { class: "gap-2" }).attr("aria-labelledby", "sidebar-caption")
            .children(
              items.map((item) =>
                h.div.key(item.value).class("flex items-center gap-3").children(
                  Checkbox(h, { key: item.value, props: { value: item.value, id: `sidebar-${item.value}` } }),
                  Label(h, { class: "font-normal" }).attr("for", `sidebar-${item.value}`).children(item.label)
                )
              )
            )
      }),
      h.p.class("text-muted-foreground text-sm").children(
        model.items.length === 0 ? "Nothing selected." : `Selected: ${model.items.join(", ")}`
      )
    )
})
