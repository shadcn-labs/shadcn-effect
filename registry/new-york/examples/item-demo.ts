import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/new-york/ui/item"
import { BadgeCheckIcon, ChevronRightIcon } from "@/registry/new-york/lib/icons"

export const ItemDemo = Html.component({
  name: "ItemDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-md flex-col gap-6").children(
      Item(h, { variant: "outline" }).children(
        ItemContent(h).children(
          ItemTitle(h).children("Basic Item"),
          ItemDescription(h).children("A simple item with title and description.")
        ),
        ItemActions(h).children(Button(h, { variant: "outline", size: "sm" }).children("Action"))
      ),
      Item(h, { variant: "outline", size: "sm", element: h.a.attr("href", "#") }).children(
        ItemMedia(h).children(Icon(h, BadgeCheckIcon, { class: "size-5" })),
        ItemContent(h).children(ItemTitle(h).children("Your profile has been verified.")),
        ItemActions(h).children(Icon(h, ChevronRightIcon, { class: "size-4" }))
      )
    )
})
