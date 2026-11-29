import { Head } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { itemByName, renderable } from "#site/registry"

/** A block or an example alone on the page, for the Blocks page's iframes. */
export const ViewPage = Html.component({
  name: "ViewPage",
  props: Schema.Struct({ name: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: ({ props }) => [Head.title(itemByName.get(props.name)?.title ?? props.name)],
  view: (h) => {
    const view = renderable(h.props.name)
    return view === undefined
      ? h.p.class("p-6 text-sm").children(`Nothing named ${h.props.name}.`)
      : h.div.attr("data-demo", h.props.name).children(view(h, {}))
  }
})
