import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateTime, Schema } from "effect"
import { RangeCalendar } from "@/registry/new-york/ui/calendar"

const CalendarRangeMessage = UiSchema.TaggedEnum({
  PickedRange: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  RequestedRangeMonth: { month: Schema.DateTimeUtc }
})

const today = DateTime.makeUnsafe("2025-06-12T00:00:00Z")

export const CalendarRange = Html.component({
  name: "CalendarRange",
  model: Schema.Struct({
    range: Schema.NullOr(Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })),
    month: Schema.DateTimeUtc
  }),
  message: CalendarRangeMessage
}).make({
  init: () => ({
    range: {
      start: DateTime.makeUnsafe("2025-06-09T00:00:00Z"),
      end: DateTime.makeUnsafe("2025-06-26T00:00:00Z")
    },
    month: today
  }),
  update: {
    PickedRange: ($, { start, end }) => $.evolve({ range: { start, end } }),
    RequestedRangeMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    RangeCalendar(h, {
      props: { value: model.range, month: model.month, today, locale: "en-US" },
      onEmit: {
        Picked: ({ start, end }) => CalendarRangeMessage.PickedRange({ start, end }),
        RequestedMonth: ({ month }) => CalendarRangeMessage.RequestedRangeMonth({ month })
      },
      class: "rounded-lg border shadow-sm"
    })
})
