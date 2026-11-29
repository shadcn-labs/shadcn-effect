import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/registry/new-york/ui/tabs"

const Tab = Schema.Literals(["account", "password"])

const TabsDemoMessage = UiSchema.TaggedEnum({
  SelectedTab: { value: Schema.String },
  UpdatedField: { field: Schema.String, value: Schema.String }
})

const fields = {
  account: [
    { id: "tabs-demo-name", label: "Name", type: "text" },
    { id: "tabs-demo-username", label: "Username", type: "text" }
  ],
  password: [
    { id: "tabs-demo-current", label: "Current password", type: "password" },
    { id: "tabs-demo-new", label: "New password", type: "password" }
  ]
} as const

const copy = {
  account: {
    title: "Account",
    description: "Make changes to your account here. Click save when you're done.",
    action: "Save changes"
  },
  password: {
    title: "Password",
    description: "Change your password here. After saving, you'll be logged out.",
    action: "Save password"
  }
} as const

export const TabsDemo = Html.component({
  name: "TabsDemo",
  model: Schema.Struct({ tab: Tab, values: Schema.Record(Schema.String, Schema.String) }),
  message: TabsDemoMessage
}).make({
  init: () => ({
    tab: "account" as const,
    values: { "tabs-demo-name": "Pedro Duarte", "tabs-demo-username": "@peduarte" }
  }),
  update: {
    SelectedTab: ($, { value }) => (value === "account" || value === "password" ? $.evolve({ tab: value }) : $.model),
    UpdatedField: ($, { field, value }) => $.evolve({ values: (values) => ({ ...values, [field]: value }) })
  },
  view: (h, model) =>
    Tabs(h, {
      props: { value: model.tab, tabs: Tab.literals.map((value) => ({ value })) },
      onEmit: { Selected: ({ value }) => TabsDemoMessage.SelectedTab({ value }) },
      view: (tabs) =>
        TabsRoot(h, tabs, { class: "w-full max-w-sm" }).children(
          TabsList(h, tabs).children(
            TabsTrigger(h, tabs, { value: "account" }).children("Account"),
            TabsTrigger(h, tabs, { value: "password" }).children("Password")
          ),
          Tab.literals.map((tab) =>
            TabsContent(h, tabs, { value: tab })?.key(tab).children(
              Card(h).children(
                CardHeader(h).children(
                  CardTitle(h).children(copy[tab].title),
                  CardDescription(h).children(copy[tab].description)
                ),
                CardContent(h, { class: "grid gap-6" }).children(
                  fields[tab].map((field) =>
                    h.div.key(field.id).class("grid gap-3").children(
                      Label(h).attr("for", field.id).children(field.label),
                      Input(h, {
                        props: { value: model.values[field.id] ?? "" },
                        onUpdate: ({ value }) => TabsDemoMessage.UpdatedField({ field: field.id, value })
                      }).attrs({ id: field.id, type: field.type })
                    )
                  )
                ),
                CardFooter(h).children(Button(h).children(copy[tab].action))
              )
            )
          )
        )
    })
})
