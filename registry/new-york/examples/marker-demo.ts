import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { UserPlusIcon } from "@/registry/new-york/lib/icons"
import { Marker, MarkerContent, MarkerIcon } from "@/registry/new-york/ui/marker"

/** The three variants, as a conversation shows them. */
export const MarkerDemo = Html.component({
  name: "MarkerDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-sm flex-col gap-6").children(
      Marker(h, { variant: "separator" }).children(MarkerContent(h).children("Today")),
      Marker(h).children(MarkerIcon(h).children(Icon(h, UserPlusIcon)), MarkerContent(h).children("Alex joined the conversation")),
      Marker(h, { variant: "border" }).children(MarkerContent(h).children("Conversation archived"))
    )
})
