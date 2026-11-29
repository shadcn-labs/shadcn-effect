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

const DialogDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenProfile: {},
  RequestedCloseProfile: {},
  UpdatedName: { value: Schema.String },
  UpdatedUsername: { value: Schema.String }
})

export const DialogDemo = Html.component({
  name: "DialogDemo",
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String, username: Schema.String }),
  message: DialogDemoMessage
}).make({
  init: () => ({ open: false, name: "Pedro Duarte", username: "@peduarte" }),
  update: {
    RequestedOpenProfile: ($) => $.evolve({ open: true }),
    RequestedCloseProfile: ($) => $.evolve({ open: false }),
    UpdatedName: ($, { value }) => $.evolve({ name: value }),
    UpdatedUsername: ($, { value }) => $.evolve({ username: value })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => DialogDemoMessage.RequestedOpenProfile(),
        RequestedClose: () => DialogDemoMessage.RequestedCloseProfile(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div(
          Button(h, { variant: "outline", element: DialogTrigger(h, dialog) }).children("Open Dialog"),
          DialogContent(h, dialog, { class: "sm:max-w-[425px]" }).children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("Edit profile"),
              DialogDescription(h, dialog).children(
                "Make changes to your profile here. Click save when you're done."
              )
            ),
            h.div.class("grid gap-4").children(
              h.div.class("grid gap-3").children(
                Label(h).attr("for", "name-1").children("Name"),
                Input(h, {
                  props: { value: model.name },
                  onUpdate: ({ value }) => DialogDemoMessage.UpdatedName({ value })
                }).attr("id", "name-1")
              ),
              h.div.class("grid gap-3").children(
                Label(h).attr("for", "username-1").children("Username"),
                Input(h, {
                  props: { value: model.username },
                  onUpdate: ({ value }) => DialogDemoMessage.UpdatedUsername({ value })
                }).attr("id", "username-1")
              )
            ),
            DialogFooter(h).children(
              Button(h, { variant: "outline", element: DialogClose(h, dialog) }).children("Cancel"),
              Button(h, { onPress: DialogDemoMessage.RequestedCloseProfile() }).children("Save changes")
            )
          )
        )
    })
})
