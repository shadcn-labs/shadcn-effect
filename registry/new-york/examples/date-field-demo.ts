import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateTime, Schema } from "effect"
import { DateField } from "@/registry/new-york/ui/date-field"
import { Label } from "@/registry/new-york/ui/label"

const DateFieldDemoMessage = UiSchema.TaggedEnum({
  CommittedDate: { locale: Schema.String, date: Schema.NullOr(Schema.DateTimeUtc) }
})

const locales = [
  { locale: "en-US", label: "English (US)" },
  { locale: "de-DE", label: "Deutsch" },
  { locale: "ja-JP", label: "日本語" }
]

/** One date, typed and shown in three locales. Commits on blur or Enter; ISO `2025-06-12` works in all. */
export const DateFieldDemo = Html.component({
  name: "DateFieldDemo",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc) }),
  message: DateFieldDemoMessage
}).make({
  init: () => ({ date: DateTime.makeUnsafe("2025-06-12T00:00:00Z") }),
  update: {
    CommittedDate: ($, { date }) => $.evolve({ date })
  },
  view: (h, model) =>
    h.div.class("grid w-64 gap-4").children(
      locales.map(({ locale, label }) =>
        h.div.key(locale).class("grid gap-2").children(
          Label(h).attr("for", `date-field-${locale}`).children(label),
          DateField(h, {
            key: locale,
            props: { value: model.date, locale },
            attrs: { id: `date-field-${locale}` },
            onEmit: { Committed: ({ date }) => DateFieldDemoMessage.CommittedDate({ locale, date }) }
          })
        )
      ),
      h.p.class("text-muted-foreground text-xs tabular-nums").children(
        `In the Model: ${model.date === null ? "null" : DateTime.formatIso(model.date).slice(0, 10)}`
      )
    )
})
