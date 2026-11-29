import type { Component, View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { DateField as DateFieldPrimitive } from "@effect/ui-kit"
import { inputClass } from "@/registry/new-york/ui/input"
import { cn } from "@/registry/new-york/lib/utils"

export type DateFieldParts = Component.Headless.Parts<typeof DateFieldPrimitive>

/** The input, styled as an `Input`, from the kit's parts, for custom layouts. */
export const DateFieldInput = <Msg>(
  h: Html.H<Msg>,
  dateField: DateFieldParts,
  options: { readonly class?: string | undefined } = {}
) => dateField.input(h.input.class(cn(inputClass, "tabular-nums", options.class))).attr("data-slot", "date-field")

/**
 * A text input for a date, styled as an `Input`. It formats the date for
 * `locale`, parses what the user types (or ISO `YYYY-MM-DD`), and commits it
 * on blur or Enter. The placeholder is the locale's pattern. Name it with a
 * `Label` pointing at `attrs.id`, or `aria-label`.
 *
 * ```ts
 * DateField(h, {
 *   props: { value: model.birthday, locale: "en-US" },
 *   attrs: { id: "birthday" },
 *   onEmit: { Committed: ({ date }) => Message.CommittedBirthday({ date }) }
 * })
 * ```
 */
export const DateField = <Msg>(
  h: Html.H<Msg>,
  options: View.Child.Options<
    typeof DateFieldPrimitive.props.Type,
    typeof DateFieldPrimitive.events.Type,
    NoInfer<Msg>
  > & {
    readonly class?: string | undefined
    readonly attrs?: Readonly<Record<string, string | undefined>> | undefined
  }
) => {
  const { class: className, attrs, ...child } = options
  return DateFieldPrimitive(h, {
    ...child,
    view: (dateField) =>
      DateFieldInput(h, dateField, { class: className }).attrs({ placeholder: dateField.pattern, ...attrs })
  })
}

export { DateFieldPrimitive }
