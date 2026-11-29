import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { ArrowUpRightIcon } from "@/registry/new-york/lib/icons"

export const ButtonSize = Html.component({
  name: "ButtonSize",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-start gap-8 sm:flex-row").children(
      (["sm", "default", "lg"] as const).map((size) =>
        h.div.key(size).class("flex items-start gap-2").children(
          Button(h, { variant: "outline", size }).children(size === "sm" ? "Small" : size === "lg" ? "Large" : "Default"),
          Button(h, { variant: "outline", size: size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon" })
            .attr("aria-label", "Submit")
            .children(Icon(h, ArrowUpRightIcon))
        )
      )
    )
})
