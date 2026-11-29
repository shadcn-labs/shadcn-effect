import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { ButtonGroup } from "@/registry/new-york/ui/button-group"
import { PlusIcon } from "@/registry/new-york/lib/icons"

const sizes = [
  { size: "sm", icon: "icon-sm", label: "Small" },
  { size: "default", icon: "icon", label: "Default" },
  { size: "lg", icon: "icon-lg", label: "Large" }
] as const

export const ButtonGroupSize = Html.component({
  name: "ButtonGroupSize",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-start gap-8").children(
      sizes.map(({ icon, label, size }) =>
        ButtonGroup(h).key(size).children(
          Button(h, { variant: "outline", size }).children(label),
          Button(h, { variant: "outline", size }).children("Button"),
          Button(h, { variant: "outline", size }).children("Group"),
          Button(h, { variant: "outline", size: icon }).attr("aria-label", "Add").children(Icon(h, PlusIcon))
        )
      )
    )
})
