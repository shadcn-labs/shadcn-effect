import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Avatar } from "@/registry/new-york/ui/avatar"
import { Button } from "@/registry/new-york/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/registry/new-york/ui/empty"

export const EmptyAvatar = Html.component({
  name: "EmptyAvatar",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Empty(h).children(
      EmptyHeader(h).children(
        EmptyMedia(h).children(
          Avatar(h, {
            props: { src: "https://github.com/shadcn.png" },
            alt: "@shadcn",
            fallback: "LR",
            class: "size-12",
            imageClass: "grayscale"
          })
        ),
        EmptyTitle(h).children("User Offline"),
        EmptyDescription(h).children(
          "This user is currently offline. You can leave a message to notify them or try again later."
        )
      ),
      EmptyContent(h).children(Button(h, { size: "sm" }).children("Leave Message"))
    )
})
