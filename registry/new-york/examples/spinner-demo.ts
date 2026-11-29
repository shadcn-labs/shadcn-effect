import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/registry/new-york/ui/item"
import { Spinner } from "@/registry/new-york/ui/spinner"

export const SpinnerDemo = Html.component({
  name: "SpinnerDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-xs flex-col gap-4 [--radius:1rem]").children(
      Item(h, { variant: "muted" }).children(
        ItemMedia(h).children(Spinner(h)),
        ItemContent(h).children(ItemTitle(h, { class: "line-clamp-1" }).children("Processing payment...")),
        ItemContent(h, { class: "flex-none justify-end" }).children(
          h.span.class("text-sm tabular-nums").children("$100.00")
        )
      )
    )
})
