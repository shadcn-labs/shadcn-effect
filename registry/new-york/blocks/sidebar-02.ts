import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronRightIcon } from "@/registry/new-york/lib/icons"
import { Collapsible, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "@/registry/new-york/ui/collapsible"
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { docsNav, PageBody, PageHeader, SearchForm, VersionSwitcher } from "./shared/sidebar"

const silent = () => undefined

const Sidebar02Message = UiSchema.TaggedEnum({ ToggledSection: { title: Schema.String, open: Schema.Boolean } })

/** A sidebar with collapsible sections. */
export const Sidebar02 = Html.component({
  name: "Sidebar02",
  model: Schema.Struct({ closed: Schema.Array(Schema.String) }),
  message: Sidebar02Message
}).make({
  init: () => ({ closed: [] }),
  update: {
    ToggledSection: ($, { title, open }) =>
      $.evolve({ closed: open ? $.model.closed.filter((candidate) => candidate !== title) : [...$.model.closed, title] })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar).children(
          Sidebar(h, sidebar).children(
            SidebarHeader(h).children(VersionSwitcher(h, {}), SearchForm(h)),
            SidebarContent(h, { class: "gap-0" }).children(
              docsNav.map((section) =>
                Collapsible(h, {
                  key: section.title,
                  props: { open: !model.closed.includes(section.title) },
                  onEmit: { Toggled: ({ open }) => Sidebar02Message.ToggledSection({ title: section.title, open }), Settled: silent },
                  view: (collapsible) =>
                    CollapsibleRoot(h, collapsible, { class: "group/collapsible" }).children(
                      SidebarGroup(h).children(
                        SidebarGroupLabel(h, {
                          element: CollapsibleTrigger(h, collapsible),
                          class: "group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground w-full text-sm"
                        }).children(
                          section.title,
                          Icon(h, ChevronRightIcon, { class: "ml-auto transition-transform group-data-[open]/collapsible:rotate-90" })
                        ),
                        CollapsibleContent(h, collapsible)?.children(
                          SidebarGroupContent(h).children(
                            SidebarMenu(h).children(
                              (section.items ?? []).map((item) =>
                                SidebarMenuItem(h).key(item.title).children(
                                  SidebarMenuButton(h, { element: h.a.attr("href", item.url), isActive: item.isActive }).children(item.title)
                                )
                              )
                            )
                          )
                        )
                      )
                    )
                })
              )
            ),
            SidebarRail(h, sidebar)
          ),
          SidebarInset(h).children(PageHeader(h, sidebar, { parent: "Build Your Application", page: "Data Fetching" }), PageBody(h))
        )
    })
})
