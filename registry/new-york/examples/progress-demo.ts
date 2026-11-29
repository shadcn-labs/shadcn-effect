import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { Progress } from "@/registry/new-york/ui/progress"

const ProgressDemoMessage = UiSchema.TaggedEnum({ CompletedWait: {} })

const Wait = Command.make("Wait", {}, () => Effect.sleep("500 millis").pipe(Effect.as(ProgressDemoMessage.CompletedWait())))

export const ProgressDemo = Html.component({
  name: "ProgressDemo",
  model: Schema.Struct({ progress: Schema.Number }),
  message: ProgressDemoMessage
}).make({
  // Commands don't run on the server, so the page shows 13, and the bar
  // fills to 66 half a second after it hydrates.
  init: ($) => $.set({ progress: 13 }).run(Wait.make()),
  update: {
    CompletedWait: ($) => $.evolve({ progress: 66 })
  },
  view: (h, model) =>
    Progress(h, { props: { value: model.progress }, class: "w-[60%]", attrs: { "aria-label": "Loading" } })
})
