import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CommandIcon, GalleryVerticalEndIcon } from "@/registry/new-york/lib/icons"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/registry/new-york/ui/breadcrumb"
import { Separator } from "@/registry/new-york/ui/separator"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { NavMain, NavProjects, NavSecondary, NavUser, PageBody, secondaryNav } from "./shared/sidebar"

const silent = () => undefined

const logoBox = <Msg>(h: Html.H<Msg>, icon: typeof GalleryVerticalEndIcon) =>
  h.div
    .class("bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg")
    .children(Icon(h, icon, { class: "size-4" }))

const acmeLogo = <Msg>(h: Html.H<Msg>) =>
  SidebarMenu(h).children(
    SidebarMenuItem(h).children(
      SidebarMenuButton(h, { element: h.a.attr("href", "#"), size: "lg" }).children(
        logoBox(h, CommandIcon),
        h.div.class("grid flex-1 text-left text-sm leading-tight").children(
          h.span.class("truncate font-medium").children("Acme Inc"),
          h.span.class("truncate text-xs").children("Enterprise")
        )
      )
    )
  )

/** An inset sidebar with secondary navigation. */
export const Sidebar08 = Html.component({
  name: "Sidebar08",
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
          Sidebar(h, sidebar, { variant: "inset" }).children(
            SidebarHeader(h).children(acmeLogo(h)),
            SidebarContent(h).children(NavMain(h, { props: {} }), NavProjects(h, {}), NavSecondary(h, { items: secondaryNav, class: "mt-auto" })),
            SidebarFooter(h).children(NavUser(h, {}))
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
