import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Autocomplete } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { XIcon } from "@/registry/new-york/lib/icons"

/**
 * The root: suggests completions as the user types and keeps whatever text
 * they enter. The open state and the text live in your Model. Draw the
 * parts below in its `view`, and draw `autocomplete.items`, the filtered list.
 */
export { Autocomplete }

export type AutocompleteParts = Component.Headless.Parts<typeof Autocomplete>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The input, styled as an `Input`, with a clear button while it has text.
 * Name it with `aria-label`, or a label pointing at the `id` prop.
 */
export const AutocompleteInput = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption & { readonly showClear?: boolean | undefined } = {}
) =>
  autocomplete
    .input(
      h.input.class(
        "cn-input cn-input-group-input w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
      )
    )
    .attr("data-slot", "autocomplete-input")
    .forward((input) =>
      autocomplete
        .inputGroup(
          h.div.class(
            cn(
              "group/input-group cn-input-group relative flex w-full min-w-0 items-center outline-none cn-combobox-input",
              options.class
            )
          )
        )
        .attr("data-slot", "autocomplete")
        .children(
          input,
          options.showClear === true
            ? autocomplete
              .clear({
                element: h.button.class(
                  "cn-input-group-button cn-input-group-button-size-icon-xs inline-flex shrink-0 items-center justify-center outline-none hover:bg-muted data-[popup-open]:bg-muted disabled:pointer-events-none [&_svg]:pointer-events-none mr-1 cn-combobox-clear"
                )
              })
              ?.attr("data-slot", "autocomplete-clear")
              .children(Icon(h, XIcon))
            : null
        )
    )

/** The popup with the suggestions, under the input and as wide as it. */
export const AutocompleteContent = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts, options: ClassOption = {}) =>
  autocomplete
    .list(h.div.class("cn-combobox-list overflow-y-auto overscroll-contain"))
    .attr("data-slot", "autocomplete-list")
    .forward((list) =>
      autocomplete
        .positioner(h.div.class("my-1 overflow-visible border-0 bg-transparent p-0 text-inherit outline-none"))
        .children(
          autocomplete
            .popup(
              h.div.class(
                cn(
                  "cn-combobox-content cn-combobox-content-logical cn-menu-target cn-menu-translucent relative z-50 max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin)",
                  options.class
                )
              )
            )
            .attr("data-slot", "autocomplete-content")
            .children(list)
        )
    )

/** A suggestion: `AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)`. */
export const AutocompleteItem = <Msg>(
  h: Html.H<Msg>,
  autocomplete: AutocompleteParts,
  options: ClassOption & { readonly value: string }
) =>
  autocomplete
    .item({
      element: h.div.class(
        cn(
          "cn-combobox-item relative flex w-full cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        )
      ),
      value: options.value
    })
    .attr("data-slot", "autocomplete-item")

/** What the list shows while nothing matches. */
export const AutocompleteEmpty = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts, options: ClassOption = {}) =>
  autocomplete
    .empty(h.div.class(cn("cn-combobox-empty empty:hidden", options.class)))
    .attr("data-slot", "autocomplete-empty")
