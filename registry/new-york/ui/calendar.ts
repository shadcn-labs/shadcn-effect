import type { Component, View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  Calendar as CalendarPrimitive,
  CalendarEvents,
  RangeCalendar as RangeCalendarPrimitive,
  RangeCalendarEvents
} from "effect/ui/kit"
import { DateTime } from "effect"
import { buttonVariants, type ButtonVariants } from "@/registry/new-york/ui/button"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@/registry/new-york/lib/icons"

/** The parts of a `CalendarPrimitive`. `RangeCalendarPrimitive` and `DatePicker` give the same ones. */
export type CalendarParts = Component.Headless.Parts<typeof CalendarPrimitive>

export type RangeCalendarParts = Component.Headless.Parts<typeof RangeCalendarPrimitive>

/** One month of a calendar's `months`. */
export type CalendarMonthParts = CalendarParts["months"][number]

interface ClassOption {
  readonly class?: string | undefined
}

/** How a calendar draws its days and its caption. */
export interface CalendarLook {
  /** `"range"` styles the ends and the middle of `RangeCalendar`'s range; `"single"` the selected day. */
  readonly mode?: "single" | "range" | undefined
  /** The variant of the previous and next buttons. `"ghost"` by default. */
  readonly buttonVariant?: ButtonVariants["variant"] | undefined
  /** Draw the days of the adjacent months. `true` by default. */
  readonly showOutsideDays?: boolean | undefined
  /** `"dropdown"` swaps the month title for a month and a year select. `"label"` by default. */
  readonly captionLayout?: "label" | "dropdown" | undefined
  /** The first and last year of the year select. 100 years before `today` to 10 after, or `min` and `max`. */
  readonly fromYear?: number | undefined
  readonly toYear?: number | undefined
  /** Days that stay focusable but can't be picked, drawn struck through. */
  readonly isUnavailable?: ((date: DateTime.Utc) => boolean) | undefined
}

export const calendarClass =
  "p-2 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(7)] group/calendar bg-background in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent w-fit outline-none"

const dayButtonClass = cn(
  buttonVariants({ variant: null, size: "icon" }),
  "rounded-(--cell-radius) hover:bg-accent hover:text-accent-foreground flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 leading-none font-normal focus-visible:relative focus-visible:z-10 data-[disabled]:text-muted-foreground data-[unavailable]:text-muted-foreground data-[unavailable]:line-through [&>span]:text-xs [&>span]:opacity-70"
)

const singleDayClass =
  "data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[today]:not-data-[selected]:bg-accent data-[today]:not-data-[selected]:text-accent-foreground data-[outside-month]:not-data-[selected]:text-muted-foreground"

const rangeDayClass =
  "data-[range-start]:bg-primary data-[range-start]:text-primary-foreground data-[range-end]:bg-primary data-[range-end]:text-primary-foreground data-[in-range]:not-data-[range-start]:not-data-[range-end]:text-accent-foreground data-[today]:not-data-[in-range]:bg-accent data-[today]:not-data-[in-range]:text-accent-foreground data-[outside-month]:not-data-[in-range]:text-muted-foreground"

const cellClass = "relative aspect-square h-full w-full p-0 text-center select-none"

// The band behind a range: the cells carry it, so the ends' buttons stay round.
const rangeCellClass =
  "has-[[data-in-range]:not([data-disabled])]:bg-accent first:rounded-l-md last:rounded-r-md has-[[data-range-start]]:rounded-l-md has-[[data-range-end]]:rounded-r-md"

/** The calendar's box. Draw `CalendarMonths` inside it. */
export const CalendarRoot = <Msg>(h: Html.H<Msg>, calendar: CalendarParts, options: ClassOption = {}) =>
  calendar.root(h.div.class(cn(calendarClass, options.class))).attr("data-slot", "calendar")

