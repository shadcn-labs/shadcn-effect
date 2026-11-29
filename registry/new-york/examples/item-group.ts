import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Avatar } from "@/registry/new-york/ui/avatar"
import { Button } from "@/registry/new-york/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup as ItemList,
  ItemMedia,
  ItemSeparator,
  ItemTitle
} from "@/registry/new-york/ui/item"
import { PlusIcon } from "@/registry/new-york/lib/icons"

const people = [
  { username: "shadcn", email: "shadcn@vercel.com" },
  { username: "maxleiter", email: "maxleiter@vercel.com" },
  { username: "evilrabbit", email: "evilrabbit@vercel.com" }
]

export const ItemGroup = Html.component({
  name: "ItemGroup",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-md flex-col gap-6").children(
      ItemList(h).children(
        people.flatMap((person, index) => [
          Item(h).key(person.username).children(
            ItemMedia(h).children(
              Avatar(h, {
                key: person.username,
                props: { src: `https://github.com/${person.username}.png` },
                alt: `@${person.username}`,
                fallback: person.username.charAt(0),
                imageClass: "grayscale"
              })
            ),
            ItemContent(h, { class: "gap-1" }).children(
              ItemTitle(h).children(person.username),
              ItemDescription(h).children(person.email)
            ),
            ItemActions(h).children(
              Button(h, { variant: "ghost", size: "icon", class: "rounded-full" })
                .attr("aria-label", `Add ${person.username}`)
                .children(Icon(h, PlusIcon))
            )
          ),
          index !== people.length - 1 ? ItemSeparator(h).key(`${person.username}-separator`) : undefined
        ])
      )
    )
})
