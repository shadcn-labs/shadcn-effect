import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { Autocomplete } from "effect/ui/kit"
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
        "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:text-sm file:font-medium focus-visible:ring-3 aria-invalid:ring-3 md:text-sm rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
      )
    )
    .attr("data-slot", "autocomplete-input")
    .forward((input) =>
      autocomplete
        .inputGroup(
          h.div.class(
            cn(
              "group/input-group border-input dark:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-disabled:bg-input/50 dark:has-disabled:bg-input/80 h-8 rounded-lg border transition-colors in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-3 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5 relative flex w-full min-w-0 items-center outline-none",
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
                  "gap-2 text-sm size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0 inline-flex shrink-0 items-center justify-center outline-none hover:bg-muted data-[popup-open]:bg-muted disabled:pointer-events-none [&_svg]:pointer-events-none mr-1"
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
    .list(h.div.class("no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto p-1 data-empty:p-0 overflow-y-auto overscroll-contain"))
    .attr("data-slot", "autocomplete-list")
    .forward((list) =>
      autocomplete
        .positioner(h.div.class("my-1 overflow-visible border-0 bg-transparent p-0 text-inherit outline-none"))
        .children(
          autocomplete
            .popup(
              h.div.class(
                cn(
                  "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:border-input/30 max-h-72 min-w-36 overflow-hidden rounded-lg shadow-md ring-1 duration-100 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:shadow-none data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 relative z-50 max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin)",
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
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex w-full cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        )
      ),
      value: options.value
    })
    .attr("data-slot", "autocomplete-item")

/** What the list shows while nothing matches. */
export const AutocompleteEmpty = <Msg>(h: Html.H<Msg>, autocomplete: AutocompleteParts, options: ClassOption = {}) =>
  autocomplete
    .empty(h.div.class(cn("text-muted-foreground hidden w-full justify-center py-2 text-center text-sm group-data-empty/combobox-content:flex empty:hidden", options.class)))
    .attr("data-slot", "autocomplete-empty")
