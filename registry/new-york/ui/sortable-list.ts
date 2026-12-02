import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { SortableList } from "effect/ui/kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { GripVerticalIcon } from "@/registry/new-york/lib/icons"

/**
 * The root: tracks a move and emits `Reordered { from, to }`. The order lives
 * in your Model, passed as `items`. Draw the parts below in its `view`.
 */
export { SortableList }

export type SortableListParts = Component.Headless.Parts<typeof SortableList>

interface ClassOption {
  readonly class?: string | undefined
}

/** The list of rows: `SortableListContent(h, sortableList).children(...rows)`. */
export const SortableListContent = <Msg>(h: Html.H<Msg>, sortableList: SortableListParts, options: ClassOption = {}) =>
  sortableList
    .list(h.ul.class(cn("flex flex-col gap-2 data-[orientation=horizontal]:flex-row", options.class)))
    .attr("data-slot", "sortable-list")

/**
 * One row, for an id of `items`. It can be dragged by the pointer, and draws
 * a line where the moved row would land.
 */
export const SortableListItem = <Msg>(
  h: Html.H<Msg>,
  sortableList: SortableListParts,
  options: ClassOption & { readonly id: string }
) =>
  sortableList
    .item({
      element: h.li.class(
        cn(
          "[a]:hover:bg-muted rounded-lg border text-sm border-border gap-2.5 px-3 py-2.5 group/item relative flex w-full items-center bg-background transition-[opacity,box-shadow]",
          "data-[moving]:opacity-50 has-[[aria-pressed=true]]:border-ring has-[[aria-pressed=true]]:ring-ring/50 has-[[aria-pressed=true]]:opacity-100 has-[[aria-pressed=true]]:ring-[3px]",
          "before:bg-primary before:pointer-events-none before:absolute before:inset-x-0 before:hidden before:h-0.5 before:rounded-full data-[drop-position=before]:before:block data-[drop-position=before]:before:top-[-5px] data-[drop-position=after]:before:block data-[drop-position=after]:before:bottom-[-5px]",
          options.class
        )
      ),
      id: options.id
    })
    .attr("data-slot", "sortable-list-item")

/**
 * The button that picks a row up and drops it, from the keyboard or a tap.
 * Name it: `SortableListHandle(h, sortableList, { id }).attr("aria-label", "Reorder Milk")`.
 */
export const SortableListHandle = <Msg>(
  h: Html.H<Msg>,
  sortableList: SortableListParts,
  options: ClassOption & { readonly id: string }
) =>
  sortableList
    .handle({
      element: h.button.class(
        cn(
          "text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 data-[moving]:bg-accent data-[moving]:text-accent-foreground dark:hover:bg-accent/50 -ml-1 grid size-6 shrink-0 cursor-grab place-content-center rounded-sm outline-none focus-visible:ring-[3px] active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50",
          options.class
        )
      ),
      id: options.id
    })
    .attr("data-slot", "sortable-list-handle")
    .children(Icon(h, GripVerticalIcon))

/**
 * The polite live region that announces moves. Write the sentence from
 * `sortableList.announcement` in it.
 */
export const SortableListStatus = <Msg>(h: Html.H<Msg>, sortableList: SortableListParts, options: ClassOption = {}) =>
  sortableList.status(h.div.class(cn("sr-only", options.class))).attr("data-slot", "sortable-list-status")
