import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarRail, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { docsNav, NavSections, PageBody, PageHeader, SearchForm, VersionSwitcher } from "./shared/sidebar"

const silent = () => undefined

/** A simple sidebar with navigation grouped by section. */
export const Sidebar01 = Html.component({
  name: "Sidebar01",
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
          Sidebar(h, sidebar).children(
            SidebarHeader(h).children(VersionSwitcher(h, {}), SearchForm(h)),
            SidebarContent(h).children(NavSections(h, { items: docsNav })),
            SidebarRail(h, sidebar)
          ),
          SidebarInset(h).children(PageHeader(h, sidebar, { parent: "Build Your Application", page: "Data Fetching" }), PageBody(h))
        )
    })
})
