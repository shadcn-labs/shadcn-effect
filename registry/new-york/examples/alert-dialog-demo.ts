import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/registry/new-york/ui/alert-dialog"
import { Button } from "@/registry/new-york/ui/button"

const AlertDialogDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenConfirm: {},
  RequestedCloseConfirm: {},
  ClickedContinue: {}
})

export const AlertDialogDemo = Html.component({
  name: "AlertDialogDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: AlertDialogDemoMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenConfirm: ($) => $.evolve({ open: true }),
    RequestedCloseConfirm: ($) => $.evolve({ open: false }),
    ClickedContinue: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    AlertDialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => AlertDialogDemoMessage.RequestedOpenConfirm(),
        RequestedClose: () => AlertDialogDemoMessage.RequestedCloseConfirm(),
        Settled: () => undefined
      },
      view: (alertDialog) =>
        h.div(
          Button(h, { variant: "outline", element: AlertDialogTrigger(h, alertDialog) }).children("Show Dialog"),
          AlertDialogContent(h, alertDialog).children(
            AlertDialogHeader(h).children(
              AlertDialogTitle(h, alertDialog).children("Are you absolutely sure?"),
              AlertDialogDescription(h, alertDialog).children(
                "This action cannot be undone. This will permanently delete your account and remove your data from our servers."
              )
            ),
            AlertDialogFooter(h).children(
              AlertDialogCancel(h, alertDialog).children("Cancel"),
              AlertDialogAction(h, { onPress: AlertDialogDemoMessage.ClickedContinue() }).children("Continue")
            )
          )
        )
    })
})
