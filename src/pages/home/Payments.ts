import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CreditCardIcon, EllipsisIcon } from "@/registry/new-york/lib/icons"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button, buttonVariants } from "@/registry/new-york/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/registry/new-york/ui/field"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/registry/new-york/ui/item"
import { Switch } from "@/registry/new-york/ui/switch"
import { silent } from "./shared"

const methods = [
  { brand: "Visa", lastFour: "4242" },
  { brand: "Mastercard", lastFour: "5100" },
  { brand: "Amex", lastFour: "3005" }
]

const PaymentMethodsMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  PickedDefault: { value: Schema.String }
})

export const PaymentMethods = Html.component({
  name: "PaymentMethods",
  model: Schema.Struct({ open: Schema.Boolean, defaultMethod: Schema.String }),
  message: PaymentMethodsMessage
}).make({
  init: () => ({ open: false, defaultMethod: methods[0]!.lastFour }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    PickedDefault: ($, { value }) => $.evolve({ defaultMethod: value, open: false })
  },
  view: (h, model) =>
    Card(h).children(
      CardHeader(h).children(
        CardTitle(h).children("Payment methods"),
        CardDescription(h).children("Manage your saved cards."),
        CardAction(h).children(
          DropdownMenu(h, {
            props: {
              open: model.open,
              align: "end",
              items: methods.map(({ brand, lastFour }) => ({
                value: lastFour,
                label: `${brand} ending in ${lastFour}`,
                checked: lastFour === model.defaultMethod
              }))
            },
            onEmit: {
              RequestedOpen: () => PaymentMethodsMessage.RequestedOpenMenu(),
              RequestedClose: () => PaymentMethodsMessage.RequestedCloseMenu(),
              Picked: ({ value }) => PaymentMethodsMessage.PickedDefault({ value }),
              Highlighted: silent,
              RequestedQuery: silent,
              Settled: silent
            },
            view: (menu) =>
              h.div.children(
                DropdownMenuTrigger(h, menu, { class: buttonVariants({ variant: "ghost", size: "icon-sm" }) })
                  .attr("aria-label", "Choose a default payment method")
                  .children(Icon(h, EllipsisIcon)),
                DropdownMenuContent(h, menu, { class: "w-56" }).children(
                  DropdownMenuLabel(h, menu).children("Default payment method"),
                  DropdownMenuRadioGroup(h, menu).attr("aria-label", "Default payment method").children(
                    methods.map(({ brand, lastFour }) =>
                      DropdownMenuRadioItem(h, menu, { value: lastFour }).key(lastFour).children(`${brand} ending in ${lastFour}`)
                    )
                  )
                )
              )
          })
        )
      ),
      CardContent(h).children(
        ItemGroup(h, { class: "gap-1.5" }).attr("aria-label", "Saved cards").children(
          methods.map(({ brand, lastFour }) =>
            Item(h, { variant: "muted", size: "sm", class: "flex-nowrap gap-2 p-2.5" }).key(lastFour).attr("role", "listitem").children(
              ItemMedia(h, { variant: "icon", class: "bg-card translate-none self-center" }).children(Icon(h, CreditCardIcon)),
              ItemContent(h, { class: "min-w-0 gap-0.5" }).children(
                ItemTitle(h).children(brand),
                ItemDescription(h, { class: "text-[0.8125rem] leading-[1.4] text-wrap" }).children(`Ending in ${lastFour}`)
              ),
              lastFour === model.defaultMethod ? Badge(h, { variant: "outline", class: "bg-card" }).children("Default") : null
            )
          )
        )
      )
    )
})

const notifications = [
  { id: "transactions", label: "Transaction alerts", description: "Deposits, withdrawals, and transfers.", enabled: true },
  { id: "security", label: "Security alerts", description: "Login attempts and account changes.", enabled: true },
  { id: "goals", label: "Goal milestones", description: "Progress toward your savings goals.", enabled: false },
  { id: "market", label: "Market updates", description: "Portfolio summaries and price alerts.", enabled: false }
]

const NotificationSettingsMessage = UiSchema.TaggedEnum({
  ToggledAlert: { index: Schema.Number, enabled: Schema.Boolean },
  ClickedSave: {}
})

export const NotificationSettings = Html.component({
  name: "NotificationSettings",
  model: Schema.Struct({ saved: Schema.Array(Schema.Boolean), draft: Schema.Array(Schema.Boolean) }),
  message: NotificationSettingsMessage
}).make({
  init: () => {
    const enabled = notifications.map(({ enabled }) => enabled)
    return { saved: enabled, draft: enabled }
  },
  update: {
    ToggledAlert: ($, { index, enabled }) => $.evolve({ draft: $.model.draft.map((value, at) => (at === index ? enabled : value)) }),
    ClickedSave: ($) => $.evolve({ saved: $.model.draft })
  },
  view: (h, model) => {
    const changed = model.draft.some((enabled, index) => enabled !== model.saved[index])
    const activeCount = model.saved.filter(Boolean).length
    return Card(h).children(
      CardHeader(h).children(CardTitle(h).children("Notifications"), CardDescription(h).children("Choose which email and push alerts you receive.")),
      CardContent(h).children(
        FieldGroup(h, { class: "gap-3.5" }).attrs({ role: "group", "aria-label": "Notification preferences" }).children(
          notifications.map((notification, index) =>
            Field(h, { orientation: "horizontal", class: "has-[>[data-slot=field-content]]:items-center" }).key(notification.id).children(
              FieldContent(h, { class: "min-w-0 gap-0.5" }).children(
                FieldLabel(h, { class: "cursor-pointer" }).attr("for", `home-alert-${notification.id}`).children(notification.label),
                FieldDescription(h, { class: "text-[0.8125rem] leading-[1.4] text-wrap" })
                  .attr("id", `home-alert-${notification.id}-description`)
                  .children(notification.description)
              ),
              Switch(h, {
                props: { checked: model.draft[index] ?? false },
                onToggle: ({ checked }) => NotificationSettingsMessage.ToggledAlert({ index, enabled: checked })
              }).attrs({ id: `home-alert-${notification.id}`, "aria-describedby": `home-alert-${notification.id}-description` })
            )
          )
        )
      ),
      CardFooter(h, { class: "justify-between gap-3" }).children(
        h.p.class("text-muted-foreground text-xs").attr("role", "status").children(
          changed ? "Unsaved changes" : `${activeCount} of ${notifications.length} alerts enabled`
        ),
        Button(h, { size: "sm", props: { disabled: !changed }, onPress: NotificationSettingsMessage.ClickedSave() }).children("Save preferences")
      )
    )
  }
})
