import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Combobox } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { CheckIcon, ChevronDownIcon, XIcon } from "@/registry/new-york/lib/icons"

/**
 * The root: owns the filtering, the keyboard, focus and placement. The open
 * state, the value and the input's text live in your Model. Draw the parts
 * below in its `view`, and draw `combobox.items`, the filtered list.
 */
export { Combobox }

export type ComboboxParts = Component.Headless.Parts<typeof Combobox>

interface ClassOption {
  readonly class?: string | undefined
}

const groupClass =
  "group/input-group cn-input-group cn-combobox-input relative flex w-auto min-w-0 items-center outline-none"

// The trigger and the clear button are shadcn/ui's `InputGroupButton`s: ghost, icon-xs.
const iconButtonClass = cn(
  buttonVariants({ variant: "ghost", size: "icon-xs" }),
  "cn-input-group-button cn-input-group-button-size-icon-xs flex items-center shadow-none"
)

const addonClass =
  "cn-input-group-addon cn-input-group-addon-align-inline-end order-last flex cursor-text items-center justify-center select-none"

/**
 * The input with its toggle button, and a clear button while it has a value.
 * Name it with `aria-label`, or a label pointing at the `id` prop.
 *
 * `ComboboxInput(h, combobox, { showClear: true }).attrs({ placeholder: "Select a framework", "aria-label": "Framework" })`
 */
export const ComboboxInput = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly showClear?: boolean | undefined; readonly inputClass?: string | undefined } = {}
) =>
  combobox
    .input(
      h.input.class(
        cn(
          "cn-input cn-input-group-input w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          options.inputClass
        )
      )
    )
    .attr("data-slot", "combobox-input")
    .forward((input) =>
      combobox
        .inputGroup(h.div.class(cn(groupClass, options.class)))
        .attr("data-slot", "combobox-input-group")
        .children(
          input,
          h.div.class(addonClass).attrs({ role: "group", "data-slot": "input-group-addon", "data-align": "inline-end" }).children(
            options.showClear === true
              ? combobox
                .clear({ element: h.button.class(cn(iconButtonClass, "cn-combobox-clear")) })
                ?.attr("data-slot", "combobox-clear")
                .children(Icon(h, XIcon, { class: "cn-combobox-clear-icon pointer-events-none" }))
              : null,
            combobox
              .trigger(h.button.class(cn(iconButtonClass, "cn-combobox-trigger group-has-[[data-slot=combobox-clear]]/input-group:hidden")))
              .attr("data-slot", "combobox-trigger")
              .children(combobox.icon(h.span.class("flex")).children(Icon(h, ChevronDownIcon, { class: "cn-combobox-trigger-icon pointer-events-none" })))
          )
        )
    )

/**
 * The popup with its list, placed under the input and as wide as it. Chain
 * the items, and a `ComboboxEmpty`, on the result.
 */
export const ComboboxContent = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox
    .list(h.div.class("cn-combobox-list overflow-y-auto overscroll-contain"))
    .attr("data-slot", "combobox-list")
    .forward((list) =>
      combobox
        .positioner(h.div.class("my-1 overflow-visible border-0 bg-transparent p-0 text-inherit outline-none"))
        .children(
          combobox
            .popup(
              h.div.class(
                cn(
                  "cn-combobox-content cn-combobox-content-logical cn-menu-target cn-menu-translucent group/combobox-content relative z-50 max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) data-[chips=true]:min-w-(--anchor-width)",
                  options.class
                )
              )
            )
            .attr("data-slot", "combobox-content")
            .children(list)
        )
    )

/**
 * An option, with a check while it's selected. Its value must be in the
 * root's `items`: `ComboboxItem(h, combobox, { value: item.value }).children(item.label)`.
 */
export const ComboboxItem = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly value: string }
) =>
  combobox
    .item({
      element: h.div.class(
        cn(
          "cn-combobox-item relative flex w-full cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        )
      ),
      value: options.value
    })
    .attr("data-slot", "combobox-item")
    .forward((item) =>
      item.children(
        combobox
          .itemIndicator({
            element: h.span.class("cn-combobox-item-indicator"),
            value: options.value
          })
          ?.children(Icon(h, CheckIcon, { class: "cn-combobox-item-indicator-icon pointer-events-none" }))
      )
    )

/** What the list shows while nothing matches: `ComboboxEmpty(h, combobox).children("No framework found.")`. */
export const ComboboxEmpty = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox
    .empty(h.div.class(cn("cn-combobox-empty empty:hidden", options.class)))
    .attr("data-slot", "combobox-empty")

/** Items under a `ComboboxLabel`, for the items whose `group` is `group`. */
export const ComboboxGroup = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption & { readonly group: string }) =>
  combobox.group({ element: h.div.class(cn("cn-combobox-group", options.class)), group: options.group }).attr("data-slot", "combobox-group")

/** A group's heading. */
export const ComboboxLabel = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption & { readonly group: string }) =>
  combobox
    .groupLabel({ element: h.div.class(cn("cn-combobox-label", options.class)), group: options.group })
    .attr("data-slot", "combobox-label")

/** A line between items or groups. */
export const ComboboxSeparator = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.separator(h.div.class(cn("cn-combobox-separator", options.class))).attr("data-slot", "combobox-separator")

/**
 * With `multiple`: the box around the chips and the input. Put a chip per
 * selected value and a `ComboboxChipsInput` in it.
 */
export const ComboboxChips = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox
    .inputGroup(
      combobox.chips(
        h.div.class(
          cn(
            "cn-combobox-chips flex flex-wrap items-center",
            options.class
          )
        )
      )
    )
    .attr("data-slot", "combobox-chips")

/** A selected value, with its remove button: `ComboboxChip(h, combobox, { value }).children(label)`. */
export const ComboboxChip = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption & { readonly value: string }) =>
  combobox
    .chip({
      element: h.div.class(
        cn(
          "cn-combobox-chip has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50",
          options.class
        )
      ),
      value: options.value
    })
    .attr("data-slot", "combobox-chip")
    .forward((chip) =>
      chip.children(
        combobox
          .chipRemove({
            element: h.button.class("cn-combobox-chip-remove"),
            value: options.value
          })
          .attr("data-slot", "combobox-chip-remove")
          .children(Icon(h, XIcon, { class: "cn-combobox-chip-indicator-icon pointer-events-none" }))
      )
    )

/** The input inside `ComboboxChips`. */
export const ComboboxChipsInput = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox
    .input(h.input.class(cn("cn-combobox-chip-input min-w-16 flex-1 outline-none", options.class)))
    .attr("data-slot", "combobox-chips-input")
