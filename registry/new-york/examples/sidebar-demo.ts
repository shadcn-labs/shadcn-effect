import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CalendarIcon, HomeIcon, InboxIcon, SearchIcon, SettingsIcon } from "@/registry/new-york/lib/icons"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  SidebarWrapper
} from "@/registry/new-york/ui/sidebar"

const items = [
  { title: "Home", icon: HomeIcon },
  { title: "Inbox", icon: InboxIcon, badge: "24" },
  { title: "Calendar", icon: CalendarIcon },
  { title: "Search", icon: SearchIcon },
  { title: "Settings", icon: SettingsIcon }
]

/**
 * A sidebar that collapses to its icons. Press Cmd/Ctrl+B or the trigger.
 * The sidebar is fixed to the viewport, so this demo lays out in a frame.
 */
export const SidebarDemo = Html.component({
  name: "SidebarDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("relative h-[420px] w-full overflow-hidden rounded-lg border [transform:translateZ(0)]").children(
      SidebarProvider(h, {
        props: {},
        onEmit: { Changed: () => undefined },
        view: (sidebar) =>
          SidebarWrapper(h, sidebar, { class: "min-h-full" }).children(
            Sidebar(h, sidebar, { collapsible: "icon", class: "absolute h-full" }).children(
              SidebarContent(h).children(
                SidebarGroup(h).children(
                  SidebarGroupLabel(h).children("Application"),
                  SidebarGroupContent(h).children(
                    SidebarMenu(h).children(
                      items.map((item, index) =>
                        SidebarMenuItem(h).key(item.title).children(
                          SidebarMenuButton(h, { element: h.a.attr("href", "#"), isActive: index === 0, tooltip: item.title }).children(
                            Icon(h, item.icon),
                            h.span(item.title)
                          ),
                          item.badge === undefined ? null : SidebarMenuBadge(h).children(item.badge)
                        )
                      )
                    )
                  )
                )
              ),
              SidebarRail(h, sidebar)
            ),
            SidebarInset(h).children(
              h.header.class("flex h-12 items-center gap-2 border-b px-3").children(
                SidebarTrigger(h, sidebar),
                h.span.class("text-sm font-medium").children("Dashboard")
              ),
              h.div.class("grid flex-1 auto-rows-min gap-3 p-3 md:grid-cols-3").children(
                [0, 1, 2].map((index) => h.div.key(String(index)).class("bg-muted/50 aspect-video rounded-lg"))
              )
            )
          )
      })
    )
})
