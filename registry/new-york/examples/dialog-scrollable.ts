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

const DialogScrollableMessage = UiSchema.TaggedEnum({
  RequestedOpenTerms: {},
  RequestedCloseTerms: {}
})

const paragraphs = Array.from({ length: 10 }, (_, index) => index)

export const DialogScrollable = Html.component({
  name: "DialogScrollable",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: DialogScrollableMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenTerms: ($) => $.evolve({ open: true }),
    RequestedCloseTerms: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => DialogScrollableMessage.RequestedOpenTerms(),
        RequestedClose: () => DialogScrollableMessage.RequestedCloseTerms(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div(
          Button(h, { variant: "outline", element: DialogTrigger(h, dialog) }).children("Scrollable Content"),
          DialogContent(h, dialog, { class: "max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto]" })
            .children(
              DialogHeader(h).children(
                DialogTitle(h, dialog).children("Scrollable Content"),
                DialogDescription(h, dialog).children("This is a dialog with scrollable content.")
              ),
              h.div.class("-mx-6 max-h-[50vh] overflow-y-auto px-6").children(
                paragraphs.map((index) =>
                  h.p.key(String(index)).class("mb-4 text-sm leading-normal").children(
                    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
                  )
                )
              ),
              DialogFooter(h).children(
                Button(h, { variant: "outline", element: DialogClose(h, dialog) }).children("Close")
              )
            )
        )
    })
})
