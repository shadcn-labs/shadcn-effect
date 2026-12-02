import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { DocsLayout } from "#site/components/DocsLayout"
import { items } from "#site/registry"
import { AppRoute } from "#site/routes"
import { STATIC_PAGES } from "#site/seo/config"
import { docsBreadcrumbs, pageHead } from "#site/seo/head"

/** Every component, as a grid of links. */
export const ComponentsPage = Html.component({
  name: "ComponentsPage",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [...pageHead(STATIC_PAGES.components), docsBreadcrumbs(STATIC_PAGES.components.title, STATIC_PAGES.components.path)],
  view: (h) =>
    DocsLayout(h, {
      route: h.props.route,
      title: "Components",
      description: STATIC_PAGES.components.description,
      toc: [],
      children: [h.div.class("grid gap-4 sm:grid-cols-2 sm:gap-x-12 md:grid-cols-3").children(
          items.map((item) =>
            h.a
              .key(item.name)
              .class("text-lg font-medium underline-offset-4 hover:underline md:text-base")
              .attr("href", AppRoute.print(AppRoute.Component({ params: { name: item.name } })))
              .children(item.title)
          )
        )]
    })
})
