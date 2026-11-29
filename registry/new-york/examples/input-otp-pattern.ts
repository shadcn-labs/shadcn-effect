import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Redacted, Schema } from "effect"
import { InputOTP } from "@/registry/new-york/ui/input-otp"

const Code = Schema.Redacted(Schema.String)

const InputOtpPatternMessage = UiSchema.TaggedEnum({ UpdatedCode: { value: Code } })

/** Letters and digits, entered as one group. */
export const InputOtpPattern = Html.component({
  name: "InputOtpPattern",
  model: Schema.Struct({ code: Code }),
  message: InputOtpPatternMessage
}).make({
  init: () => ({ code: Redacted.make("") }),
  update: {
    UpdatedCode: ($, { value }) => $.evolve({ code: value })
  },
  view: (h, model) =>
    InputOTP(h, {
      props: { value: model.code, length: 6, validationType: "alphanumeric" },
      attrs: { "aria-label": "Invite code" },
      onEmit: {
        Updated: ({ value }) => InputOtpPatternMessage.UpdatedCode({ value }),
        Completed: () => undefined,
        Rejected: () => undefined
      }
    })
})
