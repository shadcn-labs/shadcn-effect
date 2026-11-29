import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleCheckIcon,
  CommandIcon,
  GripVerticalIcon,
  LoaderIcon,
  MoreVerticalIcon,
  PlusIcon,
  TrendingDownIcon,
  TrendingUpIcon
} from "@/registry/new-york/lib/icons"
import { Badge } from "@/registry/new-york/ui/badge"
import { cn } from "@/registry/new-york/lib/utils"
import { Button, buttonVariants } from "@/registry/new-york/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { AreaChart, type ChartConfig } from "@/registry/new-york/ui/chart"
import { Separator } from "@/registry/new-york/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarWrapper
} from "@/registry/new-york/ui/sidebar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/new-york/ui/table"
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/registry/new-york/ui/tabs"
import { ToggleGroup, ToggleGroupItem, ToggleGroupRoot } from "@/registry/new-york/ui/toggle-group"
import { NavMain, NavProjects, NavSecondary, NavUser, secondaryNav } from "./shared/sidebar"

const silent = () => undefined

const cards = [
  { title: "Total Revenue", value: "$1,250.00", change: "+12.5%", up: true, note: "Trending up this month", footer: "Visitors for the last 6 months" },
  { title: "New Customers", value: "1,234", change: "-20%", up: false, note: "Down 20% this period", footer: "Acquisition needs attention" },
  { title: "Active Accounts", value: "45,678", change: "+12.5%", up: true, note: "Strong user retention", footer: "Engagement exceed targets" },
  { title: "Growth Rate", value: "4.5%", change: "+4.5%", up: true, note: "Steady performance increase", footer: "Meets growth projections" }
]

// Three months of daily visitors, generated the same way on the server and in the browser.
const visitors = Array.from({ length: 91 }, (_, day) => {
  const date = new Date(Date.UTC(2024, 3, 1 + day))
  return {
    date: date.toISOString().slice(0, 10),
    desktop: Math.round(260 + 160 * Math.sin(day / 5) + ((day * 41) % 120)),
    mobile: Math.round(180 + 120 * Math.cos(day / 8) + ((day * 29) % 100))
  }
})

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--primary)" },
  mobile: { label: "Mobile", color: "var(--primary)" }
} satisfies ChartConfig

const ranges = [
  { value: "90d", label: "Last 3 months", days: 90 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "7d", label: "Last 7 days", days: 7 }
]

const sections = [
  { header: "Cover page", type: "Cover page", status: "In Process", target: "18", limit: "5", reviewer: "Eddie Lake" },
  { header: "Table of contents", type: "Table of contents", status: "Done", target: "29", limit: "24", reviewer: "Eddie Lake" },
  { header: "Executive summary", type: "Narrative", status: "Done", target: "10", limit: "13", reviewer: "Eddie Lake" },
  { header: "Technical approach", type: "Narrative", status: "Done", target: "27", limit: "23", reviewer: "Jamik Tashpulatov" },
  { header: "Design", type: "Narrative", status: "In Process", target: "2", limit: "16", reviewer: "Jamik Tashpulatov" },
  { header: "Capabilities", type: "Narrative", status: "In Process", target: "20", limit: "8", reviewer: "Jamik Tashpulatov" },
  { header: "Integration with existing systems", type: "Narrative", status: "In Process", target: "19", limit: "21", reviewer: "Jamik Tashpulatov" },
  { header: "Innovation and Advantages", type: "Narrative", status: "Done", target: "25", limit: "26", reviewer: "Assign reviewer" },
  { header: "Overview of EMR's Innovative Solutions", type: "Technical content", status: "Done", target: "7", limit: "23", reviewer: "Assign reviewer" },
  { header: "Advanced Algorithms and Machine Learning", type: "Narrative", status: "Done", target: "30", limit: "28", reviewer: "Assign reviewer" }
]

const views = [
  { value: "outline", label: "Outline" },
  { value: "past-performance", label: "Past Performance", badge: "3" },
  { value: "key-personnel", label: "Key Personnel", badge: "2" },
  { value: "focus-documents", label: "Focus Documents" }
]

const Dashboard01Message = UiSchema.TaggedEnum({
  PickedRange: { value: Schema.String },
  SelectedView: { value: Schema.String }
})

