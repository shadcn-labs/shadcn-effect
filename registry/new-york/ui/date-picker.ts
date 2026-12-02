import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { DatePicker } from "effect/ui/kit"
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
        "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 tabular-nums"
      )
    )
    .attrs({ "data-slot": "date-picker-input", placeholder: datePicker.pattern })
    .forward((input) =>
      h.div
        .class(
          cn(
            "group/input-group border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-disabled:bg-input/50 dark:has-disabled:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 relative flex w-full min-w-0 items-center outline-none",
            options.class
          )
        )
        .attr("data-slot", "date-picker")
        .children(
          input,
          datePicker
            .trigger(
              h.button.class(
                "gap-2 text-sm size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0 inline-flex shrink-0 items-center justify-center outline-none hover:bg-muted data-[popup-open]:bg-muted disabled:pointer-events-none [&_svg]:pointer-events-none mr-1 focus-visible:ring-[3px] focus-visible:ring-ring/50"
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
              "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 w-auto origin-(--transform-origin) p-0 outline-hidden",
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
