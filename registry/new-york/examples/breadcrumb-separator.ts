import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator as Separator
} from "@/registry/new-york/ui/breadcrumb"
import { SlashIcon } from "@/registry/new-york/lib/icons"

export const BreadcrumbSeparator = Html.component({
  name: "BreadcrumbSeparator",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Breadcrumb(h).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")),
        Separator(h, { icon: SlashIcon }),
        BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/docs/components").children("Components")),
        Separator(h, { icon: SlashIcon }),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
      )
    )
})
