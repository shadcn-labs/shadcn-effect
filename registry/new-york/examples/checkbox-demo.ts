import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Checkbox } from "@/registry/new-york/ui/checkbox"
import { Label } from "@/registry/new-york/ui/label"

const CheckboxDemoMessage = UiSchema.TaggedEnum({
  ToggledTerms: { checked: Schema.Boolean },
  ToggledNotifications: { checked: Schema.Boolean }
})

export const CheckboxDemo = Html.component({
  name: "CheckboxDemo",
  model: Schema.Struct({ terms: Schema.Boolean, notifications: Schema.Boolean }),
  message: CheckboxDemoMessage
}).make({
  init: () => ({ terms: false, notifications: true }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ terms: checked }),
    ToggledNotifications: ($, { checked }) => $.evolve({ notifications: checked })
  },
  view: (h, model) =>
    h.div.class("flex flex-col gap-6").children(
      h.div.class("flex items-center gap-3").children(
        Checkbox(h, {
          key: "terms",
          props: { checked: model.terms, id: "terms" },
          onEmit: { Toggled: ({ checked }) => CheckboxDemoMessage.ToggledTerms({ checked }) }
        }),
        Label(h).attr("for", "terms").children("Accept terms and conditions")
      ),
      h.div.class("flex items-start gap-3").children(
        Checkbox(h, {
          key: "notifications",
          props: { checked: model.notifications, id: "notifications" },
          onEmit: { Toggled: ({ checked }) => CheckboxDemoMessage.ToggledNotifications({ checked }) }
        }),
        h.div.class("grid gap-2").children(
          Label(h).attr("for", "notifications").children("Enable notifications"),
          h.p.class("text-muted-foreground text-sm").children(
            "You can enable or disable notifications at any time."
          )
        )
      ),
      h.div.class("flex items-center gap-3").children(
        Checkbox(h, { key: "disabled", props: { checked: false, disabled: true, id: "toggle" } }),
        Label(h).attr("for", "toggle").children("Disabled")
      )
    )
})
