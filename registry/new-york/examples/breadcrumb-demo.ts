import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/registry/new-york/ui/breadcrumb"

export const BreadcrumbDemo = Html.component({
  name: "BreadcrumbDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Breadcrumb(h).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/").children("Home")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbEllipsis(h, { class: "size-4" })),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "/docs/components").children("Components")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children("Breadcrumb"))
      )
    )
})
