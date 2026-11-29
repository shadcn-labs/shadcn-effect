import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/registry/new-york/ui/tabs"

const tabs = [
  { value: "general", label: "General", body: "Workspace name, URL and default language." },
  { value: "members", label: "Members", body: "Invite people and choose what they can do." },
  { value: "billing", label: "Billing", body: "Plan, payment method and invoices." }
]

const TabsVerticalMessage = UiSchema.TaggedEnum({ SelectedTab: { value: Schema.String } })

/** Up and Down move between vertical tabs. */
export const TabsVertical = Html.component({
  name: "TabsVertical",
  model: Schema.Struct({ tab: Schema.String }),
  message: TabsVerticalMessage
}).make({
  init: () => ({ tab: "general" }),
  update: {
    SelectedTab: ($, { value }) => $.evolve({ tab: value })
  },
  view: (h, model) =>
    Tabs(h, {
      props: { value: model.tab, tabs: tabs.map(({ value }) => ({ value })), orientation: "vertical" },
      onEmit: { Selected: ({ value }) => TabsVerticalMessage.SelectedTab({ value }) },
      view: (parts) =>
        TabsRoot(h, parts, { class: "w-full max-w-md" }).children(
          TabsList(h, parts).children(
            tabs.map((tab) => TabsTrigger(h, parts, { value: tab.value }).key(tab.value).children(tab.label))
          ),
          tabs.map((tab) =>
            TabsContent(h, parts, { value: tab.value, class: "rounded-md border p-4 text-sm" })
              ?.key(tab.value)
              .children(h.p.class("font-medium").children(tab.label), h.p.class("text-muted-foreground mt-1").children(tab.body))
          )
        )
    })
})
