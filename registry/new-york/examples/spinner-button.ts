import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Spinner } from "@/registry/new-york/ui/spinner"

export const SpinnerButton = Html.component({
  name: "SpinnerButton",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-center gap-4").children(
      Button(h, { size: "sm", props: { disabled: true } }).children(Spinner(h), "Loading..."),
      Button(h, { variant: "outline", size: "sm", props: { disabled: true } }).children(Spinner(h), "Please wait"),
      Button(h, { variant: "secondary", size: "sm", props: { disabled: true } }).children(Spinner(h), "Processing")
    )
})
