import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { GalleryVerticalEndIcon } from "@/registry/new-york/lib/icons"
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { docsNav, NavTree, PageBody, PageHeader } from "./shared/sidebar"

const silent = () => undefined

const logoBox = <Msg>(h: Html.H<Msg>, icon: typeof GalleryVerticalEndIcon) =>
  h.div
    .class("bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg")
    .children(Icon(h, icon, { class: "size-4" }))

const docsLogo = <Msg>(h: Html.H<Msg>) =>
  SidebarMenu(h).children(
    SidebarMenuItem(h).children(
      SidebarMenuButton(h, { element: h.a.attr("href", "#"), size: "lg" }).children(
        logoBox(h, GalleryVerticalEndIcon),
        h.div.class("flex flex-col gap-0.5 leading-none").children(h.span.class("font-medium").children("Documentation"), h.span("v1.0.0"))
      )
    )
  )

/** A floating sidebar with submenus. */
export const Sidebar04 = Html.component({
  name: "Sidebar04",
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
        SidebarWrapper(h, sidebar).style({ "--sidebar-width": "19rem" }).children(
          Sidebar(h, sidebar, { variant: "floating" }).children(
            SidebarHeader(h).children(docsLogo(h)),
            SidebarContent(h).children(
              SidebarGroup(h).children(NavTree(h, { items: docsNav, menuClass: "gap-2", subClass: "ml-0 border-l-0 px-1.5" }))
            )
          ),
          SidebarInset(h).children(
            PageHeader(h, sidebar, { parent: "Build Your Application", page: "Data Fetching", class: "border-b-0" }),
            PageBody(h, { class: "pt-0" })
          )
        )
    })
})