/** The button that shows the previous month. `CalendarMonths` draws it. */
export const CalendarPrevious = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: ClassOption & { readonly variant?: ButtonVariants["variant"] | undefined } = {}
) =>
  calendar
    .previous(
      h.button.class(
        cn(buttonVariants({ variant: options.variant ?? "ghost" }), "size-(--cell-size) p-0 select-none", options.class)
      )
    )
    .attrs({ "data-slot": "calendar-previous", "aria-label": "Go to the Previous Month" })
    .children(Icon(h, ChevronLeftIcon, { class: "rtl:rotate-180 size-4" }))

/** The button that shows the next month. `CalendarMonths` draws it. */
export const CalendarNext = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: ClassOption & { readonly variant?: ButtonVariants["variant"] | undefined } = {}
) =>
  calendar
    .next(
      h.button.class(
        cn(buttonVariants({ variant: options.variant ?? "ghost" }), "size-(--cell-size) p-0 select-none", options.class)
      )
    )
    .attrs({ "data-slot": "calendar-next", "aria-label": "Go to the Next Month" })
    .children(Icon(h, ChevronRightIcon, { class: "rtl:rotate-180 size-4" }))

/** A month's title, the live region that announces month changes. */
export const CalendarCaption = <Msg>(h: Html.H<Msg>, month: CalendarMonthParts, options: ClassOption = {}) =>
  month
    .heading(h.span.class(cn("font-medium select-none", options.class)))
    .attr("data-slot", "calendar-caption")
    .children(month.title)

/**
 * One day: a ghost icon button inside its grid cell, with the selected, today,
 * outside-month, unavailable and range styles.
 */
export const CalendarDayButton = <Msg>(
  h: Html.H<Msg>,
  month: CalendarMonthParts,
  date: DateTime.Utc,
  options: ClassOption & Pick<CalendarLook, "mode" | "showOutsideDays" | "isUnavailable"> = {}
) =>
  month
    .day({
      element: h.button.class(
        cn(
          dayButtonClass,
          options.mode === "range" ? rangeDayClass : singleDayClass,
          options.showOutsideDays === false && "data-[outside-month]:invisible",
          options.class
        )
      ),
      date,
      unavailable: options.isUnavailable?.(date) === true
    })
    .attr("data-slot", "calendar-day")
    .children(String(DateTime.getPartUtc(date, "day")))

/** A month's table: the weekday header and a row per week. */
export const CalendarGrid = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  month: CalendarMonthParts,
  options: ClassOption & Pick<CalendarLook, "mode" | "showOutsideDays" | "isUnavailable"> = {}
) =>
  month
    .grid(h.table.class(cn("w-full border-collapse", options.class)))
    .attr("data-slot", "calendar-grid")
    .children(
      h.thead.children(
        h.tr.class("flex").children(
          calendar.weekdays.map((weekday, index) =>
            calendar
              .weekday({
                element: h.th.class(
                  "text-muted-foreground flex-1 rounded-md text-[0.8rem] font-normal select-none"
                ),
                index
              })
              .children(weekday.short)
          )
        )
      ),
      h.tbody.children(
        month.weeks.map((week, index) =>
          h.tr
            .key(String(index))
            .class("mt-2 flex w-full")
            .children(
              week.map((date) =>
                month
                  .cell({ element: h.td.class(cn(cellClass, options.mode === "range" && rangeCellClass)), date })
                  .children(CalendarDayButton(h, month, date, options))
              )
            )
        )
      )
    )

const monthNames = (locale: string | ReadonlyArray<string> | undefined) => {
  const format = new Intl.DateTimeFormat(locale as Intl.LocalesArgument, { month: "short", timeZone: "UTC" })
  return Array.from({ length: 12 }, (_, index) => format.format(Date.UTC(2000, index, 1)))
}

const yearOf = (date: DateTime.DateTime | undefined) =>
  date === undefined ? undefined : DateTime.getPart(date, "year")

const dropdownRootClass = "has-focus:border-ring border-input has-focus:ring-ring/50 border has-focus:ring-3 relative rounded-(--cell-radius)"

