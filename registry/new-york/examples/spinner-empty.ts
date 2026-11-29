import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/registry/new-york/ui/empty"
import { Spinner } from "@/registry/new-york/ui/spinner"

export const SpinnerEmpty = Html.component({
  name: "SpinnerEmpty",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Empty(h, { class: "w-full" }).children(
      EmptyHeader(h).children(
        EmptyMedia(h, { variant: "icon" }).children(Spinner(h)),
        EmptyTitle(h).children("Processing your request"),
        EmptyDescription(h).children("Please wait while we process your request. Do not refresh the page.")
      ),
      EmptyContent(h).children(Button(h, { variant: "outline", size: "sm" }).children("Cancel"))
    )
})
