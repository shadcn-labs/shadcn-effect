import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateTime, Schema } from "effect"
import { Calendar } from "@/registry/new-york/ui/calendar"

const CalendarUnavailableMessage = UiSchema.TaggedEnum({
  PickedCalendarDate: { date: Schema.DateTimeUtc },
  RequestedCalendarMonth: { month: Schema.DateTimeUtc }
})

const today = DateTime.makeUnsafe("2025-06-12T00:00:00Z")

// Weekends can be focused but not picked.
const isWeekend = (date: DateTime.Utc) => {
  const weekday = DateTime.getPartUtc(date, "weekDay")
  return weekday === 0 || weekday === 6
}

export const CalendarUnavailable = Html.component({
  name: "CalendarUnavailable",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc }),
  message: CalendarUnavailableMessage
}).make({
  init: () => ({ date: DateTime.makeUnsafe("2025-06-16T00:00:00Z"), month: today }),
  update: {
    PickedCalendarDate: ($, { date }) => $.evolve({ date }),
    RequestedCalendarMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    Calendar(h, {
      props: {
        value: model.date,
        month: model.month,
        today,
        min: today,
        max: DateTime.makeUnsafe("2025-08-31T00:00:00Z"),
        locale: "en-US"
      },
      onEmit: {
        Picked: ({ date }) => CalendarUnavailableMessage.PickedCalendarDate({ date }),
        RequestedMonth: ({ month }) => CalendarUnavailableMessage.RequestedCalendarMonth({ month })
      },
      isUnavailable: isWeekend,
      class: "rounded-md border shadow-sm"
    })
})