const dropdownLabelClass =
  "h-6 pr-1 pl-1.5 flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground"

/** A month and a year `<select>`, in place of the title when `captionLayout` is `"dropdown"`. */
export const CalendarDropdowns = <Msg>(
  h: Html.H<Msg>,
  month: CalendarMonthParts,
  options: {
    /** This month's place in `months`, so a choice moves the first month to match. */
    readonly index: number
    readonly locale?: string | ReadonlyArray<string> | undefined
    readonly fromYear: number
    readonly toYear: number
    readonly onMonth: (month: DateTime.Utc) => Msg | undefined
  }
) => {
  const year = DateTime.getPartUtc(month.month, "year")
  const monthIndex = DateTime.getPartUtc(month.month, "month") - 1
  const names = monthNames(options.locale)
  const first = Math.min(options.fromYear, year)
  const years = Array.from({ length: Math.max(options.toYear, year) - first + 1 }, (_, offset) => first + offset)
  const monthOf = (y: number, m: number) =>
    DateTime.add(DateTime.makeUnsafe({ year: y, month: m + 1, day: 1 }), { months: -options.index })
  const dropdown = (label: string, value: string, choices: ReadonlyArray<readonly [string, string]>, onChange: (value: string) => Msg | undefined) =>
    h.span.class(dropdownRootClass).attr("data-slot", "calendar-dropdown").children(
      h.select
        .class("bg-popover absolute inset-0 opacity-0")
        .attr("aria-label", label)
        .value(value)
        .on("change", (payload) => onChange(payload.value))
        .children(
          choices.map(([choice, text]) =>
            h.option.key(choice).attrs({ value: choice, selected: choice === value ? "" : undefined }).children(text)
          )
        ),
      h.span
        .class(dropdownLabelClass)
        .attr("aria-hidden", "true")
        .children(choices.find(([choice]) => choice === value)?.[1] ?? "", Icon(h, ChevronDownIcon))
    )
  return h.div
    .class("flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium")
    .children(
      dropdown(
        "Choose the Month",
        String(monthIndex),
        names.map((name, index) => [String(index), name] as const),
        (value) => options.onMonth(monthOf(year, Number(value)))
      ),
      dropdown(
        "Choose the Year",
        String(year),
        years.map((y) => [String(y), String(y)] as const),
        (value) => options.onMonth(monthOf(Number(value), monthIndex))
      )
    )
}

/**
 * Everything inside `CalendarRoot`: the previous and next buttons, and each
 * month's caption and grid, side by side from `md` up.
 */
export const CalendarMonths = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: ClassOption &
    CalendarLook & {
      readonly today?: DateTime.DateTime | undefined
      readonly min?: DateTime.DateTime | undefined
      readonly max?: DateTime.DateTime | undefined
      readonly locale?: string | ReadonlyArray<string> | undefined
      /** Where a dropdown sends the month it asks for. */
      readonly onMonth?: ((month: DateTime.Utc) => Msg | undefined) | undefined
    } = {}
) => {
  const dropdown = options.captionLayout === "dropdown" && options.onMonth !== undefined
  const todayYear = yearOf(options.today) ?? DateTime.getPartUtc(calendar.months[0].month, "year")
  const fromYear = options.fromYear ?? yearOf(options.min) ?? todayYear - 100
  const toYear = options.toYear ?? yearOf(options.max) ?? todayYear + 10
  return h.div
    .class(cn("relative flex flex-col gap-4 md:flex-row", options.class))
    .attr("data-slot", "calendar-months")
    .children(
      h.div
        .class("absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1")
        .attr("data-slot", "calendar-nav")
        .children(
          CalendarPrevious(h, calendar, { variant: options.buttonVariant }),
          CalendarNext(h, calendar, { variant: options.buttonVariant })
        ),
      calendar.months.map((month, index) =>
        h.div
          .key(String(index))
          .class("flex w-full flex-col gap-4")
          .attr("data-slot", "calendar-month")
          .children(
            h.div
              .class("flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)")
              .children(
                dropdown && options.onMonth !== undefined
                  ? [
                    CalendarCaption(h, month, { class: "sr-only" }),
                    CalendarDropdowns(h, month, {
                      index,
                      locale: options.locale,
                      fromYear,
                      toYear,
                      onMonth: options.onMonth
                    })
                  ]
                  : CalendarCaption(h, month)
              ),
            CalendarGrid(h, calendar, month, options)
          )
      )
    )
}

