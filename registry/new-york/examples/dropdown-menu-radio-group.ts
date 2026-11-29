import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup as RadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"

const positions = [
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "right", label: "Right" }
]

const DropdownMenuRadioGroupMessage = UiSchema.TaggedEnum({
  RequestedOpenPositionMenu: {},
  RequestedClosePositionMenu: {},
  PickedPanelPosition: { value: Schema.String }
})

export const DropdownMenuRadioGroup = Html.component({
  name: "DropdownMenuRadioGroup",
  model: Schema.Struct({ open: Schema.Boolean, position: Schema.String }),
  message: DropdownMenuRadioGroupMessage
}).make({
  init: () => ({ open: false, position: "bottom" }),
  update: {
    RequestedOpenPositionMenu: ($) => $.evolve({ open: true }),
    RequestedClosePositionMenu: ($) => $.evolve({ open: false }),
    PickedPanelPosition: ($, { value }) => $.evolve({ position: value })
  },
  view: (h, model) =>
    DropdownMenu(h, {
      props: {
        open: model.open,
        sideOffset: 4,
        items: positions.map((position) => ({ ...position, checked: position.value === model.position }))
      },
      onEmit: {
        RequestedOpen: () => DropdownMenuRadioGroupMessage.RequestedOpenPositionMenu(),
        RequestedClose: () => DropdownMenuRadioGroupMessage.RequestedClosePositionMenu(),
        Picked: ({ value }) => DropdownMenuRadioGroupMessage.PickedPanelPosition({ value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div(
          Button(h, { variant: "outline", element: DropdownMenuTrigger(h, menu) }).children("Open"),
          DropdownMenuContent(h, menu, { class: "w-56" }).children(
            DropdownMenuLabel(h, menu).children("Panel Position"),
            DropdownMenuSeparator(h, menu),
            RadioGroup(h, menu).children(
              positions.map(({ label, value }) => DropdownMenuRadioItem(h, menu, { value }).children(label))
            )
          )
        )
    })
})
