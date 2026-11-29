---
title: Calendar
description: A date field component that allows users to enter and edit date, or pick a range of dates.
kit: Calendar
---

::ComponentPreview{name="calendar-demo"}

## Installation

::InstallCommand{name="calendar"}

Or copy the source into `components/ui/calendar.ts`:

::ComponentSource{name="calendar"}

## Usage

```ts
import { Calendar, RangeCalendar } from "@/components/ui/calendar"
```

The selected date and the first month shown live in your Model, as effect `DateTime.Utc` values, which `Schema.DateTimeUtc` encodes. The calendar asks for a new date with `Picked` and for another month with `RequestedMonth`.

```ts
Calendar(h, {
  props: { value: model.date, month: model.month, today: model.today, locale: "en-US" },
  onEmit: {
    Picked: ({ date }) => Message.PickedCalendarDate({ date }),
    RequestedMonth: ({ month }) => Message.RequestedCalendarMonth({ month })
  },
  class: "rounded-md border shadow-sm"
})
```

`today` is a prop, so `init` stays pure. Take it from `DateTime.nowInCurrentZone` in a Command, or pass a fixed date, as these examples do, so the server and the browser draw the same days. Pass `locale` too: the server formats with its own default locale.

Every date the calendar emits is midnight UTC on the picked day. The days are formatted in UTC, so the printed day never shifts with the time zone.

## Keyboard

The arrow keys move by a day or a week, Home and End to the start and end of the week, Page Up and Page Down by a month, with Shift by a year. Enter and Space pick the focused day. In a `RangeCalendar`, Escape drops a range in progress.

## Examples

### Range Calendar

The first press sets one end of the range, the second the other. Between them, the range previews up to the day under the pointer or the focus.

::ComponentPreview{name="calendar-range"}

### Multiple Months

`months` shows several months side by side.

::ComponentPreview{name="calendar-multiple-months"}

### Unavailable Days

`min` and `max` disable the days outside them, and keyboard focus stays inside. `isUnavailable` marks days that can be focused but not picked, here the weekends.

::ComponentPreview{name="calendar-unavailable"}

## Building your own

`Calendar` and `RangeCalendar` draw the kit's `CalendarPrimitive` and `RangeCalendarPrimitive`. For another layout, call the primitive with your own `view` and the styled parts: `CalendarRoot`, `CalendarMonths`, `CalendarPrevious`, `CalendarNext`, `CalendarCaption`, `CalendarGrid` and `CalendarDayButton`.

## API Reference

### Props

| Prop | Type | Default |
| --- | --- | --- |
| `value` | `DateTime \| null`, or `{ start, end } \| null` for `RangeCalendar` | |
| `month` | `DateTime`, any day of the first month shown | |
| `today` | `DateTime` | |
| `months` | `number` | `1` |
| `min`, `max` | `DateTime` | |
| `firstDayOfWeek` | `0` to `6` | the locale's |
| `locale` | `string \| string[]` | the runtime's |
| `disabled` | `boolean` | `false` |
| `readOnly` | `boolean` | `false` |

### Events

| Event | Payload | When |
| --- | --- | --- |
| `Picked` | `{ date }`, or `{ start, end }` for `RangeCalendar` | A day is pressed, or a range's second day. |
| `RequestedMonth` | `{ month }` | The previous or next button, the keyboard leaving the shown months, or a dropdown. |

### Options

| Option | Type | Default |
| --- | --- | --- |
| `captionLayout` | `"label" \| "dropdown"` | `"label"` |
| `fromYear`, `toYear` | `number` | `min` and `max`, or 100 years before `today` to 10 after |
| `showOutsideDays` | `boolean` | `true` |
| `buttonVariant` | a `Button` variant | `"ghost"` |
| `isUnavailable` | `(date: DateTime.Utc) => boolean` | |
| `class` | `string` | |
