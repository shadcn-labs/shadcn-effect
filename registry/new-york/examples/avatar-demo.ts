import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Avatar } from "@/registry/new-york/ui/avatar"

export const AvatarDemo = Html.component({
  name: "AvatarDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-row flex-wrap items-center gap-12").children(
      Avatar(h, { key: "shadcn", props: { src: "https://github.com/shadcn.png" }, alt: "@shadcn", fallback: "CN" }),
      Avatar(h, {
        key: "evilrabbit",
        props: { src: "https://github.com/evilrabbit.png" },
        alt: "@evilrabbit",
        fallback: "ER",
        class: "rounded-lg"
      }),
      h.div
        .class(
          "flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background *:data-[slot=avatar]:grayscale"
        )
        .children(
          Avatar(h, {
            key: "group-shadcn",
            props: { src: "https://github.com/shadcn.png" },
            alt: "@shadcn",
            fallback: "CN"
          }),
          Avatar(h, {
            key: "group-maxleiter",
            props: { src: "https://github.com/maxleiter.png" },
            alt: "@maxleiter",
            fallback: "LR"
          }),
          Avatar(h, {
            key: "group-evilrabbit",
            props: { src: "https://github.com/evilrabbit.png" },
            alt: "@evilrabbit",
            fallback: "ER"
          })
        )
    )
})
