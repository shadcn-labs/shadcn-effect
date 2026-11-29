import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { ButtonGroup } from "@/registry/new-york/ui/button-group"
import { Input } from "@/registry/new-york/ui/input"
import { SearchIcon } from "@/registry/new-york/lib/icons"

const ButtonGroupInputMessage = UiSchema.TaggedEnum({
  UpdatedQuery: { value: Schema.String }
})

export const ButtonGroupInput = Html.component({
  name: "ButtonGroupInput",
  model: Schema.Struct({ query: Schema.String }),
  message: ButtonGroupInputMessage
}).make({
  init: () => ({ query: "" }),
  update: {
    UpdatedQuery: ($, { value }) => $.evolve({ query: value })
  },
  view: (h, model) =>
    ButtonGroup(h).children(
      Input(h, {
        props: { value: model.query },
        onUpdate: ({ value }) => ButtonGroupInputMessage.UpdatedQuery({ value })
      }).attrs({ placeholder: "Search...", "aria-label": "Search" }),
      Button(h, { variant: "outline" }).attr("aria-label", "Search").children(Icon(h, SearchIcon))
    )
})
