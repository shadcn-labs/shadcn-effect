import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Avatar } from "@/registry/new-york/ui/avatar"
import { Button } from "@/registry/new-york/ui/button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/new-york/ui/item"
import { PlusIcon } from "@/registry/new-york/lib/icons"

export const ItemAvatar = Html.component({
  name: "ItemAvatar",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-lg flex-col gap-6").children(
      Item(h, { variant: "outline" }).children(
        ItemMedia(h).children(
          Avatar(h, {
            key: "evilrabbit",
            props: { src: "https://github.com/evilrabbit.png" },
            alt: "@evilrabbit",
            fallback: "ER",
            class: "size-10"
          })
        ),
        ItemContent(h).children(
          ItemTitle(h).children("Evil Rabbit"),
          ItemDescription(h).children("Last seen 5 months ago")
        ),
        ItemActions(h).children(
          Button(h, { variant: "outline", size: "icon-sm", class: "rounded-full" })
            .attr("aria-label", "Invite")
            .children(Icon(h, PlusIcon))
        )
      ),
      Item(h, { variant: "outline" }).children(
        ItemMedia(h).children(
          h.div
            .class(
              "flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:grayscale"
            )
            .children(
              Avatar(h, {
                key: "team-shadcn",
                props: { src: "https://github.com/shadcn.png" },
                alt: "@shadcn",
                fallback: "CN",
                class: "hidden sm:flex"
              }),
              Avatar(h, {
                key: "team-maxleiter",
                props: { src: "https://github.com/maxleiter.png" },
                alt: "@maxleiter",
                fallback: "LR",
                class: "hidden sm:flex"
              }),
              Avatar(h, {
                key: "team-evilrabbit",
                props: { src: "https://github.com/evilrabbit.png" },
                alt: "@evilrabbit",
                fallback: "ER"
              })
            )
        ),
        ItemContent(h).children(
          ItemTitle(h).children("No Team Members"),
          ItemDescription(h).children("Invite your team to collaborate on this project.")
        ),
        ItemActions(h).children(Button(h, { variant: "outline", size: "sm" }).children("Invite"))
      )
    )
})
