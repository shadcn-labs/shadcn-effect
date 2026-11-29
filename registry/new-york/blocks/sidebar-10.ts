import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { BlocksIcon, CalendarIcon, HomeIcon, InboxIcon, MessageCircleQuestionIcon, MoreHorizontalIcon, SearchIcon, Settings2Icon, SparklesIcon, StarIcon, Trash2Icon } from "@/registry/new-york/lib/icons"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/registry/new-york/ui/breadcrumb"
import { Button } from "@/registry/new-york/ui/button"
import { Separator } from "@/registry/new-york/ui/separator"
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { NavSecondary, TeamSwitcher } from "./shared/sidebar"

const silent = () => undefined

const notionNav = [
  { title: "Search", icon: SearchIcon },
  { title: "Ask AI", icon: SparklesIcon },
  { title: "Home", icon: HomeIcon, isActive: true },
  { title: "Inbox", icon: InboxIcon, badge: "10" }
]

const favorites = [
  { name: "Project Management & Task Tracking", emoji: "📊" },
  { name: "Family Recipe Collection & Meal Planning", emoji: "🍳" },
  { name: "Fitness Tracker & Workout Routines", emoji: "💪" },
  { name: "Book Notes & Reading List", emoji: "📚" },
  { name: "Sustainable Gardening Tips & Plant Care", emoji: "🌱" },
  { name: "Language Learning Progress & Resources", emoji: "🗣️" }
]

const workspaces = [
  { name: "Personal Life Management", emoji: "🏠" },
  { name: "Professional Development", emoji: "💼" },
  { name: "Creative Projects", emoji: "🎨" },
  { name: "Home Management", emoji: "🏡" },
  { name: "Travel & Adventure", emoji: "🧳" }
]

const notionSecondary = [
  { title: "Calendar", url: "#", icon: CalendarIcon },
  { title: "Settings", url: "#", icon: Settings2Icon },
  { title: "Templates", url: "#", icon: BlocksIcon },
  { title: "Trash", url: "#", icon: Trash2Icon },
  { title: "Help", url: "#", icon: MessageCircleQuestionIcon }
]

const emojiList = <Msg>(h: Html.H<Msg>, label: string, items: ReadonlyArray<{ readonly name: string; readonly emoji: string }>) =>
  SidebarGroup(h, { class: "group-data-[collapsible=icon]:hidden" }).children(
    SidebarGroupLabel(h).children(label),
    SidebarMenu(h).children(
      items.map((item) =>
        SidebarMenuItem(h).key(item.name).children(
          SidebarMenuButton(h, { element: h.a.attr("href", "#").attr("title", item.name) }).children(h.span(item.emoji), h.span(item.name))
        )
      )
    )
  )

const notionSidebar = <Msg>(h: Html.H<Msg>, sidebar: Parameters<typeof Sidebar>[1]) =>
  Sidebar(h, sidebar, { class: "border-r-0" }).children(
    SidebarHeader(h).children(
      TeamSwitcher(h, {}),
      SidebarMenu(h).children(
        notionNav.map((item) =>
          SidebarMenuItem(h).key(item.title).children(
            SidebarMenuButton(h, { element: h.a.attr("href", "#"), isActive: item.isActive }).children(Icon(h, item.icon), h.span(item.title)),
            item.badge === undefined ? null : SidebarMenuBadge(h).children(item.badge)
          )
        )
      )
    ),
    SidebarContent(h).children(
      emojiList(h, "Favorites", favorites),
      emojiList(h, "Workspaces", workspaces),
      NavSecondary(h, { items: notionSecondary, class: "mt-auto" })
    ),
    SidebarRail(h, sidebar)
  )

/** A sidebar in a popover. */
export const Sidebar10 = Html.component({
  name: "Sidebar10",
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
          notionSidebar(h, sidebar),
          SidebarInset(h).children(
            h.header.class("flex h-14 shrink-0 items-center gap-2").children(
              h.div.class("flex flex-1 items-center gap-2 px-3").children(
                SidebarTrigger(h, sidebar),
                Separator(h, { orientation: "vertical", class: "mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto" }),
                Breadcrumb(h).children(
                  BreadcrumbList(h).children(
                    BreadcrumbItem(h).children(BreadcrumbPage(h, { class: "line-clamp-1" }).children("Project Management & Task Tracking"))
                  )
                )
              ),
              h.div.class("ml-auto flex items-center gap-2 px-3 text-sm").children(
                h.div.class("text-muted-foreground hidden font-medium md:inline-block").children("Edit Oct 08"),
                Button(h, { variant: "ghost", size: "icon", class: "size-7" }).attr("aria-label", "Star").children(Icon(h, StarIcon)),
                Button(h, { variant: "ghost", size: "icon", class: "data-[state=open]:bg-accent size-7" }).attr("aria-label", "More").children(Icon(h, MoreHorizontalIcon))
              )
            ),
            h.div.class("flex flex-1 flex-col gap-4 px-4 py-10").children(
              h.div.class("bg-muted/50 mx-auto h-24 w-full max-w-3xl rounded-xl"),
              h.div.class("bg-muted/50 mx-auto h-full w-full max-w-3xl rounded-xl")
            )
          )
        )
    })
})
