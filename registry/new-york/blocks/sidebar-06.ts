import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { GalleryVerticalEndIcon, MoreHorizontalIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/new-york/ui/dropdown-menu"
import { inputClass } from "@/registry/new-york/ui/input"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { docsNav, PageBody, PageHeader } from "./shared/sidebar"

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

const Sidebar06Message = UiSchema.TaggedEnum({ RequestedOpenSection: { title: Schema.String }, RequestedCloseSection: {} })

/** A sidebar with submenus as dropdowns. */
export const Sidebar06 = Html.component({
  name: "Sidebar06",
  model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
  message: Sidebar06Message
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpenSection: ($, { title }) => $.evolve({ open: title }),
    RequestedCloseSection: ($) => $.evolve({ open: null })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar).children(
          Sidebar(h, sidebar).children(
            SidebarHeader(h).children(docsLogo(h)),
            SidebarContent(h).children(
              SidebarGroup(h).children(
                SidebarMenu(h).children(
                  docsNav.map((section) =>
                    SidebarMenuItem(h).key(section.title).children(
                      DropdownMenu(h, {
                        key: section.title,
                        props: {
                          open: model.open === section.title,
                          items: (section.items ?? []).map((item) => ({ value: item.title, label: item.title })),
                          side: "right",
                          align: "start"
                        },
                        onEmit: {
                          RequestedOpen: () => Sidebar06Message.RequestedOpenSection({ title: section.title }),
                          RequestedClose: () => Sidebar06Message.RequestedCloseSection(),
                          Picked: () => Sidebar06Message.RequestedCloseSection(),
                          Highlighted: silent,
                          RequestedQuery: silent,
                          Settled: silent
                        },
                        view: (menu) =>
                          h.div.children(
                            SidebarMenuButton(h, { element: DropdownMenuTrigger(h, menu), class: "data-popup-open:bg-muted" }).children(
                              section.title,
                              Icon(h, MoreHorizontalIcon, { class: "ml-auto" })
                            ),
                            DropdownMenuContent(h, menu, { class: "min-w-56 rounded-lg" }).children(
                              (section.items ?? []).map((item) => DropdownMenuItem(h, menu, { value: item.title }).key(item.title).children(item.title))
                            )
                          )
                      })
                    )
                  )
                )
              )
            ),
            SidebarFooter(h).children(
              h.div.class("p-1").children(
                Card(h, { class: "gap-2 py-4 shadow-none" }).children(
                  CardHeader(h, { class: "px-4" }).children(
                    CardTitle(h, { class: "text-sm" }).children("Subscribe to our newsletter"),
                    CardDescription(h).children("Opt-in to receive updates and news about the sidebar.")
                  ),
                  CardContent(h, { class: "px-4" }).children(
                    h.form.children(
                      h.div.class("grid gap-2.5").children(
                        h.input.class(cn(inputClass, "bg-background h-8 w-full shadow-none")).attrs({ type: "email", placeholder: "Email", "aria-label": "Email" }),
                        Button(h, { class: "bg-sidebar-primary text-sidebar-primary-foreground w-full shadow-none" }).children("Subscribe")
                      )
                    )
                  )
                )
              )
            ),
            SidebarRail(h, sidebar)
          ),
          SidebarInset(h).children(PageHeader(h, sidebar, { parent: "Build Your Application", page: "Data Fetching" }), PageBody(h))
        )
    })
})
