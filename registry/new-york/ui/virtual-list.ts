import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { VirtualList } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: renders only the items near the visible part of the viewport.
 * Draw the parts below in its `view`, one `VirtualListItem` per index in
 * `virtualList.items`.
 */
export { VirtualList }

export type VirtualListParts = Component.Headless.Parts<typeof VirtualList>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The bordered box that scrolls, with a thin scrollbar. Give it a height:
 * `VirtualListViewport(h, virtualList, { class: "h-72" })`.
 */
export const VirtualListViewport = <Msg>(h: Html.H<Msg>, virtualList: VirtualListParts, options: ClassOption = {}) =>
  virtualList
    .viewport(
      h.div.class(
        cn(
          "focus-visible:ring-ring/50 relative overflow-y-auto rounded-md border [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1",
          options.class
        )
      )
    )
    .attr("data-slot", "virtual-list-viewport")

/**
 * The list the items go in. The kit pads it for the items it leaves out, so
 * pad an element around it rather than the list.
 */
export const VirtualListContent = <Msg>(h: Html.H<Msg>, virtualList: VirtualListParts, options: ClassOption = {}) =>
  virtualList.list(h.div.class(cn("flex flex-col", options.class))).attr("data-slot", "virtual-list")

/**
 * One item, for an index of `virtualList.items`, keyed by the item's own id:
 * `VirtualListItem(h, virtualList, { index, key: rows[index].id }).children(...)`.
 */
export const VirtualListItem = <Msg>(
  h: Html.H<Msg>,
  virtualList: VirtualListParts,
  options: ClassOption & { readonly index: number; readonly key: string }
) =>
  virtualList
    .item({
      element: h.div.key(options.key).class(
        cn("flex items-center border-b px-4 py-2 text-sm last:border-b-0", options.class)
      ),
      index: options.index
    })
    .attr("data-slot", "virtual-list-item")
