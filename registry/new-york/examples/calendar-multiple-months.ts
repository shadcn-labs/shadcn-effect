import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateTime, Schema } from "effect"
import { RangeCalendar } from "@/registry/new-york/ui/calendar"

const CalendarMultipleMonthsMessage = UiSchema.TaggedEnum({
  PickedRange: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  RequestedRangeMonth: { month: Schema.DateTimeUtc }
})

const today = DateTime.makeUnsafe("2025-06-12T00:00:00Z")

export const CalendarMultipleMonths = Html.component({
  name: "CalendarMultipleMonths",
  model: Schema.Struct({
    range: Schema.NullOr(Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })),
    month: Schema.DateTimeUtc
  }),
  message: CalendarMultipleMonthsMessage
}).make({
  init: () => ({
    range: {
      start: DateTime.makeUnsafe("2025-06-12T00:00:00Z"),
      end: DateTime.makeUnsafe("2025-07-15T00:00:00Z")
    },
    month: today
  }),
  update: {
    PickedRange: ($, { start, end }) => $.evolve({ range: { start, end } }),
    RequestedRangeMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    RangeCalendar(h, {
      props: { value: model.range, month: model.month, months: 2, today, locale: "en-US" },
      onEmit: {
        Picked: ({ start, end }) => CalendarMultipleMonthsMessage.PickedRange({ start, end }),
        RequestedMonth: ({ month }) => CalendarMultipleMonthsMessage.RequestedRangeMonth({ month })
      },
      class: "rounded-lg border shadow-sm"
    })
})
