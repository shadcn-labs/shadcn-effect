import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Alert, AlertDescription, AlertTitle } from "@/registry/new-york/ui/alert"
import { CircleAlertIcon, CircleCheckIcon, PopcornIcon } from "@/registry/new-york/lib/icons"

export const AlertDemo = Html.component({
  name: "AlertDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("grid w-full max-w-xl items-start gap-4").children(
      Alert(h).children(
        Icon(h, CircleCheckIcon),
        AlertTitle(h).children("Success! Your changes have been saved"),
        AlertDescription(h).children("This is an alert with icon, title and description.")
      ),
      Alert(h).children(
        Icon(h, PopcornIcon),
        AlertTitle(h).children("This Alert has a title and an icon. No description.")
      ),
      Alert(h, { variant: "destructive" }).children(
        Icon(h, CircleAlertIcon),
        AlertTitle(h).children("Unable to process your payment."),
        AlertDescription(h).children(
          h.p.children("Please verify your billing information and try again."),
          h.ul.class("list-inside list-disc text-sm").children(
            h.li.children("Check your card details"),
            h.li.children("Ensure sufficient funds"),
            h.li.children("Verify billing address")
          )
        )
      )
    )
})
