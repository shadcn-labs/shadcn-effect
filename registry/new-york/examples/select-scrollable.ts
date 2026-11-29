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

const timezones = [
  {
    group: "North America",
    items: [
      { value: "est", label: "Eastern Standard Time (EST)" },
      { value: "cst", label: "Central Standard Time (CST)" },
      { value: "mst", label: "Mountain Standard Time (MST)" },
      { value: "pst", label: "Pacific Standard Time (PST)" },
      { value: "akst", label: "Alaska Standard Time (AKST)" },
      { value: "hst", label: "Hawaii Standard Time (HST)" }
    ]
  },
  {
    group: "Europe & Africa",
    items: [
      { value: "gmt", label: "Greenwich Mean Time (GMT)" },
      { value: "cet", label: "Central European Time (CET)" },
      { value: "eet", label: "Eastern European Time (EET)" },
      { value: "west", label: "Western European Summer Time (WEST)" },
      { value: "cat", label: "Central Africa Time (CAT)" },
      { value: "eat", label: "East Africa Time (EAT)" }
    ]
  },
  {
    group: "Asia",
    items: [
      { value: "msk", label: "Moscow Time (MSK)" },
      { value: "ist", label: "India Standard Time (IST)" },
      { value: "cst_china", label: "China Standard Time (CST)" },
      { value: "jst", label: "Japan Standard Time (JST)" },
      { value: "kst", label: "Korea Standard Time (KST)" },
      { value: "ist_indonesia", label: "Indonesia Central Standard Time (WITA)" }
    ]
  },
  {
    group: "Australia & Pacific",
    items: [
      { value: "awst", label: "Australian Western Standard Time (AWST)" },
      { value: "acst", label: "Australian Central Standard Time (ACST)" },
      { value: "aest", label: "Australian Eastern Standard Time (AEST)" },
      { value: "nzst", label: "New Zealand Standard Time (NZST)" },
      { value: "fjt", label: "Fiji Time (FJT)" }
    ]
  },
  {
    group: "South America",
    items: [
      { value: "art", label: "Argentina Time (ART)" },
      { value: "bot", label: "Bolivia Time (BOT)" },
      { value: "brt", label: "Brasilia Time (BRT)" },
      { value: "clt", label: "Chile Standard Time (CLT)" }
    ]
  }
]

const items = timezones.flatMap(({ items }) => items)

const SelectScrollableMessage = UiSchema.TaggedEnum({
  RequestedOpenTimezone: {},
  RequestedCloseTimezone: {},
  PickedTimezone: { timezone: Schema.NullOr(Schema.String) }
})

export const SelectScrollable = Html.component({
  name: "SelectScrollable",
  model: Schema.Struct({ open: Schema.Boolean, timezone: Schema.NullOr(Schema.String) }),
  message: SelectScrollableMessage
}).make({
  init: () => ({ open: false, timezone: null }),
  update: {
    RequestedOpenTimezone: ($) => $.evolve({ open: true }),
    RequestedCloseTimezone: ($) => $.evolve({ open: false }),
    PickedTimezone: ($, { timezone }) => $.evolve({ timezone })
  },
  view: (h, model) =>
    Select(h, {
      props: { open: model.open, value: model.timezone, items, placeholder: "Select a timezone" },
      onEmit: {
        RequestedOpen: () => SelectScrollableMessage.RequestedOpenTimezone(),
        RequestedClose: () => SelectScrollableMessage.RequestedCloseTimezone(),
        Picked: ({ value }) =>
          SelectScrollableMessage.PickedTimezone({ timezone: typeof value === "string" ? value : null }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div(
          SelectTrigger(h, select, { class: "w-[280px]" }).children(SelectValue(h, select)),
          SelectContent(h, select).children(
            timezones.map(({ group, items }) =>
              SelectGroup(h, select, { group }).key(group).children(
                SelectLabel(h, select, { group }).children(group),
                items.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
              )
            )
          )
        )
    })
})
