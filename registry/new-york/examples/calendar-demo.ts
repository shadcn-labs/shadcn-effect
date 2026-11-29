import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateTime, Schema } from "effect"
import { Calendar } from "@/registry/new-york/ui/calendar"

const CalendarDemoMessage = UiSchema.TaggedEnum({
  PickedCalendarDate: { date: Schema.DateTimeUtc },
  RequestedCalendarMonth: { month: Schema.DateTimeUtc }
})

// A fixed "today", so the server and the browser draw the same month.
const today = DateTime.makeUnsafe("2025-06-12T00:00:00Z")

export const CalendarDemo = Html.component({
  name: "CalendarDemo",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc }),
  message: CalendarDemoMessage
}).make({
  init: () => ({ date: today, month: today }),
  update: {
    PickedCalendarDate: ($, { date }) => $.evolve({ date }),
    RequestedCalendarMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    Calendar(h, {
      props: { value: model.date, month: model.month, today, locale: "en-US" },
      onEmit: {
        Picked: ({ date }) => CalendarDemoMessage.PickedCalendarDate({ date }),
        RequestedMonth: ({ month }) => CalendarDemoMessage.RequestedCalendarMonth({ month })
      },
      captionLayout: "dropdown",
      class: "rounded-md border shadow-sm"
    })
})
