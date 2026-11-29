import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/registry/new-york/ui/tabs"

const tabs = [
  { value: "overview", label: "Overview", body: "Your projects at a glance: builds, deploys and traffic." },
  { value: "analytics", label: "Analytics", body: "Visitors, top pages and referrers for the last 30 days." },
  { value: "reports", label: "Reports", body: "Monthly reports, ready to export as CSV or PDF." },
  { value: "settings", label: "Settings", body: "Domains, environment variables and team members.", disabled: true }
]

const TabsLineMessage = UiSchema.TaggedEnum({ SelectedTab: { value: Schema.String } })

export const TabsLine = Html.component({
  name: "TabsLine",
  model: Schema.Struct({ tab: Schema.String }),
  message: TabsLineMessage
}).make({
  init: () => ({ tab: "overview" }),
  update: {
    SelectedTab: ($, { value }) => $.evolve({ tab: value })
  },
  view: (h, model) =>
    Tabs(h, {
      props: { value: model.tab, tabs: tabs.map(({ value, disabled }) => ({ value, disabled: disabled === true })) },
      onEmit: { Selected: ({ value }) => TabsLineMessage.SelectedTab({ value }) },
      view: (parts) =>
        TabsRoot(h, parts, { class: "w-full max-w-md" }).children(
          TabsList(h, parts, { variant: "line" }).children(
            tabs.map((tab) => TabsTrigger(h, parts, { value: tab.value }).key(tab.value).children(tab.label))
          ),
          tabs.map((tab) =>
            TabsContent(h, parts, { value: tab.value, class: "text-muted-foreground p-1 text-sm" })
              ?.key(tab.value)
              .children(tab.body)
          )
        )
    })
})
