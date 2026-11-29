import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Badge } from "@/registry/new-york/ui/badge"
import { BadgeCheckIcon } from "@/registry/new-york/lib/icons"

const counter = "h-5 min-w-5 rounded-full px-1 font-mono tabular-nums"

export const BadgeDemo = Html.component({
  name: "BadgeDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-center gap-2").children(
      h.div.class("flex w-full flex-wrap gap-2").children(
        Badge(h).children("Badge"),
        Badge(h, { variant: "secondary" }).children("Secondary"),
        Badge(h, { variant: "destructive" }).children("Destructive"),
        Badge(h, { variant: "outline" }).children("Outline")
      ),
      h.div.class("flex w-full flex-wrap gap-2").children(
        Badge(h, { variant: "secondary", class: "bg-blue-500 text-white dark:bg-blue-600" }).children(
          Icon(h, BadgeCheckIcon),
          "Verified"
        ),
        Badge(h, { class: counter }).children("8"),
        Badge(h, { variant: "destructive", class: counter }).children("99"),
        Badge(h, { variant: "outline", class: counter }).children("20+")
      )
    )
})
