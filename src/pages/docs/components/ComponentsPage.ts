import { Head } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { DocsLayout } from "#site/components/DocsLayout"
import { items } from "#site/registry"
import { AppRoute } from "#site/routes"

/** Every component, as a grid of links. */
export const ComponentsPage = Html.component({
  name: "ComponentsPage",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.title("Components")],
  view: (h) =>
    DocsLayout(h, {
      route: h.props.route,
      toc: [],
      children: [
        h.div.class("mb-8 flex flex-col gap-2").children(
          h.h1.class("scroll-m-20 text-3xl font-semibold tracking-tight").children("Components"),
          h.p.class("text-muted-foreground text-base").children(
            `${items.length} components, each a file you copy into your project, styled with Tailwind CSS on @effect/ui-kit.`
          )
        ),
        h.div.class("grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3").children(
          items.map((item) =>
            h.a
              .key(item.name)
              .class("hover:text-foreground text-foreground/80 py-1.5 text-[15px] underline-offset-4 hover:underline")
              .attr("href", AppRoute.print(AppRoute.Component({ params: { name: item.name } })))
              .children(item.title)
          )
        )
      ]
    })
})
