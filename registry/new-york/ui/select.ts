import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Select } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "@/registry/new-york/lib/icons"

/**
 * The root: owns open state, the selection, keyboard, typeahead and
 * placement. Pass `open`, `value` and `items` as props, store what
 * `RequestedOpen`, `RequestedClose` and `Picked` ask for, and draw the parts
 * below in its `view`.
 */
export { Select }

export type SelectParts = Component.Headless.Parts<typeof Select>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The button that opens the popup, with a chevron after its children. Put
 * `SelectValue` inside: `SelectTrigger(h, select).children(SelectValue(h, select))`.
 */
export const SelectTrigger = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & { readonly size?: "sm" | "default" | undefined } = {}
) =>
  select
    .trigger(
      h.button.class(
        cn(
          "cn-select-trigger flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        )
      )
    )
    .attrs({ "data-slot": "select-trigger", "data-size": options.size ?? "default" })
    .forward((trigger) =>
      trigger.children(select.icon(h.span.class("flex")).children(Icon(h, ChevronDownIcon, { class: "cn-select-trigger-icon pointer-events-none" })))
    )

/** The selected item's label, or the `placeholder` prop while nothing is selected. */
export const SelectValue = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select.value(h.span.class(cn("cn-select-value", options.class))).attr("data-slot", "select-value")

/**
 * The popup with its scroll arrows, placed over the trigger with the selected
 * item over the trigger's text (set `alignItemWithTrigger: false` on the
 * root to drop it below). Chain the items on the result:
 * `SelectContent(h, select).children(SelectItem(h, select, { value: "apple" }).children("Apple"))`.
 */
export const SelectContent = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select
    .list(h.div.class(cn("cn-select-list", !select.alignedWithTrigger && "max-h-(--available-height) scroll-my-1 overflow-y-auto")))
    .forward((list) =>
      select
        .positioner(h.div.class("my-2.5 overflow-visible border-0 bg-transparent p-0 text-inherit outline-none"))
        .children(
          select
            .popup(
              h.div.class(
                cn(
                  "cn-select-content cn-select-content-logical cn-menu-target cn-menu-translucent relative isolate z-50 flex max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) flex-col overflow-hidden data-[align-trigger=true]:animate-none",
                  options.class
                )
              )
            )
            .attr("data-slot", "select-content")
            .children(SelectScrollUpButton(h, select), list, SelectScrollDownButton(h, select))
        )
    )

/** Items under a `SelectLabel`. `group` names it, and pairs it with its label. */
export const SelectGroup = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & { readonly group: string }
) => select.group({ element: h.div.class(cn("cn-select-group", options.class)), group: options.group }).attr("data-slot", "select-group")

/** A group's heading: `SelectLabel(h, select, { group: "fruits" }).children("Fruits")`. */
export const SelectLabel = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & { readonly group: string }
) =>
  select
    .groupLabel({ element: h.div.class(cn("cn-select-label", options.class)), group: options.group })
    .attr("data-slot", "select-label")

/**
 * An option, with a check while it's selected. Its `value` must be in the
 * root's `items`; the children are its label:
 * `SelectItem(h, select, { value: "apple" }).children("Apple")`.
 */
export const SelectItem = <Msg>(
  h: Html.H<Msg>,
  select: SelectParts,
  options: ClassOption & { readonly value: string }
) =>
  select.itemText(h.div.class("cn-select-item-text shrink-0 whitespace-nowrap")).forward((text) =>
    select
      .item({
        element: h.div.class(
          cn(
            "cn-select-item relative flex w-full cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
            options.class
          )
        ),
        value: options.value
      })
      .attr("data-slot", "select-item")
      .children(
        h.span
          .class("cn-select-item-indicator")
          .attr("data-slot", "select-item-indicator")
          .children(
            select.itemIndicator({ element: h.span.class("flex"), value: options.value })?.children(Icon(h, CheckIcon, { class: "cn-select-item-indicator-icon pointer-events-none" }))
          ),
        text
      )
  )

/** A line between items or groups. */
export const SelectSeparator = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select
    .separator(h.div.class(cn("cn-select-separator pointer-events-none", options.class)))
    .attr("data-slot", "select-separator")

/** Scrolls the list up while the pointer rests on it. `SelectContent` draws it while the list can scroll up. */
export const SelectScrollUpButton = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select
    .scrollUpArrow({
      element: h.div.class(cn("cn-select-scroll-up-button top-0 w-full", options.class))
    })
    ?.attr("data-slot", "select-scroll-up-button")
    .children(Icon(h, ChevronUpIcon))

/** Scrolls the list down while the pointer rests on it. `SelectContent` draws it while the list can scroll down. */
export const SelectScrollDownButton = <Msg>(h: Html.H<Msg>, select: SelectParts, options: ClassOption = {}) =>
  select
    .scrollDownArrow({
      element: h.div.class(cn("cn-select-scroll-down-button bottom-0 w-full", options.class))
    })
    ?.attr("data-slot", "select-scroll-down-button")
    .children(Icon(h, ChevronDownIcon))
