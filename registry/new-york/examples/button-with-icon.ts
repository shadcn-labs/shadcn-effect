import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { GitBranchIcon } from "@/registry/new-york/lib/icons"

export const ButtonWithIcon = Html.component({
  name: "ButtonWithIcon",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => Button(h, { variant: "outline", size: "sm" }).children(Icon(h, GitBranchIcon), "New Branch")
})
