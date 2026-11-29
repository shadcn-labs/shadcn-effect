import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A table in a container that scrolls sideways when it's too wide. The
 * builder is the `<table>`, so its children go inside it:
 * `Table(h).children(TableHeader(h).children(...), TableBody(h).children(...))`.
 */
export const Table = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.table
    .class(cn("cn-table", options.class))
    .attr("data-slot", "table")
    .forward((table) =>
      h.div.class("cn-table-container").attr("data-slot", "table-container").children(table)
    )

/** The `<thead>`: `TableHeader(h).children(TableRow(h).children(TableHead(h).children("Invoice")))`. */
export const TableHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.thead.class(cn("cn-table-header", options.class)).attr("data-slot", "table-header")

/** The `<tbody>`. */
export const TableBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tbody.class(cn("cn-table-body", options.class)).attr("data-slot", "table-body")

/** The `<tfoot>`, for totals. */
export const TableFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tfoot
    .class(cn("cn-table-footer", options.class))
    .attr("data-slot", "table-footer")

/** A row. Mark a selected one with `.attr("data-state", "selected")`. */
export const TableRow = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tr
    .class(
      cn(
        "cn-table-row has-aria-expanded:bg-muted/50",
        options.class
      )
    )
    .attr("data-slot", "table-row")

/** A header cell: `TableHead(h, { class: "text-right" }).children("Amount")`. */
export const TableHead = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.th
    .class(
      cn(
        "cn-table-head",
        options.class
      )
    )
    .attr("data-slot", "table-head")

/** A data cell: `TableCell(h, { class: "font-medium" }).children("INV001")`. */
export const TableCell = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.td
    .class(
      cn(
        "cn-table-cell",
        options.class
      )
    )
    .attr("data-slot", "table-cell")

/** A caption, drawn below the table: `TableCaption(h).children("A list of your recent invoices.")`. */
export const TableCaption = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.caption.class(cn("cn-table-caption", options.class)).attr("data-slot", "table-caption")
