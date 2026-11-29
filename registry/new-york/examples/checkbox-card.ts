import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox as CheckboxPrimitive } from "@effect/ui-kit"
import { Schema } from "effect"
import { CheckboxIndicator, CheckboxRoot } from "@/registry/new-york/ui/checkbox"

const CheckboxCardMessage = UiSchema.TaggedEnum({
  ToggledNotifications: { checked: Schema.Boolean }
})

export const CheckboxCard = Html.component({
  name: "CheckboxCard",
  model: Schema.Struct({ notifications: Schema.Boolean }),
  message: CheckboxCardMessage
}).make({
  init: () => ({ notifications: true }),
  update: {
    ToggledNotifications: ($, { checked }) => $.evolve({ notifications: checked })
  },
  view: (h, model) =>
    CheckboxPrimitive(h, {
      props: { checked: model.notifications },
      onEmit: { Toggled: ({ checked }) => CheckboxCardMessage.ToggledNotifications({ checked }) },
      view: (checkbox) =>
        h.label
          .class(
            "hover:bg-accent/50 flex max-w-sm items-start gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950"
          )
          .children(
            CheckboxRoot(h, checkbox, {
              class:
                "data-[checked]:border-blue-600 data-[checked]:bg-blue-600 data-[checked]:text-white dark:data-[checked]:border-blue-700 dark:data-[checked]:bg-blue-700"
            }).children(CheckboxIndicator(h, checkbox)),
            h.div.class("grid gap-1.5 font-normal").children(
              h.p.class("text-sm leading-none font-medium").children("Enable notifications"),
              h.p.class("text-muted-foreground text-sm").children(
                "You can enable or disable notifications at any time."
              )
            )
          )
    })
})
