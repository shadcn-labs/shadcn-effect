import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { Loader2Icon } from "@/registry/new-york/lib/icons"

const ButtonLoadingMessage = UiSchema.TaggedEnum({ ClickedSubmit: {}, CompletedSubmit: {} })

const Submit = Command.make("Submit", {}, () =>
  Effect.sleep("2 seconds").pipe(Effect.as(ButtonLoadingMessage.CompletedSubmit())))

export const ButtonLoading = Html.component({
  name: "ButtonLoading",
  model: Schema.Struct({ submitting: Schema.Boolean }),
  message: ButtonLoadingMessage
}).make({
  init: () => ({ submitting: false }),
  update: {
    ClickedSubmit: ($) => $.evolve({ submitting: true }).run(Submit.make()),
    CompletedSubmit: ($) => $.evolve({ submitting: false })
  },
  view: (h, model) =>
    Button(h, {
      size: "sm",
      variant: "outline",
      // Focusable while it works, so focus stays on the button.
      props: { disabled: model.submitting, focusableWhenDisabled: true },
      onPress: ButtonLoadingMessage.ClickedSubmit()
    }).children(
      model.submitting ? [Icon(h, Loader2Icon, { class: "animate-spin" }), "Please wait"] : "Submit"
    )
})
