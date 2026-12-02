import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { GalleryVerticalEndIcon, MinusIcon, PlusIcon } from "@/registry/new-york/lib/icons"
import { Collapsible, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "@/registry/new-york/ui/collapsible"
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { docsNav, PageBody, PageHeader, SearchForm } from "./shared/sidebar"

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

const Sidebar05Message = UiSchema.TaggedEnum({ ToggledSection: { title: Schema.String, open: Schema.Boolean } })

/** A sidebar with collapsible submenus. */
export const Sidebar05 = Html.component({
  name: "Sidebar05",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Sidebar05Message
}).make({
  init: () => ({ open: ["Build Your Application"] }),
  update: {
    ToggledSection: ($, { title, open }) =>
      $.evolve({ open: open ? [...$.model.open, title] : $.model.open.filter((candidate) => candidate !== title) })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar).children(
          Sidebar(h, sidebar).children(
            SidebarHeader(h).children(docsLogo(h), SearchForm(h)),
            SidebarContent(h).children(
              SidebarGroup(h).children(
                SidebarMenu(h).children(
                  docsNav.map((section) =>
                    SidebarMenuItem(h).key(section.title).children(
                      Collapsible(h, {
                        key: section.title,
                        props: { open: model.open.includes(section.title) },
                        onEmit: { Toggled: ({ open }) => Sidebar05Message.ToggledSection({ title: section.title, open }), Settled: silent },
                        view: (collapsible) =>
                          CollapsibleRoot(h, collapsible, { class: "group/collapsible" }).children(
                            SidebarMenuButton(h, { element: CollapsibleTrigger(h, collapsible) }).children(
                              section.title,
                              Icon(h, PlusIcon, { class: "ml-auto group-data-[open]/collapsible:hidden" }),
                              Icon(h, MinusIcon, { class: "ml-auto hidden group-data-[open]/collapsible:block" })
                            ),
                            section.items === undefined || section.items.length === 0
                              ? null
                              : CollapsibleContent(h, collapsible)?.children(
                                SidebarMenuSub(h).children(
                                  section.items.map((item) =>
                                    SidebarMenuSubItem(h).key(item.title).children(
                                      SidebarMenuSubButton(h, { isActive: item.isActive }).attr("href", item.url).children(item.title)
                                    )
                                  )
                                )
                              )
                          )
                      })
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
