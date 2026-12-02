import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateTime, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { BlocksIcon, CalendarIcon, CheckIcon, ChevronRightIcon, HomeIcon, InboxIcon, MessageCircleQuestionIcon, PlusIcon, SearchIcon, Settings2Icon, SparklesIcon, Trash2Icon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/registry/new-york/ui/breadcrumb"
import { Calendar } from "@/registry/new-york/ui/calendar"
import { Collapsible, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "@/registry/new-york/ui/collapsible"
import { Separator } from "@/registry/new-york/ui/separator"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { NavSecondary, NavUser, TeamSwitcher } from "./shared/sidebar"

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

// A fixed "today", so the server and the browser draw the same month.
const today = DateTime.makeUnsafe("2024-10-08T00:00:00Z")

const calendars = [
  { name: "My Calendars", items: ["Personal", "Work", "Family"] },
  { name: "Favorites", items: ["Holidays", "Birthdays"] },
  { name: "Other", items: ["Travel", "Reminders", "Deadlines"] }
]

const Sidebar15Message = UiSchema.TaggedEnum({ PickedDate: { date: Schema.DateTimeUtc }, RequestedMonth: { month: Schema.DateTimeUtc }, ToggledCalendars: { name: Schema.String, open: Schema.Boolean } })

/** A left and right sidebar. */
export const Sidebar15 = Html.component({
  name: "Sidebar15",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc, closed: Schema.Array(Schema.String) }),
  message: Sidebar15Message
}).make({
  init: () => ({ date: today, month: today, closed: ["Favorites", "Other"] }),
  update: {
    PickedDate: ($, { date }) => $.evolve({ date }),
    RequestedMonth: ($, { month }) => $.evolve({ month }),
    ToggledCalendars: ($, { name, open }) =>
      $.evolve({ closed: open ? $.model.closed.filter((candidate) => candidate !== name) : [...$.model.closed, name] })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar).children(
          notionSidebar(h, sidebar),
          SidebarInset(h).children(
            h.header.class("bg-background sticky top-0 flex h-14 shrink-0 items-center gap-2").children(
              h.div.class("flex flex-1 items-center gap-2 px-3").children(
                SidebarTrigger(h, sidebar),
                Separator(h, { orientation: "vertical", class: "mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto" }),
                Breadcrumb(h).children(
                  BreadcrumbList(h).children(
                    BreadcrumbItem(h).children(BreadcrumbPage(h, { class: "line-clamp-1" }).children("Project Management & Task Tracking"))
                  )
                )
              )
            ),
            h.div.class("flex flex-1 flex-col gap-4 p-4").children(
              h.div.class("bg-muted/50 mx-auto h-24 w-full max-w-3xl rounded-xl"),
              h.div.class("bg-muted/50 mx-auto h-[100vh] w-full max-w-3xl rounded-xl")
            )
          ),
          Sidebar(h, sidebar, { side: "right", collapsible: "none", class: "sticky top-0 hidden h-svh border-l lg:flex" }).children(
            SidebarHeader(h, { class: "border-sidebar-border h-16 border-b" }).children(NavUser(h, {})),
            SidebarContent(h).children(
              SidebarGroup(h, { class: "px-0" }).children(
                SidebarGroupContent(h).children(
                  Calendar(h, {
                    props: { value: model.date, month: model.month, today, locale: "en-US" },
                    onEmit: {
                      Picked: ({ date }) => Sidebar15Message.PickedDate({ date }),
                      RequestedMonth: ({ month }) => Sidebar15Message.RequestedMonth({ month })
                    },
                    class: "[&_[role=gridcell].bg-accent]:bg-sidebar-primary [&_[role=gridcell].bg-accent]:text-sidebar-primary-foreground [&_[role=gridcell]]:w-[33px]"
                  })
                )
              ),
              SidebarSeparator(h, { class: "mx-0" }),
              calendars.map((group, index) =>
                h.div.key(group.name).children(
                  SidebarGroup(h, { class: "py-0" }).children(
                    Collapsible(h, {
                      key: group.name,
                      props: { open: !model.closed.includes(group.name) },
                      onEmit: { Toggled: ({ open }) => Sidebar15Message.ToggledCalendars({ name: group.name, open }), Settled: silent },
                      view: (collapsible) =>
                        CollapsibleRoot(h, collapsible, { class: "group/collapsible" }).children(
                          SidebarGroupLabel(h, {
                            element: CollapsibleTrigger(h, collapsible),
                            class: "group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground w-full text-sm"
                          }).children(
                            group.name,
                            Icon(h, ChevronRightIcon, { class: "ml-auto transition-transform group-data-[open]/collapsible:rotate-90" })
                          ),
                          CollapsibleContent(h, collapsible)?.children(
                            SidebarGroupContent(h).children(
                              SidebarMenu(h).children(
                                group.items.map((item, at) =>
                                  SidebarMenuItem(h).key(item).children(
                                    SidebarMenuButton(h).children(
                                      h.div
                                        .class(
                                          cn(
                                            "group/calendar-item border-sidebar-border text-sidebar-primary-foreground flex aspect-square size-4 shrink-0 items-center justify-center rounded-xs border",
                                            at < 2 && "border-sidebar-primary bg-sidebar-primary"
                                          )
                                        )
                                        .children(at < 2 ? Icon(h, CheckIcon, { class: "size-3" }) : null),
                                      item
                                    )
                                  )
                                )
                              )
                            )
                          )
                        )
                    })
                  ),
                  index < calendars.length - 1 ? SidebarSeparator(h, { class: "mx-0" }) : null
                )
              )
            ),
            SidebarFooter(h).children(
              SidebarMenu(h).children(
                SidebarMenuItem(h).children(SidebarMenuButton(h).children(Icon(h, PlusIcon), h.span("New Calendar")))
              )
            )
          )
        )
    })
})
