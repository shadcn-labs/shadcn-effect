import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateTime, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, ChevronRightIcon, PlusIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Calendar } from "@/registry/new-york/ui/calendar"
import { Collapsible, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "@/registry/new-york/ui/collapsible"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarSeparator, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { NavUser, PageHeader } from "./shared/sidebar"

const silent = () => undefined

// A fixed "today", so the server and the browser draw the same month.
const today = DateTime.makeUnsafe("2024-10-08T00:00:00Z")

const calendars = [
  { name: "My Calendars", items: ["Personal", "Work", "Family"] },
  { name: "Favorites", items: ["Holidays", "Birthdays"] },
  { name: "Other", items: ["Travel", "Reminders", "Deadlines"] }
]

const Sidebar12Message = UiSchema.TaggedEnum({ PickedDate: { date: Schema.DateTimeUtc }, RequestedMonth: { month: Schema.DateTimeUtc }, ToggledCalendars: { name: Schema.String, open: Schema.Boolean } })

/** A sidebar with a calendar. */
export const Sidebar12 = Html.component({
  name: "Sidebar12",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc, closed: Schema.Array(Schema.String) }),
  message: Sidebar12Message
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
          Sidebar(h, sidebar, {}).children(
            SidebarHeader(h, { class: "border-sidebar-border h-16 border-b" }).children(NavUser(h, {})),
            SidebarContent(h).children(
              SidebarGroup(h, { class: "px-0" }).children(
                SidebarGroupContent(h).children(
                  Calendar(h, {
                    props: { value: model.date, month: model.month, today, locale: "en-US" },
                    onEmit: {
                      Picked: ({ date }) => Sidebar12Message.PickedDate({ date }),
                      RequestedMonth: ({ month }) => Sidebar12Message.RequestedMonth({ month })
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
                      onEmit: { Toggled: ({ open }) => Sidebar12Message.ToggledCalendars({ name: group.name, open }), Settled: silent },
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
          ),
          SidebarInset(h).children(
            PageHeader(h, sidebar, { page: "October 2024", class: "bg-background sticky top-0" }),
            h.div.class("flex flex-1 flex-col gap-4 p-4").children(
              h.div.class("grid auto-rows-min gap-4 md:grid-cols-5").children(
                Array.from({ length: 20 }, (_, index) => h.div.key(String(index)).class("bg-muted/50 aspect-square rounded-xl"))
              )
            )
          )
        )
    })
})
