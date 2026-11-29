import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Redacted, Schema } from "effect"
import { InputOTP } from "@/registry/new-york/ui/input-otp"

const Code = Schema.Redacted(Schema.String)

const InputOTPDemoMessage = UiSchema.TaggedEnum({
  UpdatedCode: { value: Code },
  CompletedCode: { value: Code }
})

export const InputOtpDemo = Html.component({
  name: "InputOtpDemo",
  model: Schema.Struct({ code: Code, completed: Schema.Boolean }),
  message: InputOTPDemoMessage
}).make({
  init: () => ({ code: Redacted.make(""), completed: false }),
  update: {
    UpdatedCode: ($, { value }) => $.evolve({ code: value, completed: false }),
    CompletedCode: ($, { value }) => $.evolve({ code: value, completed: true })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-3").children(
      InputOTP(h, {
        props: { value: model.code, length: 6 },
        groups: [3, 3],
        attrs: { "aria-label": "Verification code" },
        onEmit: {
          Updated: ({ value }) => InputOTPDemoMessage.UpdatedCode({ value }),
          Completed: ({ value }) => InputOTPDemoMessage.CompletedCode({ value }),
          Rejected: () => undefined
        }
      }),
      h.p.class("text-muted-foreground text-center text-sm").attr("role", "status").children(
        model.completed
          ? "Code complete."
          : `${Redacted.value(model.code).length} of 6 digits. Try pasting 123456.`
      )
    )
})
