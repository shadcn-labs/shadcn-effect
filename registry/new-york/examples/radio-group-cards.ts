import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { RadioGroupItem, RadioGroupPrimitive, RadioGroupRoot } from "@/registry/new-york/ui/radio-group"

const plans = [
  { value: "hobby", label: "Hobby", description: "One project, community support.", price: "$0" },
  { value: "pro", label: "Pro", description: "Unlimited projects and previews.", price: "$20" },
  { value: "team", label: "Team", description: "Roles, audit log and SSO.", price: "$60" }
]

const RadioGroupCardsMessage = UiSchema.TaggedEnum({ PickedPlan: { value: Schema.String } })

/** The whole card is the label, styled from the radio inside it. */
export const RadioGroupCards = Html.component({
  name: "RadioGroupCards",
  model: Schema.Struct({ plan: Schema.String }),
  message: RadioGroupCardsMessage
}).make({
  init: () => ({ plan: "pro" }),
  update: {
    PickedPlan: ($, { value }) => $.evolve({ plan: value })
  },
  view: (h, model) =>
    RadioGroupPrimitive(h, {
      props: { value: model.plan, items: plans.map(({ value }) => ({ value })), name: "plan" },
      onEmit: { Picked: ({ value }) => RadioGroupCardsMessage.PickedPlan({ value }) },
      view: (radioGroup) =>
        RadioGroupRoot(h, radioGroup, { class: "w-full max-w-sm" }).attr("aria-label", "Plan").children(
          plans.map((plan) =>
            h.label
              .key(plan.value)
              .class(
                "hover:bg-accent/50 has-[[data-checked]]:border-primary has-[[data-checked]]:bg-accent dark:has-[[data-checked]]:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors"
              )
              .children(
                RadioGroupItem(h, radioGroup, { value: plan.value, class: "mt-0.5" }),
                h.div.class("grid flex-1 gap-1").children(
                  h.span.class("text-sm leading-none font-medium").children(plan.label),
                  h.span.class("text-muted-foreground text-sm").children(plan.description)
                ),
                h.span.class("text-sm font-medium tabular-nums").children(plan.price)
              )
          )
        )
    })
})
