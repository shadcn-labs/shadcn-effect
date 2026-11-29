import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Avatar } from "@/registry/new-york/ui/avatar"

export const AvatarFallback = Html.component({
  name: "AvatarFallback",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-row flex-wrap items-center gap-12").children(
      // The image fails to load, so the initials stay.
      Avatar(h, {
        key: "broken",
        props: { src: "https://github.com/a-user-that-does-not-exist-404.png" },
        alt: "@unknown",
        fallback: "UN"
      }),
      // No source at all: the fallback shows at once.
      Avatar(h, { key: "none", fallback: "JD" }),
      // `fallbackDelay` keeps a fast image from flashing the initials.
      Avatar(h, {
        key: "delayed",
        props: { src: "https://github.com/shadcn.png", fallbackDelay: 600 },
        alt: "@shadcn",
        fallback: "CN"
      })
    )
})
