import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@/registry/new-york/ui/select"

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "grapes", label: "Grapes" },
  { value: "pineapple", label: "Pineapple" }
]

const SelectDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenFruit: {},
  RequestedCloseFruit: {},
  PickedFruit: { fruit: Schema.NullOr(Schema.String) }
})

export const SelectDemo = Html.component({
  name: "SelectDemo",
  model: Schema.Struct({ open: Schema.Boolean, fruit: Schema.NullOr(Schema.String) }),
  message: SelectDemoMessage
}).make({
  init: () => ({ open: false, fruit: null }),
  update: {
    RequestedOpenFruit: ($) => $.evolve({ open: true }),
    RequestedCloseFruit: ($) => $.evolve({ open: false }),
    PickedFruit: ($, { fruit }) => $.evolve({ fruit })
  },
  view: (h, model) =>
    Select(h, {
      props: { open: model.open, value: model.fruit, items: fruits, placeholder: "Select a fruit" },
      onEmit: {
        RequestedOpen: () => SelectDemoMessage.RequestedOpenFruit(),
        RequestedClose: () => SelectDemoMessage.RequestedCloseFruit(),
        Picked: ({ value }) => SelectDemoMessage.PickedFruit({ fruit: typeof value === "string" ? value : null }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div(
          SelectTrigger(h, select, { class: "w-[180px]" }).children(SelectValue(h, select)),
          SelectContent(h, select).children(
            SelectGroup(h, select, { group: "fruits" }).children(
              SelectLabel(h, select, { group: "fruits" }).children("Fruits"),
              fruits.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
            )
          )
        )
    })
})
