import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"

const DropdownMenuCheckboxesMessage = UiSchema.TaggedEnum({
  RequestedOpenAppearanceMenu: {},
  RequestedCloseAppearanceMenu: {},
  PickedAppearanceOption: { value: Schema.String, checked: Schema.Boolean }
})

export const DropdownMenuCheckboxes = Html.component({
  name: "DropdownMenuCheckboxes",
  model: Schema.Struct({
    open: Schema.Boolean,
    statusBar: Schema.Boolean,
    activityBar: Schema.Boolean,
    panel: Schema.Boolean
  }),
  message: DropdownMenuCheckboxesMessage
}).make({
  init: () => ({ open: false, statusBar: true, activityBar: false, panel: false }),
  update: {
    RequestedOpenAppearanceMenu: ($) => $.evolve({ open: true }),
    RequestedCloseAppearanceMenu: ($) => $.evolve({ open: false }),
    PickedAppearanceOption: ($, { checked, value }) =>
      value === "status-bar"
        ? $.evolve({ statusBar: checked })
        : value === "activity-bar"
        ? $.evolve({ activityBar: checked })
        : $.evolve({ panel: checked })
  },
  view: (h, model) =>
    DropdownMenu(h, {
      props: {
        open: model.open,
        sideOffset: 4,
        items: [
          { value: "status-bar", label: "Status Bar", checked: model.statusBar },
          { value: "activity-bar", label: "Activity Bar", checked: model.activityBar, disabled: true },
          { value: "panel", label: "Panel", checked: model.panel }
        ]
      },
      onEmit: {
        RequestedOpen: () => DropdownMenuCheckboxesMessage.RequestedOpenAppearanceMenu(),
        RequestedClose: () => DropdownMenuCheckboxesMessage.RequestedCloseAppearanceMenu(),
        Picked: ({ checked, value }) =>
          DropdownMenuCheckboxesMessage.PickedAppearanceOption({ value, checked: checked === true }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div(
          Button(h, { variant: "outline", element: DropdownMenuTrigger(h, menu) }).children("Open"),
          DropdownMenuContent(h, menu, { class: "w-56" }).children(
            DropdownMenuLabel(h, menu).children("Appearance"),
            DropdownMenuSeparator(h, menu),
            DropdownMenuCheckboxItem(h, menu, { value: "status-bar" }).children("Status Bar"),
            DropdownMenuCheckboxItem(h, menu, { value: "activity-bar" }).children("Activity Bar"),
            DropdownMenuCheckboxItem(h, menu, { value: "panel" }).children("Panel")
          )
        )
    })
})
