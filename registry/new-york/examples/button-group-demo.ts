import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { ButtonGroup } from "@/registry/new-york/ui/button-group"
import { ArrowLeftIcon, MoreHorizontalIcon } from "@/registry/new-york/lib/icons"

export const ButtonGroupDemo = Html.component({
  name: "ButtonGroupDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ButtonGroup(h).children(
      ButtonGroup(h, { class: "hidden sm:flex" }).children(
        Button(h, { variant: "outline", size: "icon" }).attr("aria-label", "Go Back").children(Icon(h, ArrowLeftIcon))
      ),
      ButtonGroup(h).children(
        Button(h, { variant: "outline" }).children("Archive"),
        Button(h, { variant: "outline" }).children("Report")
      ),
      ButtonGroup(h).children(
        Button(h, { variant: "outline" }).children("Snooze"),
        Button(h, { variant: "outline", size: "icon" })
          .attr("aria-label", "More Options")
          .children(Icon(h, MoreHorizontalIcon))
      )
    )
})
