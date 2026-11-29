import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/registry/new-york/ui/sheet"

const SheetSideName = Schema.Literals(["top", "right", "bottom", "left"])

const sides = SheetSideName.literals

const SheetSideMessage = UiSchema.TaggedEnum({
  RequestedOpenSheet: { side: SheetSideName },
  RequestedCloseSheet: {},
  UpdatedName: { value: Schema.String },
  UpdatedUsername: { value: Schema.String },
  ClickedSave: {}
})

export const SheetSide = Html.component({
  name: "SheetSide",
  model: Schema.Struct({ open: Schema.NullOr(SheetSideName), name: Schema.String, username: Schema.String }),
  message: SheetSideMessage
}).make({
  init: () => ({ open: null, name: "Pedro Duarte", username: "@peduarte" }),
  update: {
    RequestedOpenSheet: ($, { side }) => $.evolve({ open: side }),
    RequestedCloseSheet: ($) => $.evolve({ open: null }),
    UpdatedName: ($, { value }) => $.evolve({ name: value }),
    UpdatedUsername: ($, { value }) => $.evolve({ username: value }),
    ClickedSave: ($) => $.evolve({ open: null })
  },
  view: (h, model) =>
    h.div.class("grid grid-cols-2 gap-2").children(
      sides.map((side) =>
        Sheet(h, {
          key: side,
          props: { open: model.open === side },
          onEmit: {
            RequestedOpen: () => SheetSideMessage.RequestedOpenSheet({ side }),
            RequestedClose: () => SheetSideMessage.RequestedCloseSheet(),
            Settled: () => undefined
          },
          view: (sheet) =>
            h.div.class("contents").children(
              Button(h, { variant: "outline", element: SheetTrigger(h, sheet) }).children(side),
              SheetContent(h, sheet, { side }).children(
                SheetHeader(h).children(
                  SheetTitle(h, sheet).children("Edit profile"),
                  SheetDescription(h, sheet).children(
                    "Make changes to your profile here. Click save when you're done."
                  )
                ),
                h.div.class("grid gap-4 py-4").children(
                  h.div.class("grid grid-cols-4 items-center gap-4").children(
                    Label(h, { class: "justify-end" }).attr("for", `sheet-${side}-name`).children("Name"),
                    Input(h, {
                      class: "col-span-3",
                      props: { value: model.name },
                      onUpdate: ({ value }) => SheetSideMessage.UpdatedName({ value })
                    }).attr("id", `sheet-${side}-name`)
                  ),
                  h.div.class("grid grid-cols-4 items-center gap-4").children(
                    Label(h, { class: "justify-end" }).attr("for", `sheet-${side}-username`).children("Username"),
                    Input(h, {
                      class: "col-span-3",
                      props: { value: model.username },
                      onUpdate: ({ value }) => SheetSideMessage.UpdatedUsername({ value })
                    }).attr("id", `sheet-${side}-username`)
                  )
                ),
                SheetFooter(h).children(
                  Button(h, { onPress: SheetSideMessage.ClickedSave() }).children("Save changes")
                )
              )
            )
        })
      )
    )
})
