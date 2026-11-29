import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/registry/new-york/ui/alert-dialog"
import { Button } from "@/registry/new-york/ui/button"
import { Trash2Icon } from "@/registry/new-york/lib/icons"

const AlertDialogDestructiveMessage = UiSchema.TaggedEnum({
  RequestedOpenDeleteChat: {},
  RequestedCloseDeleteChat: {},
  ClickedDelete: {}
})

export const AlertDialogDestructive = Html.component({
  name: "AlertDialogDestructive",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: AlertDialogDestructiveMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenDeleteChat: ($) => $.evolve({ open: true }),
    RequestedCloseDeleteChat: ($) => $.evolve({ open: false }),
    ClickedDelete: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    AlertDialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => AlertDialogDestructiveMessage.RequestedOpenDeleteChat(),
        RequestedClose: () => AlertDialogDestructiveMessage.RequestedCloseDeleteChat(),
        Settled: () => undefined
      },
      view: (alertDialog) =>
        h.div(
          Button(h, { variant: "destructive", element: AlertDialogTrigger(h, alertDialog) }).children("Delete Chat"),
          AlertDialogContent(h, alertDialog, { size: "sm" }).children(
            AlertDialogHeader(h).children(
              AlertDialogMedia(h, { class: "bg-destructive/10 text-destructive dark:bg-destructive/20" }).children(
                Icon(h, Trash2Icon, { class: "size-8" })
              ),
              AlertDialogTitle(h, alertDialog).children("Delete chat?"),
              AlertDialogDescription(h, alertDialog).children(
                "This will permanently delete this chat conversation. View Settings to delete any memories saved during this chat."
              )
            ),
            AlertDialogFooter(h).children(
              AlertDialogCancel(h, alertDialog).children("Cancel"),
              AlertDialogAction(h, {
                variant: "destructive",
                onPress: AlertDialogDestructiveMessage.ClickedDelete()
              }).children("Delete")
            )
          )
        )
    })
})
