import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"

const DialogCloseButtonMessage = UiSchema.TaggedEnum({
  RequestedOpenShare: {},
  RequestedCloseShare: {}
})

export const DialogCloseButton = Html.component({
  name: "DialogCloseButton",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: DialogCloseButtonMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenShare: ($) => $.evolve({ open: true }),
    RequestedCloseShare: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => DialogCloseButtonMessage.RequestedOpenShare(),
        RequestedClose: () => DialogCloseButtonMessage.RequestedCloseShare(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div(
          Button(h, { variant: "outline", element: DialogTrigger(h, dialog) }).children("Share"),
          DialogContent(h, dialog, { class: "sm:max-w-md" }).children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("Share link"),
              DialogDescription(h, dialog).children("Anyone who has this link will be able to view this.")
            ),
            h.div.class("flex items-center gap-2").children(
              h.div.class("grid flex-1 gap-2").children(
                Label(h, { class: "sr-only" }).attr("for", "link").children("Link"),
                Input(h, { props: { value: "https://ui.shadcn.com/docs/installation" } }).attrs({
                  id: "link",
                  readonly: ""
                })
              )
            ),
            DialogFooter(h, { class: "sm:justify-start" }).children(
              Button(h, { variant: "secondary", element: DialogClose(h, dialog) }).children("Close")
            )
          )
        )
    })
})
