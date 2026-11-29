import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { VirtualList, VirtualListContent, VirtualListItem, VirtualListViewport } from "@/registry/new-york/ui/virtual-list"

const rows = Array.from({ length: 10000 }, (_, index) => ({
  id: `invoice-${index + 1}`,
  label: `INV${String(index + 1).padStart(5, "0")}`,
  amount: ((index * 7919) % 90000) / 100 + 10
}))

/** Ten thousand rows; only the ones near the visible part are in the page. */
export const VirtualListDemo = Html.component({
  name: "VirtualListDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    VirtualList(h, {
      props: { keys: rows.map((row) => row.id), itemSize: 37, initialCount: 12 },
      onEmit: { Scrolled: () => undefined },
      view: (virtualList) =>
        VirtualListViewport(h, virtualList, { class: "h-72 w-full max-w-sm" }).attr("aria-label", "Invoices").children(
          VirtualListContent(h, virtualList).children(
            virtualList.items.map((index) => {
              const row = rows[index]!
              return VirtualListItem(h, virtualList, { index, key: row.id, class: "justify-between" }).children(
                h.span.class("font-medium").children(row.label),
                h.span.class("text-muted-foreground tabular-nums").children(`$${row.amount.toFixed(2)}`)
              )
            })
          )
        )
    })
})
