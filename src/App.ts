import { Head } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Schema } from "effect"
import { SiteFooter, SiteHeader } from "#site/components/SiteHeader"
import { DesignProvider } from "#site/design/DesignProvider"
import { ComponentPage } from "#site/pages/docs/components/ComponentPage"
import { ComponentsPage } from "#site/pages/docs/components/ComponentsPage"
import { DocPage } from "#site/pages/docs/DocPage"
import { HomePage } from "#site/pages/HomePage"
import { SponsorsPage } from "#site/pages/SponsorsPage"
import { AppRoute } from "#site/routes"

/**
 * The site. Every page is prerendered and every link loads a page, so the
 * route comes in through props and never changes. The `DesignProvider`
 * around every page holds the design system the reader picked.
 */
export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.titleTemplate((title) => `${title} - shadcn-effect`), HtmlHead.lang("en")],
  view: (h) => {
    const route = h.props.route
    const page = AppRoute.match(route, {
      Home: () => HomePage(h, {}),
      Components: (route) => ComponentsPage(h, { props: { route } }),
      Component: (route) => ComponentPage(h, { key: route.params.name, props: { route, name: route.params.name } }),
      Doc: (route) => DocPage(h, { key: route.params.slug, props: { route, slug: route.params.slug } }),
      Sponsors: () => SponsorsPage(h, {}),
      NotFound: () =>
        h.main.class("flex flex-1 flex-col items-center justify-center gap-2 py-24").children(
          h.h1.class("text-2xl font-semibold").children("404"),
          h.p.class("text-muted-foreground").children("This page could not be found.")
        )
    })
    return DesignProvider(h, {
      view: () => h.div.class("bg-background relative flex min-h-svh flex-col").children(SiteHeader(h, route), page, SiteFooter(h))
    })
  }
})
