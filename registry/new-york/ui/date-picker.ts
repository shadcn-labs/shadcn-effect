import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { DatePicker } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { CalendarMonths, calendarClass, type CalendarLook } from "@/registry/new-york/ui/calendar"
import { CalendarDaysIcon } from "@/registry/new-york/lib/icons"

/**
 * The root: a typed date input with a calendar in a popup. The value, the
 * open state and the shown month live in your Model. Draw `DatePickerInput`
 * and `DatePickerContent` in its `view`.
 */
export { DatePicker }

export type DatePickerParts = Component.Headless.Parts<typeof DatePicker>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The input, with the calendar button at its end. It parses what the user
 * types for the locale, and its placeholder is the locale's pattern. Name it
 * with `aria-label`, or a `Label` pointing at its `id`.
 */
export const DatePickerInput = <Msg>(h: Html.H<Msg>, datePicker: DatePickerParts, options: ClassOption = {}) =>
  datePicker
    .input(
      h.input.class(
        "cn-input cn-input-group-input w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 tabular-nums"
      )
    )
    .attrs({ "data-slot": "date-picker-input", placeholder: datePicker.pattern })
    .forward((input) =>
      h.div
        .class(
          cn(
            "group/input-group cn-input-group relative flex w-full min-w-0 items-center outline-none",
            options.class
          )
        )
        .attr("data-slot", "date-picker")
        .children(
          input,
          datePicker
            .trigger(
              h.button.class(
                "cn-input-group-button cn-input-group-button-size-icon-xs inline-flex shrink-0 items-center justify-center outline-none hover:bg-muted data-[popup-open]:bg-muted disabled:pointer-events-none [&_svg]:pointer-events-none mr-1 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              )
            )
            .attrs({ "data-slot": "date-picker-trigger", "aria-label": "Choose date" })
            .children(Icon(h, CalendarDaysIcon))
        )
    )

/**
 * The popup with the calendar, under the input. It stays in the page while
 * closed, hidden. `look` styles the calendar as `Calendar`'s options do.
 */
export const DatePickerContent = <Msg>(
  h: Html.H<Msg>,
  datePicker: DatePickerParts,
  options: ClassOption & Omit<CalendarLook, "mode" | "captionLayout"> = {}
) =>
  datePicker
    .positioner(h.div.class("my-1 overflow-visible border-0 bg-transparent p-0 text-inherit outline-none"))
    .attr("data-slot", "date-picker-positioner")
    .children(
      datePicker
        .popup(
          h.div.class(
            cn(
              "cn-popover-content cn-popover-content-logical cn-menu-target z-50 w-auto origin-(--transform-origin) p-0 outline-hidden",
              options.class
            )
          )
        )
        .attr("data-slot", "date-picker-content")
        .children(
          datePicker.root(h.div.class(cn(calendarClass, "bg-transparent"))).attr("data-slot", "calendar").children(
            CalendarMonths(h, datePicker, { ...options, class: undefined, mode: "single" })
          )
        )
    )
