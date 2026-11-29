import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateTime, Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { DatePicker, DatePickerContent, DatePickerInput } from "@/registry/new-york/ui/date-picker"

// A fixed "today", so the server and the browser draw the same month.
const today = DateTime.makeUnsafe("2025-06-12T00:00:00Z")

const DatePickerDemoMessage = UiSchema.TaggedEnum({
  PickedDate: { date: Schema.NullOr(Schema.DateTimeUtc) },
  RequestedOpenCalendar: {},
  RequestedCloseCalendar: {},
  RequestedMonth: { month: Schema.DateTimeUtc }
})

const formatter = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" })

/** Type a date, or pick one from the calendar. */
export const DatePickerDemo = Html.component({
  name: "DatePickerDemo",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), open: Schema.Boolean, month: Schema.DateTimeUtc }),
  message: DatePickerDemoMessage
}).make({
  init: () => ({ date: null, open: false, month: today }),
  update: {
    PickedDate: ($, { date }) => $.evolve({ date, month: (month) => date ?? month }),
    RequestedOpenCalendar: ($) => $.evolve({ open: true }),
    RequestedCloseCalendar: ($) => $.evolve({ open: false }),
    RequestedMonth: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    h.div.class("flex w-64 flex-col gap-3").children(
      Label(h).attr("for", "date-picker-demo").children("Date of birth"),
      DatePicker(h, {
        props: { value: model.date, open: model.open, month: model.month, today, locale: "en-US" },
        onEmit: {
          Picked: ({ date }) => DatePickerDemoMessage.PickedDate({ date }),
          RequestedOpen: () => DatePickerDemoMessage.RequestedOpenCalendar(),
          RequestedClose: () => DatePickerDemoMessage.RequestedCloseCalendar(),
          RequestedMonth: ({ month }) => DatePickerDemoMessage.RequestedMonth({ month })
        },
        view: (datePicker) =>
          h.div(DatePickerInput(h, datePicker).attr("id", "date-picker-demo"), DatePickerContent(h, datePicker))
      }),
      h.p.class("text-muted-foreground text-sm").children(
        model.date === null ? "No date picked" : formatter.format(DateTime.toDateUtc(model.date))
      )
    )
})
