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

const DialogNestedMessage = UiSchema.TaggedEnum({
  RequestedOpenNotifications: {},
  RequestedCloseNotifications: {},
  RequestedOpenCustomize: {},
  RequestedCloseCustomize: {}
})

// The outer dialog shrinks back while the one inside it is open.
const nestedClass =
  "data-[nested-dialog-open]:scale-[calc(1-0.05*var(--nested-dialogs))] data-[nested-dialog-open]:after:absolute data-[nested-dialog-open]:after:inset-0 data-[nested-dialog-open]:after:rounded-[inherit] data-[nested-dialog-open]:after:bg-black/5"

export const DialogNested = Html.component({
  name: "DialogNested",
  model: Schema.Struct({ notifications: Schema.Boolean, customize: Schema.Boolean }),
  message: DialogNestedMessage
}).make({
  init: () => ({ notifications: false, customize: false }),
  update: {
    RequestedOpenNotifications: ($) => $.evolve({ notifications: true }),
    RequestedCloseNotifications: ($) => $.evolve({ notifications: false, customize: false }),
    RequestedOpenCustomize: ($) => $.evolve({ customize: true }),
    RequestedCloseCustomize: ($) => $.evolve({ customize: false })
  },
  view: (h, model) =>
    Dialog(h, {
      key: "notifications",
      props: { open: model.notifications },
      onEmit: {
        RequestedOpen: () => DialogNestedMessage.RequestedOpenNotifications(),
        RequestedClose: () => DialogNestedMessage.RequestedCloseNotifications(),
        Settled: () => undefined
      },
      view: (outerDialog) =>
        h.div(
          Button(h, { variant: "outline", element: DialogTrigger(h, outerDialog) }).children("Notifications"),
          DialogContent(h, outerDialog, { class: nestedClass }).children(
            DialogHeader(h).children(
              DialogTitle(h, outerDialog).children("Notifications"),
              DialogDescription(h, outerDialog).children("Review your notifications.")
            ),
            h.div.class("text-sm").children("You are all caught up. Good job!"),
            DialogFooter(h).children(
              Dialog(h, {
                key: "customize",
                props: { open: model.customize },
                onEmit: {
                  RequestedOpen: () => DialogNestedMessage.RequestedOpenCustomize(),
                  RequestedClose: () => DialogNestedMessage.RequestedCloseCustomize(),
                  Settled: () => undefined
                },
                view: (innerDialog) =>
                  h.div(
                    Button(h, { variant: "outline", element: DialogTrigger(h, innerDialog) }).children("Customize"),
                    DialogContent(h, innerDialog, { class: "sm:max-w-md" }).children(
                      DialogHeader(h).children(
                        DialogTitle(h, innerDialog).children("Customize notifications"),
                        DialogDescription(h, innerDialog).children(
                          "Escape and a press outside close this dialog first."
                        )
                      ),
                      DialogFooter(h).children(
                        Button(h, { element: DialogClose(h, innerDialog) }).children("Done")
                      )
                    )
                  )
              }),
              Button(h, { element: DialogClose(h, outerDialog) }).children("Close")
            )
          )
        )
    })
})
