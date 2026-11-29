import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Skeleton } from "@/registry/new-york/ui/skeleton"

export const SkeletonDemo = Html.component({
  name: "SkeletonDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex items-center space-x-4").children(
      Skeleton(h, { class: "h-12 w-12 rounded-full" }),
      h.div.class("space-y-2").children(
        Skeleton(h, { class: "h-4 w-[250px]" }),
        Skeleton(h, { class: "h-4 w-[200px]" })
      )
    )
})
