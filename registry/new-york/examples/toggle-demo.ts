import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Toggle } from "@/registry/new-york/ui/toggle"
import { BookmarkIcon } from "@/registry/new-york/lib/icons"

const ToggleDemoMessage = UiSchema.TaggedEnum({ ToggledBookmark: { pressed: Schema.Boolean } })

export const ToggleDemo = Html.component({
  name: "ToggleDemo",
  model: Schema.Struct({ bookmarked: Schema.Boolean }),
  message: ToggleDemoMessage
}).make({
  init: () => ({ bookmarked: false }),
  update: {
    ToggledBookmark: ($, { pressed }) => $.evolve({ bookmarked: pressed })
  },
  view: (h, model) =>
    Toggle(h, {
      variant: "outline",
      size: "sm",
      class: "data-[pressed]:bg-transparent data-[pressed]:*:[svg]:fill-blue-500 data-[pressed]:*:[svg]:stroke-blue-500",
      props: { pressed: model.bookmarked },
      onToggle: ({ pressed }) => ToggleDemoMessage.ToggledBookmark({ pressed })
    })
      .attr("aria-label", "Toggle bookmark")
      .children(Icon(h, BookmarkIcon), "Bookmark")
})
