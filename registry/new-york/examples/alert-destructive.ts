import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Alert, AlertDescription, AlertTitle } from "@/registry/new-york/ui/alert"
import { CircleAlertIcon } from "@/registry/new-york/lib/icons"

export const AlertDestructive = Html.component({
  name: "AlertDestructive",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Alert(h, { variant: "destructive" }).children(
      Icon(h, CircleAlertIcon),
      AlertTitle(h).children("Error"),
      AlertDescription(h).children("Your session has expired. Please log in again.")
    )
})