/** A dashboard with sidebar, charts and data table. */
export const Dashboard01 = Html.component({
  name: "Dashboard01",
  model: Schema.Struct({ range: Schema.String, view: Schema.String }),
  message: Dashboard01Message
}).make({
  init: () => ({ range: "90d", view: "outline" }),
  update: {
    PickedRange: ($, { value }) => (value === "" ? $.model : $.evolve({ range: value })),
    SelectedView: ($, { value }) => $.evolve({ view: value })
  },
  view: (h, model) => {
    const days = ranges.find((range) => range.value === model.range)?.days ?? 90
    return SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar)
          .style({ "--sidebar-width": "calc(var(--spacing) * 72)", "--header-height": "calc(var(--spacing) * 12)" })
          .children(
            Sidebar(h, sidebar, { variant: "inset", collapsible: "offcanvas" }).children(
              SidebarHeader(h).children(
                SidebarMenu(h).children(
                  SidebarMenuItem(h).children(
                    SidebarMenuButton(h, { element: h.a.attr("href", "#"), class: "data-[slot=sidebar-menu-button]:p-1.5!" }).children(
                      Icon(h, CommandIcon, { class: "size-5!" }),
                      h.span.class("text-base font-semibold").children("Acme Inc.")
                    )
                  )
                )
              ),
              SidebarContent(h).children(NavMain(h, { props: { label: "Home" } }), NavProjects(h, {}), NavSecondary(h, { items: secondaryNav, class: "mt-auto" })),
              SidebarFooter(h).children(NavUser(h, {}))
            ),
            SidebarInset(h).children(
              h.header
                .class("flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)")
                .children(
                  h.div.class("flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6").children(
                    SidebarTrigger(h, sidebar, { class: "-ml-1" }),
                    Separator(h, { orientation: "vertical", class: "mx-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto" }),
                    h.h1.class("text-base font-medium").children("Documents"),
                    h.div.class("ml-auto flex items-center gap-2").children(
                      h.a
                        .class(cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:flex"))
                        .attrs({ href: "https://github.com/Effect-TS", target: "_blank", rel: "noreferrer" })
                        .children("GitHub")
                    )
                  )
                ),
              h.div.class("@container/main flex flex-1 flex-col gap-2").children(
                h.div.class("flex flex-col gap-4 py-4 md:gap-6 md:py-6").children(
                  // Section cards
                  h.div
                    .class("*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4")
                    .children(
                      cards.map((card) =>
                        Card(h, { class: "@container/card" }).key(card.title).children(
                          CardHeader(h).children(
                            CardDescription(h).children(card.title),
                            CardTitle(h, { class: "text-2xl font-semibold tabular-nums @[250px]/card:text-3xl" }).children(card.value),
                            CardAction(h).children(
                              Badge(h, { variant: "outline" }).children(Icon(h, card.up ? TrendingUpIcon : TrendingDownIcon), card.change)
                            )
                          ),
                          CardFooter(h, { class: "flex-col items-start gap-1.5 text-sm" }).children(
                            h.div.class("line-clamp-1 flex gap-2 font-medium").children(
                              card.note,
                              Icon(h, card.up ? TrendingUpIcon : TrendingDownIcon, { class: "size-4" })
                            ),
                            h.div.class("text-muted-foreground").children(card.footer)
                          )
                        )
                      )
                    ),
                  // Visitors chart
                  h.div.class("px-4 lg:px-6").children(
                    Card(h, { class: "@container/card" }).children(
                      CardHeader(h).children(
                        CardTitle(h).children("Total Visitors"),
                        CardDescription(h).children(
                          h.span.class("hidden @[540px]/card:block").children("Total for the last 3 months"),
                          h.span.class("@[540px]/card:hidden").children("Last 3 months")
                        ),
                        CardAction(h).children(
                          ToggleGroup(h, {
                            props: { value: [model.range], items: ranges.map(({ value }) => ({ value })) },
                            onEmit: { Toggled: ({ value }) => Dashboard01Message.PickedRange({ value: value[0] ?? "" }) },
                            view: (group) =>
                              ToggleGroupRoot(h, group, { variant: "outline", class: "hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex" })
                                .attr("aria-label", "Time range")
                                .children(
                                  ranges.map((range) =>
                                    ToggleGroupItem(h, group, { value: range.value, variant: "outline" }).key(range.value).children(range.label)
                                  )
                                )
                          })
                        )
                      ),
                      CardContent(h, { class: "px-2 pt-4 sm:px-6 sm:pt-6" }).children(
                        AreaChart(h, {
                          config: chartConfig,
                          data: visitors.slice(-days),
                          xKey: "date",
                          series: ["mobile", "desktop"],
                          stacked: true,
                          gradient: true,
                          id: "dashboard-visitors",
                          class: "aspect-auto h-[250px] w-full",
                          xAxis: { format: (date) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) },
                          tooltip: {
                            indicator: "dot",
                            labelFormat: (date) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                          }
                        })
                      )
                    )
                  ),
                  // Documents table
                  Tabs(h, {
                    props: { value: model.view, tabs: views.map(({ value }) => ({ value })) },
                    onEmit: { Selected: ({ value }) => Dashboard01Message.SelectedView({ value }) },
                    view: (tabs) =>
                      TabsRoot(h, tabs, { class: "w-full flex-col justify-start gap-6" }).children(
                        h.div.class("flex items-center justify-between px-4 lg:px-6").children(
                          TabsList(h, tabs, { class: "**:data-[slot=badge]:bg-muted-foreground/30 hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:px-1 @4xl/main:flex" }).children(
                            views.map((view) =>
                              TabsTrigger(h, tabs, { value: view.value }).key(view.value).children(
                                view.label,
                                view.badge === undefined ? null : Badge(h, { variant: "secondary" }).children(view.badge)
                              )
                            )
                          ),
                          Button(h, { variant: "outline", size: "sm" }).children(Icon(h, PlusIcon), h.span.class("hidden lg:inline").children("Add Section"))
                        ),
                        views.map((view) =>
                          TabsContent(h, tabs, { value: view.value, class: "relative flex flex-col gap-4 overflow-auto px-4 lg:px-6" })
                            ?.key(view.value)
                            .children(
                              view.value === "outline"
                                ? h.div.class("overflow-hidden rounded-lg border").children(
                                  Table(h).children(
                                    TableHeader(h, { class: "bg-muted sticky top-0 z-10" }).children(
                                      TableRow(h).children(
                                        TableHead(h, { class: "w-8" }),
                                        ["Header", "Section Type", "Status", "Target", "Limit", "Reviewer"].map((title) =>
                                          TableHead(h, { class: title === "Target" || title === "Limit" ? "text-right" : "" }).key(title).children(title)
                                        ),
                                        TableHead(h, { class: "w-8" })
                                      )
                                    ),
                                    TableBody(h).children(
                                      sections.map((row) =>
                                        TableRow(h).key(row.header).children(
                                          TableCell(h).children(Icon(h, GripVerticalIcon, { class: "text-muted-foreground size-3" })),
                                          TableCell(h, { class: "font-medium" }).children(row.header),
                                          TableCell(h).children(Badge(h, { variant: "outline", class: "text-muted-foreground px-1.5" }).children(row.type)),
                                          TableCell(h).children(
                                            Badge(h, { variant: "outline", class: "text-muted-foreground px-1.5" }).children(
                                              row.status === "Done"
                                                ? Icon(h, CircleCheckIcon, { class: "fill-green-500 dark:fill-green-400" })
                                                : Icon(h, LoaderIcon),
                                              row.status
                                            )
                                          ),
                                          TableCell(h, { class: "text-right tabular-nums" }).children(row.target),
                                          TableCell(h, { class: "text-right tabular-nums" }).children(row.limit),
                                          TableCell(h, { class: row.reviewer === "Assign reviewer" ? "text-muted-foreground" : "" }).children(row.reviewer),
                                          TableCell(h).children(
                                            Button(h, { variant: "ghost", size: "icon", class: "text-muted-foreground size-8" })
                                              .attr("aria-label", "Open menu")
                                              .children(Icon(h, MoreVerticalIcon))
                                          )
                                        )
                                      )
                                    )
                                  )
                                )
                                : h.div.class("aspect-video w-full flex-1 rounded-lg border border-dashed")
                            )
                        )
                      )
                  })
                )
              )
            )
          )
    })
  }
})
