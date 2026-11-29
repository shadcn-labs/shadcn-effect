import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { ButtonGroup, ButtonGroupSeparator as Separator } from "@/registry/new-york/ui/button-group"

export const ButtonGroupSeparator = Html.component({
  name: "ButtonGroupSeparator",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ButtonGroup(h).children(
      Button(h, { variant: "secondary", size: "sm" }).children("Copy"),
      Separator(h),
      Button(h, { variant: "secondary", size: "sm" }).children("Paste")
    )
})
