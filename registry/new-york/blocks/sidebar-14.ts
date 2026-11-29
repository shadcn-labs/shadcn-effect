import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/registry/new-york/ui/breadcrumb"
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarProvider, SidebarTrigger, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { docsNav, NavTree, PageBody } from "./shared/sidebar"

const silent = () => undefined

/** A sidebar on the right. */
export const Sidebar14 = Html.component({
  name: "Sidebar14",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar).children(
          SidebarInset(h).children(
            h.header.class("flex h-16 shrink-0 items-center gap-2 border-b px-4").children(
              Breadcrumb(h).children(
                BreadcrumbList(h).children(
                  BreadcrumbItem(h, { class: "hidden md:block" }).children(BreadcrumbLink(h).attr("href", "#").children("Build Your Application")),
                  BreadcrumbSeparator(h, { class: "hidden md:block" }),
                  BreadcrumbItem(h).children(BreadcrumbPage(h).children("Data Fetching"))
                )
              ),
              SidebarTrigger(h, sidebar, { class: "-mr-1 ml-auto rotate-180" })
            ),
            PageBody(h)
          ),
          Sidebar(h, sidebar, { side: "right" }).children(
            SidebarContent(h).children(
              SidebarGroup(h).children(
                SidebarGroupLabel(h).children("Table of Contents"),
                SidebarGroupContent(h).children(NavTree(h, { items: docsNav }))
              )
            )
          )
        )
    })
})
