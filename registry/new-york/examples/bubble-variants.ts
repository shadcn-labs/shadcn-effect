import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"

const variants = ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const

/** Every variant. */
export const BubbleVariants = Html.component({
  name: "BubbleVariants",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col gap-3").children(
      variants.map((variant) => Bubble(h, { variant }).key(variant).children(BubbleContent(h).children(`A ${variant} bubble`)))
    )
})
