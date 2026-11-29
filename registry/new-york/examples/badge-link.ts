import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { badgeVariants } from "@/registry/new-york/ui/badge"
import { ArrowUpRightIcon } from "@/registry/new-york/lib/icons"

export const BadgeLink = Html.component({
  name: "BadgeLink",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-wrap gap-2").children(
      h.a.class(badgeVariants()).attrs({ href: "#", "data-slot": "badge" }).children("Link", Icon(h, ArrowUpRightIcon)),
      h.a
        .class(badgeVariants({ variant: "outline" }))
        .attrs({ href: "#", "data-slot": "badge" })
        .children("Outline Link", Icon(h, ArrowUpRightIcon))
    )
})
