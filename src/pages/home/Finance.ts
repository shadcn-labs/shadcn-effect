import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/registry/new-york/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/registry/new-york/ui/field"
import { Input } from "@/registry/new-york/ui/input"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/registry/new-york/ui/item"
import { Progress } from "@/registry/new-york/ui/progress"
import { Separator } from "@/registry/new-york/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/new-york/ui/table"
import { currency, kicker, silent } from "./shared"

const contributions = [
  { month: "Nov", amount: 650, ink: 24 },
  { month: "Dec", amount: 800, ink: 44 },
  { month: "Jan", amount: 1100, ink: 58 },
  { month: "Feb", amount: 900, ink: 73 },
  { month: "Mar", amount: 1300, ink: 86 },
  { month: "Apr", amount: 750, ink: 100 }
]
const highestContribution = Math.max(...contributions.map(({ amount }) => amount))
const contributionSummary = contributions.map(({ month, amount }) => `${month}: ${currency.format(amount)}`).join(", ")

const ContributionHistoryMessage = UiSchema.TaggedEnum({ RequestedOpenReport: {}, RequestedCloseReport: {} })

export const ContributionHistory = Html.component({
  name: "ContributionHistory",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ContributionHistoryMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenReport: ($) => $.evolve({ open: true }),
    RequestedCloseReport: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Card(h).children(
      CardHeader(h).children(CardTitle(h).children("Contribution History"), CardDescription(h).children("Last 6 months of activity")),
      CardContent(h, { class: "grid gap-3" }).children(
        h.div
          .class("grid h-44 grid-cols-6 gap-2.5")
          .attrs({ role: "img", "aria-label": `Monthly contributions: ${contributionSummary}` })
          .children(
            contributions.map(({ month, amount, ink }) =>
              h.div.key(month).class("grid grid-rows-[minmax(0,1fr)_auto] gap-1.5 text-center").attr("aria-hidden", "true").children(
                h.div
                  .class("self-end rounded-[calc(var(--radius)-2px)]")
                  .style({
                    height: `${(amount / highestContribution) * 100}%`,
                    backgroundColor: `color-mix(in oklab, var(--foreground) ${ink}%, var(--card))`
                  }),
                h.span.class("text-muted-foreground text-xs").children(month)
              )
            )
          ),
        h.div.class("grid grid-cols-2 gap-3").children(
          [
            { label: "Upcoming", title: "May 2027", note: "Scheduled" },
            { label: "Savings plan", title: "Accelerated", note: "Recurring" }
          ].map((entry) =>
            Item(h, { variant: "muted", size: "sm" }).key(entry.label).children(
              ItemContent(h).children(
                ItemDescription(h, { class: kicker }).children(entry.label),
                ItemTitle(h).children(entry.title),
                ItemDescription(h).children(entry.note)
              )
            )
          )
        )
      ),
      CardFooter(h).children(
        Dialog(h, {
          props: { open: model.open },
          onEmit: {
            RequestedOpen: () => ContributionHistoryMessage.RequestedOpenReport(),
            RequestedClose: () => ContributionHistoryMessage.RequestedCloseReport(),
            Settled: silent
          },
          view: (dialog) =>
            h.div.class("w-full").children(
              Button(h, { class: "w-full", element: DialogTrigger(h, dialog) }).children("View full report"),
              DialogContent(h, dialog).children(
                DialogHeader(h).children(
                  DialogTitle(h, dialog).children("Contribution report"),
                  DialogDescription(h, dialog).children("Six months of contributions to your savings plan.")
                ),
                Table(h).children(
                  TableHeader(h).children(
                    TableRow(h).children(TableHead(h).children("Month"), TableHead(h, { class: "text-end tabular-nums" }).children("Contribution"))
                  ),
                  TableBody(h).children(
                    contributions.map(({ month, amount }) =>
                      TableRow(h).key(month).children(
                        TableCell(h).children(month),
                        TableCell(h, { class: "text-end tabular-nums" }).children(currency.format(amount))
                      )
                    )
                  )
                )
              )
            )
        })
      )
    )
})

const netRoyalties = 1248.75
const processingFee = 37.46
const claimable = currency.format(netRoyalties - processingFee)

const ledgerRow = "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"

export const ClaimableBalance = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardHeader(h).children(
      CardDescription(h).children("Claimable Balance"),
      CardTitle(h, { class: "!text-[2rem] tabular-nums" }).children(claimable),
      h.div.children(
        Badge(h, { variant: "outline" }).children(h.span.class("bg-muted-foreground size-1.5 rounded-full"), "Pending setup")
      )
    ),
    CardContent(h).children(
      Item(h, { variant: "muted", size: "sm" }).children(
        h.dl.class("text-muted-foreground grid w-full gap-3 text-sm").children(
          h.div.class(ledgerRow).children(h.dt("Net royalties"), h.dd.class("whitespace-nowrap tabular-nums").children(currency.format(netRoyalties))),
          h.div.class(ledgerRow).children(h.dt("Processing fee"), h.dd.class("whitespace-nowrap tabular-nums").children(currency.format(-processingFee))),
          h.div.children(
            Separator(h, { class: "mb-3" }),
            h.div.class(ledgerRow).children(
              h.dt("Ready to claim"),
              h.dd.class("whitespace-nowrap tabular-nums").children(h.strong(`${claimable} USD`))
            )
          )
        )
      )
    ),
    CardFooter(h).children(
      CardDescription(h).children("Connect a bank account to receive eligible balances on the 15th of each month.")
    )
  )

const holdings = [
  { name: "Vanguard", shares: 450, amount: 1842.1 },
  { name: "S&P 500 VOO", shares: 112, amount: 928.4 },
  { name: "Apple AAPL", shares: 85, amount: 340 }
]

