import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DirectionProvider } from "@effect/ui-kit"
import { Schema } from "effect"
import { Slider } from "@/registry/new-york/ui/slider"
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/registry/new-york/ui/tabs"

const tabs = [
  { value: "account", label: "الحساب", body: "إدارة إعدادات حسابك وتفضيلاتك." },
  { value: "password", label: "كلمة المرور", body: "غيّر كلمة المرور الخاصة بك هنا." }
]

const DirectionDemoMessage = UiSchema.TaggedEnum({
  SelectedTab: { value: Schema.String },
  MovedVolume: { value: Schema.Number }
})

/** Right to left: the arrow keys and the slider follow the reading direction. */
export const DirectionDemo = Html.component({
  name: "DirectionDemo",
  model: Schema.Struct({ tab: Schema.String, volume: Schema.Number }),
  message: DirectionDemoMessage
}).make({
  init: () => ({ tab: "account", volume: 40 }),
  update: {
    SelectedTab: ($, { value }) => $.evolve({ tab: value }),
    MovedVolume: ($, { value }) => $.evolve({ volume: value })
  },
  view: (h, model) =>
    DirectionProvider(h, {
      props: { direction: "rtl" },
      view: (directionProvider) =>
        h.div.class("flex w-full max-w-sm flex-col gap-6").attr("dir", directionProvider.direction).children(
          Tabs(h, {
            props: { value: model.tab, tabs: tabs.map(({ value }) => ({ value })) },
            onEmit: { Selected: ({ value }) => DirectionDemoMessage.SelectedTab({ value }) },
            view: (parts) =>
              TabsRoot(h, parts).children(
                TabsList(h, parts).children(tabs.map((tab) => TabsTrigger(h, parts, { value: tab.value }).key(tab.value).children(tab.label))),
                tabs.map((tab) => TabsContent(h, parts, { value: tab.value, class: "text-muted-foreground p-1 text-sm" })?.key(tab.value).children(tab.body))
              )
          }),
          Slider(h, {
            props: { value: model.volume, max: 100, step: 1 },
            thumbLabels: ["مستوى الصوت"],
            onEmit: {
              Moved: ({ value }) => DirectionDemoMessage.MovedVolume({ value: value as number }),
              Committed: () => undefined
            }
          })
        )
    })
})