type EmitOption<Events, Msg> = View.Child.Options<{}, Events, Msg>["onEmit"]

// The message the consumer's `onEmit` gives for an event the wrapper raises itself.
const messageFor = <Events extends { readonly _tag: string }, Msg>(
  onEmit: EmitOption<Events, Msg>,
  event: Events
): Msg | undefined => {
  if (onEmit === undefined) return undefined
  if (typeof onEmit === "function") return onEmit(event)
  const handler = (onEmit as unknown as Record<string, ((event: Events) => Msg | undefined) | undefined>)[event._tag]
  return handler?.(event)
}

/**
 * A calendar, styled as shadcn/ui's. The selected date and the shown month
 * live in your Model.
 *
 * ```ts
 * Calendar(h, {
 *   props: { value: model.date, month: model.month, today: model.today, locale: "en-US" },
 *   onEmit: {
 *     Picked: ({ date }) => Message.PickedCalendarDate({ date }),
 *     RequestedMonth: ({ month }) => Message.RequestedCalendarMonth({ month })
 *   },
 *   class: "rounded-md border shadow-sm"
 * })
 * ```
 */
export const Calendar = <Msg>(
  h: Html.H<Msg>,
  options:
    & View.Child.Options<typeof CalendarPrimitive.props.Type, typeof CalendarPrimitive.events.Type, NoInfer<Msg>>
    & ClassOption
    & Omit<CalendarLook, "mode">
) =>
  CalendarPrimitive(h, {
    ...options,
    view: (calendar) =>
      CalendarRoot(h, calendar, { class: options.class }).children(
        CalendarMonths(h, calendar, {
          ...options,
          class: undefined,
          mode: "single",
          today: options.props.today,
          min: options.props.min,
          max: options.props.max,
          locale: options.props.locale,
          onMonth: (month) => messageFor(options.onEmit, CalendarEvents.RequestedMonth({ month }))
        })
      )
  })

/**
 * A calendar that picks a range of dates: the first press sets one end, the
 * second the other, with a preview in between.
 *
 * ```ts
 * RangeCalendar(h, {
 *   props: { value: model.range, month: model.month, months: 2, today: model.today, locale: "en-US" },
 *   onEmit: {
 *     Picked: ({ start, end }) => Message.PickedRange({ start, end }),
 *     RequestedMonth: ({ month }) => Message.RequestedRangeMonth({ month })
 *   }
 * })
 * ```
 */
export const RangeCalendar = <Msg>(
  h: Html.H<Msg>,
  options:
    & View.Child.Options<
      typeof RangeCalendarPrimitive.props.Type,
      typeof RangeCalendarPrimitive.events.Type,
      NoInfer<Msg>
    >
    & ClassOption
    & Omit<CalendarLook, "mode">
) =>
  RangeCalendarPrimitive(h, {
    ...options,
    view: (rangeCalendar) =>
      CalendarRoot(h, rangeCalendar, { class: options.class }).children(
        CalendarMonths(h, rangeCalendar, {
          ...options,
          class: undefined,
          mode: "range",
          today: options.props.today,
          min: options.props.min,
          max: options.props.max,
          locale: options.props.locale,
          onMonth: (month) => messageFor(options.onEmit, RangeCalendarEvents.RequestedMonth({ month }))
        })
      )
  })

export { CalendarPrimitive, RangeCalendarPrimitive }