export const DividendIncome = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardHeader(h).children(CardTitle(h).children("Q2 Dividend Income"), CardDescription(h).children("Quarterly payouts across your portfolio.")),
    CardContent(h).children(
      ItemGroup(h, { class: "grid gap-3" }).attr("role", "list").children(
        holdings.map((holding) =>
          Item(h, { variant: "muted", size: "sm" }).key(holding.name).attr("role", "listitem").children(
            ItemContent(h).children(ItemTitle(h).children(holding.name), ItemDescription(h).children(`${holding.shares} shares`)),
            h.span.class("whitespace-nowrap tabular-nums").children(currency.format(holding.amount))
          )
        )
      )
    )
  )

const initialGoal = { name: "", amount: "15000", date: "2027-12-31" }

const NewMilestoneMessage = UiSchema.TaggedEnum({
  UpdatedName: { value: Schema.String },
  UpdatedAmount: { value: Schema.String },
  UpdatedDate: { value: Schema.String },
  SubmittedGoal: {},
  ClickedReset: {}
})

export const NewMilestone = Html.component({
  name: "NewMilestone",
  model: Schema.Struct({ name: Schema.String, amount: Schema.String, date: Schema.String, summary: Schema.String }),
  message: NewMilestoneMessage
}).make({
  init: () => ({ ...initialGoal, summary: "" }),
  update: {
    UpdatedName: ($, { value }) => $.evolve({ name: value }),
    UpdatedAmount: ($, { value }) => $.evolve({ amount: value }),
    UpdatedDate: ($, { value }) => $.evolve({ date: value }),
    SubmittedGoal: ($) =>
      $.model.name.trim() === ""
        ? $.model
        : $.evolve({ summary: `${$.model.name.trim()}: ${currency.format(Number($.model.amount))} by ${$.model.date}.` }),
    ClickedReset: ($) => $.evolve({ ...initialGoal, summary: "" })
  },
  view: (h, model) =>
    h.form.on("submit", () => NewMilestoneMessage.SubmittedGoal(), { preventDefault: true }).children(
      Card(h).children(
        CardHeader(h).children(CardTitle(h).children("Set a new milestone"), CardDescription(h).children("Set a target to keep your savings on track.")),
        CardContent(h).children(
          FieldGroup(h, { class: "gap-4 [&_[data-slot=input]]:min-w-0" }).children(
            Field(h).children(
              FieldLabel(h).attr("for", "home-goal-name").children("Goal name"),
              Input(h, { props: { value: model.name }, onUpdate: ({ value }) => NewMilestoneMessage.UpdatedName({ value }) }).attrs({
                id: "home-goal-name",
                placeholder: "e.g. New car",
                required: "",
                pattern: ".*\\S.*"
              })
            ),
            h.div.class("grid grid-cols-2 gap-3").children(
              Field(h).children(
                FieldLabel(h).attr("for", "home-goal-amount").children("Target amount"),
                Input(h, { props: { value: model.amount }, onUpdate: ({ value }) => NewMilestoneMessage.UpdatedAmount({ value }) }).attrs({
                  id: "home-goal-amount",
                  type: "number",
                  min: "1",
                  required: ""
                })
              ),
              Field(h).children(
                FieldLabel(h).attr("for", "home-goal-date").children("Target date"),
                Input(h, { props: { value: model.date }, onUpdate: ({ value }) => NewMilestoneMessage.UpdatedDate({ value }) }).attrs({
                  id: "home-goal-date",
                  type: "date",
                  required: ""
                })
              )
            )
          )
        ),
        CardFooter(h, { class: "grid gap-2" }).children(
          Button(h, { onPress: NewMilestoneMessage.SubmittedGoal() }).children("Create goal"),
          Button(h, { variant: "outline", onPress: NewMilestoneMessage.ClickedReset() }).children("Reset"),
          h.p.class("text-sm empty:hidden").attr("role", "status").children(model.summary)
        )
      )
    )
})

const initialPayout = 2500
const maximumPayout = 10_000

const PayoutThresholdMessage = UiSchema.TaggedEnum({ UpdatedAmount: { value: Schema.String } })

export const PayoutThreshold = Html.component({
  name: "PayoutThreshold",
  model: Schema.Struct({ amount: Schema.String }),
  message: PayoutThresholdMessage
}).make({
  init: () => ({ amount: String(initialPayout) }),
  update: { UpdatedAmount: ($, { value }) => $.evolve({ amount: value }) },
  view: (h, model) => {
    const amount = Math.min(maximumPayout, Math.max(0, Number(model.amount) || 0))
    return Card(h).children(
      CardHeader(h).children(CardTitle(h).children("Payout Threshold"), CardDescription(h).children("Choose the balance that triggers a payout.")),
      CardContent(h, { class: "grid gap-3" }).children(
        Field(h).children(
          FieldLabel(h).attr("for", "home-payout-threshold").children("Minimum payout"),
          Input(h, { props: { value: model.amount }, onUpdate: ({ value }) => PayoutThresholdMessage.UpdatedAmount({ value }) }).attrs({
            id: "home-payout-threshold",
            type: "number",
            min: "0",
            max: String(maximumPayout)
          })
        ),
        Progress(h, {
          key: "payout",
          props: { value: (amount / maximumPayout) * 100 },
          attrs: { "aria-label": "Payout threshold", "aria-valuetext": currency.format(amount) }
        }),
        h.div.class("text-muted-foreground flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm").children(
          h.span("$0"),
          h.span(currency.format(maximumPayout))
        )
      )
    )
  }
})
