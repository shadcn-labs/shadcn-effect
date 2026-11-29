import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Progress } from "@/registry/new-york/ui/progress"

const ProgressLabelMessage = UiSchema.TaggedEnum({ Ticked: {}, ClickedRestart: {} })

const Tick = Command.make("Tick", {}, () => Effect.sleep("150 millis").pipe(Effect.as(ProgressLabelMessage.Ticked())))

export const ProgressLabel = Html.component({
  name: "ProgressLabel",
  model: Schema.Struct({ uploaded: Schema.Number }),
  message: ProgressLabelMessage
}).make({
  init: ($) => $.set({ uploaded: 0 }).run(Tick.make()),
  update: {
    Ticked: ($) => {
      const uploaded = Math.min(100, $.model.uploaded + 3)
      return uploaded === 100 ? $.evolve({ uploaded }) : $.evolve({ uploaded }).run(Tick.make())
    },
    ClickedRestart: ($) => ($.model.uploaded < 100 ? $.model : $.evolve({ uploaded: 0 }).run(Tick.make()))
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col items-start gap-4").children(
      Progress(h, { props: { value: model.uploaded }, label: "Uploading report.pdf", class: "w-full" }),
      Button(h, {
        variant: "outline",
        size: "sm",
        props: { disabled: model.uploaded < 100 },
        onPress: ProgressLabelMessage.ClickedRestart()
      }).children("Restart")
    )
})
