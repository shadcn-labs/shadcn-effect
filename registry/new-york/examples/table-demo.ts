import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow
} from "@/registry/new-york/ui/table"

const invoices = [
  { invoice: "INV001", paymentStatus: "Paid", totalAmount: "$250.00", paymentMethod: "Credit Card" },
  { invoice: "INV002", paymentStatus: "Pending", totalAmount: "$150.00", paymentMethod: "PayPal" },
  { invoice: "INV003", paymentStatus: "Unpaid", totalAmount: "$350.00", paymentMethod: "Bank Transfer" },
  { invoice: "INV004", paymentStatus: "Paid", totalAmount: "$450.00", paymentMethod: "Credit Card" },
  { invoice: "INV005", paymentStatus: "Paid", totalAmount: "$550.00", paymentMethod: "PayPal" },
  { invoice: "INV006", paymentStatus: "Pending", totalAmount: "$200.00", paymentMethod: "Bank Transfer" },
  { invoice: "INV007", paymentStatus: "Unpaid", totalAmount: "$300.00", paymentMethod: "Credit Card" }
]

export const TableDemo = Html.component({
  name: "TableDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Table(h).children(
      TableCaption(h).children("A list of your recent invoices."),
      TableHeader(h).children(
        TableRow(h).children(
          TableHead(h, { class: "w-[100px]" }).children("Invoice"),
          TableHead(h).children("Status"),
          TableHead(h).children("Method"),
          TableHead(h, { class: "text-right" }).children("Amount")
        )
      ),
      TableBody(h).children(
        invoices.map((invoice) =>
          TableRow(h).key(invoice.invoice).children(
            TableCell(h, { class: "font-medium" }).children(invoice.invoice),
            TableCell(h).children(invoice.paymentStatus),
            TableCell(h).children(invoice.paymentMethod),
            TableCell(h, { class: "text-right" }).children(invoice.totalAmount)
          )
        )
      ),
      TableFooter(h).children(
        TableRow(h).children(
          TableCell(h).attr("colspan", "3").children("Total"),
          TableCell(h, { class: "text-right" }).children("$2,500.00")
        )
      )
    )
})
