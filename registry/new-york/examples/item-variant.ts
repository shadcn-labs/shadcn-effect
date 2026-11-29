import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle, type ItemVariants } from "@/registry/new-york/ui/item"

const variants: ReadonlyArray<{ variant: ItemVariants["variant"]; title: string; description: string }> = [
  { variant: "default", title: "Default Variant", description: "Standard styling with subtle background and borders." },
  {
    variant: "outline",
    title: "Outline Variant",
    description: "Outlined style with clear borders and transparent background."
  },
  { variant: "muted", title: "Muted Variant", description: "Subdued appearance with muted colors for secondary content." }
]

export const ItemVariant = Html.component({
  name: "ItemVariant",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col gap-6").children(
      variants.map(({ description, title, variant }) =>
        Item(h, { variant }).key(title).children(
          ItemContent(h).children(ItemTitle(h).children(title), ItemDescription(h).children(description)),
          ItemActions(h).children(Button(h, { variant: "outline", size: "sm" }).children("Open"))
        )
      )
    )
})
