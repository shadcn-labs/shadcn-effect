import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Skeleton } from "@/registry/new-york/ui/skeleton"

export const SkeletonCard = Html.component({
  name: "SkeletonCard",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col space-y-3").children(
      Skeleton(h, { class: "h-[125px] w-[250px] rounded-xl" }),
      h.div.class("space-y-2").children(
        Skeleton(h, { class: "h-4 w-[250px]" }),
        Skeleton(h, { class: "h-4 w-[200px]" })
      )
    )
})
