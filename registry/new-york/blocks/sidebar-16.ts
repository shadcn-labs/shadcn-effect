import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CommandIcon, GalleryVerticalEndIcon, MenuIcon } from "@/registry/new-york/lib/icons"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/registry/new-york/ui/breadcrumb"
import { Button } from "@/registry/new-york/ui/button"
import { Separator } from "@/registry/new-york/ui/separator"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { NavMain, NavProjects, NavSecondary, NavUser, PageBody, SearchForm, secondaryNav } from "./shared/sidebar"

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

/** A sidebar with a sticky site header. */
export const Sidebar16 = Html.component({
  name: "Sidebar16",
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
        h.div.class("[--header-height:calc(--spacing(14))]").children(
          SidebarWrapper(h, sidebar, { class: "flex flex-col" }).children(
            h.header.class("bg-background sticky top-0 z-50 flex w-full items-center border-b").children(
              h.div.class("flex h-(--header-height) w-full items-center gap-2 px-4").children(
                Button(h, { variant: "ghost", size: "icon", class: "h-8 w-8", element: sidebar.toggle(h.button) }).children(
                  Icon(h, MenuIcon),
                  h.span.class("sr-only").children("Toggle Sidebar")
                ),
                Separator(h, { orientation: "vertical", class: "mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto" }),
                Breadcrumb(h, { class: "hidden sm:block" }).children(
                  BreadcrumbList(h).children(
                    BreadcrumbItem(h).children(BreadcrumbLink(h).attr("href", "#").children("Build Your Application")),
                    BreadcrumbSeparator(h),
                    BreadcrumbItem(h).children(BreadcrumbPage(h).children("Data Fetching"))
                  )
                ),
                SearchForm(h, { class: "w-full sm:ml-auto sm:w-auto" })
              )
            ),
            h.div.class("flex flex-1").children(
              Sidebar(h, sidebar, { class: "top-(--header-height) h-[calc(100svh-var(--header-height))]!" }).children(
                SidebarHeader(h).children(acmeLogo(h)),
                SidebarContent(h).children(NavMain(h, { props: {} }), NavProjects(h, {}), NavSecondary(h, { items: secondaryNav, class: "mt-auto" })),
                SidebarFooter(h).children(NavUser(h, {}))
              ),
              SidebarInset(h).children(PageBody(h))
            )
          )
        )
    })
})
