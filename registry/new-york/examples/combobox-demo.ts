import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem } from "@/registry/new-york/ui/combobox"

const frameworks = [
  { value: "next.js", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt.js", label: "Nuxt.js" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "effect-ui", label: "Effect UI" }
]

const ComboboxDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenFrameworks: {},
  RequestedCloseFrameworks: {},
  PickedFramework: { value: Schema.NullOr(Schema.String) },
  UpdatedQuery: { query: Schema.String }
})

export const ComboboxDemo = Html.component({
  name: "ComboboxDemo",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String), query: Schema.String }),
  message: ComboboxDemoMessage
}).make({
  init: () => ({ open: false, value: null, query: "" }),
  update: {
    RequestedOpenFrameworks: ($) => $.evolve({ open: true }),
    RequestedCloseFrameworks: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { value }) => $.evolve({ value }),
    UpdatedQuery: ($, { query }) => $.evolve({ query })
  },
  view: (h, model) =>
    h.div.class("flex w-[240px] flex-col gap-3").children(
      Combobox(h, {
        props: { open: model.open, value: model.value, inputValue: model.query, items: frameworks },
        onEmit: {
          RequestedOpen: () => ComboboxDemoMessage.RequestedOpenFrameworks(),
          RequestedClose: () => ComboboxDemoMessage.RequestedCloseFrameworks(),
          Picked: ({ value }) => ComboboxDemoMessage.PickedFramework({ value: typeof value === "string" ? value : null }),
          RequestedInputValue: ({ inputValue }) => ComboboxDemoMessage.UpdatedQuery({ query: inputValue }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (combobox) =>
          h.div(
            ComboboxInput(h, combobox, { showClear: true }).attrs({ placeholder: "Select a framework", "aria-label": "Framework" }),
            ComboboxContent(h, combobox).children(
              combobox.items.map((item) => ComboboxItem(h, combobox, { value: item.value }).children(item.label)),
              ComboboxEmpty(h, combobox).children(combobox.listEmpty ? "No framework found." : "")
            )
          )
      }),
      h.p.class("text-muted-foreground text-sm").children(
        model.value === null ? "Nothing selected" : `Selected: ${frameworks.find((item) => item.value === model.value)?.label}`
      )
    )
})
