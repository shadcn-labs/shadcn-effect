import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Badge } from "@/registry/new-york/ui/badge"
import { Spinner } from "@/registry/new-york/ui/spinner"

export const SpinnerBadge = Html.component({
  name: "SpinnerBadge",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex items-center gap-4 [--radius:1.2rem]").children(
      Badge(h).children(Spinner(h), "Syncing"),
      Badge(h, { variant: "secondary" }).children(Spinner(h), "Updating"),
      Badge(h, { variant: "outline" }).children(Spinner(h), "Processing")
    )
})
