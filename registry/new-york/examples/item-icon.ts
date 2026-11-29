import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/new-york/ui/item"
import { ShieldAlertIcon } from "@/registry/new-york/lib/icons"

export const ItemIcon = Html.component({
  name: "ItemIcon",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-lg flex-col gap-6").children(
      Item(h, { variant: "outline" }).children(
        ItemMedia(h, { variant: "icon" }).children(Icon(h, ShieldAlertIcon)),
        ItemContent(h).children(
          ItemTitle(h).children("Security Alert"),
          ItemDescription(h).children("New login detected from unknown device.")
        ),
        ItemActions(h).children(Button(h, { variant: "outline", size: "sm" }).children("Review"))
      )
    )
})
