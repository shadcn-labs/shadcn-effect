import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/registry/new-york/ui/breadcrumb"
import { Separator } from "@/registry/new-york/ui/separator"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarProvider, SidebarRail, SidebarTrigger, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { NavMain, NavProjects, NavUser, PageBody, TeamSwitcher } from "./shared/sidebar"

const silent = () => undefined

/** A sidebar that collapses to icons. */
export const Sidebar07 = Html.component({
  name: "Sidebar07",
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
          Sidebar(h, sidebar, { collapsible: "icon" }).children(
            SidebarHeader(h).children(TeamSwitcher(h, {})),
            SidebarContent(h).children(NavMain(h, { props: {} }), NavProjects(h, {})),
            SidebarFooter(h).children(NavUser(h, {})),
            SidebarRail(h, sidebar)
          ),
          SidebarInset(h).children(
            h.header
              .class("flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12")
              .children(
                h.div.class("flex items-center gap-2 px-4").children(
                  SidebarTrigger(h, sidebar, { class: "-ml-1" }),
                  Separator(h, { orientation: "vertical", class: "mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto" }),
                  Breadcrumb(h).children(
                    BreadcrumbList(h).children(
                      BreadcrumbItem(h, { class: "hidden md:block" }).children(BreadcrumbLink(h).attr("href", "#").children("Build Your Application")),
                      BreadcrumbSeparator(h, { class: "hidden md:block" }),
                      BreadcrumbItem(h).children(BreadcrumbPage(h).children("Data Fetching"))
                    )
                  )
                )
              ),
            PageBody(h, { class: "pt-0" })
          )
        )
    })
})
