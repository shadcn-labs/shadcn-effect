import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/registry/new-york/ui/sheet"

const SheetDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenProfile: {},
  RequestedCloseProfile: {},
  UpdatedName: { value: Schema.String },
  UpdatedUsername: { value: Schema.String },
  ClickedSave: {}
})

export const SheetDemo = Html.component({
  name: "SheetDemo",
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String, username: Schema.String }),
  message: SheetDemoMessage
}).make({
  init: () => ({ open: false, name: "Pedro Duarte", username: "@peduarte" }),
  update: {
    RequestedOpenProfile: ($) => $.evolve({ open: true }),
    RequestedCloseProfile: ($) => $.evolve({ open: false }),
    UpdatedName: ($, { value }) => $.evolve({ name: value }),
    UpdatedUsername: ($, { value }) => $.evolve({ username: value }),
    ClickedSave: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Sheet(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => SheetDemoMessage.RequestedOpenProfile(),
        RequestedClose: () => SheetDemoMessage.RequestedCloseProfile(),
        Settled: () => undefined
      },
      view: (sheet) =>
        h.div(
          Button(h, { variant: "outline", element: SheetTrigger(h, sheet) }).children("Open"),
          SheetContent(h, sheet).children(
            SheetHeader(h).children(
              SheetTitle(h, sheet).children("Edit profile"),
              SheetDescription(h, sheet).children("Make changes to your profile here. Click save when you're done.")
            ),
            h.div.class("grid flex-1 auto-rows-min gap-6 px-4").children(
              h.div.class("grid gap-3").children(
                Label(h).attr("for", "sheet-demo-name").children("Name"),
                Input(h, {
                  props: { value: model.name },
                  onUpdate: ({ value }) => SheetDemoMessage.UpdatedName({ value })
                }).attr("id", "sheet-demo-name")
              ),
              h.div.class("grid gap-3").children(
                Label(h).attr("for", "sheet-demo-username").children("Username"),
                Input(h, {
                  props: { value: model.username },
                  onUpdate: ({ value }) => SheetDemoMessage.UpdatedUsername({ value })
                }).attr("id", "sheet-demo-username")
              )
            ),
            SheetFooter(h).children(
              Button(h, { onPress: SheetDemoMessage.ClickedSave() }).children("Save changes"),
              Button(h, { variant: "outline", element: SheetClose(h, sheet) }).children("Close")
            )
          )
        )
    })
})
