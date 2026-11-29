import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { ButtonGroup } from "@/registry/new-york/ui/button-group"
import { ArrowLeftIcon, ArrowRightIcon } from "@/registry/new-york/lib/icons"

export const ButtonGroupNested = Html.component({
  name: "ButtonGroupNested",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ButtonGroup(h).children(
      ButtonGroup(h).children(
        ["1", "2", "3", "4", "5"].map((page) =>
          Button(h, { variant: "outline", size: "sm" }).key(page).children(page)
        )
      ),
      ButtonGroup(h).children(
        Button(h, { variant: "outline", size: "icon-sm" }).attr("aria-label", "Previous").children(Icon(h, ArrowLeftIcon)),
        Button(h, { variant: "outline", size: "icon-sm" }).attr("aria-label", "Next").children(Icon(h, ArrowRightIcon))
      )
    )
})
