import { Head } from "@effect/ui"
import { Html, HtmlHead } from "@effect/ui/html"
import { Schema } from "effect"
import { SiteHeader } from "#site/components/SiteHeader"
import { DesignLoader, DesignProvider } from "#site/design/DesignProvider"
import { BlocksPage } from "#site/pages/BlocksPage"
import { ChartsPage } from "#site/pages/ChartsPage"
import { ColorsPage } from "#site/pages/ColorsPage"
import { CreatePage } from "#site/pages/CreatePage"
import { ComponentPage } from "#site/pages/docs/components/ComponentPage"
import { ComponentsPage } from "#site/pages/docs/components/ComponentsPage"
import { DocPage } from "#site/pages/docs/DocPage"
import { HomePage } from "#site/pages/HomePage"
import { ThemesPage } from "#site/pages/ThemesPage"
import { ViewPage } from "#site/pages/ViewPage"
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
  head: () => [Head.titleTemplate((title) => `${title} - shadcn/effect`), HtmlHead.lang("en")],
  view: (h) => {
    const route = h.props.route
    const page = AppRoute.match(route, {
      Home: () => HomePage(h, {}),
      Create: () => CreatePage(h, {}),
      Components: (route) => ComponentsPage(h, { props: { route } }),
      Component: (route) => ComponentPage(h, { key: route.params.name, props: { route, name: route.params.name } }),
      Doc: (route) => DocPage(h, { key: route.params.slug, props: { route, slug: route.params.slug } }),
      Themes: () => ThemesPage(h, {}),
      Colors: () => ColorsPage(h, {}),
      Blocks: () => BlocksPage(h, {}),
      Charts: () => ChartsPage(h, {}),
      View: (route) => ViewPage(h, { key: route.params.name, props: { name: route.params.name } }),
      NotFound: () =>
        h.main.class("flex flex-1 flex-col items-center justify-center gap-2 py-24").children(
          h.h1.class("text-2xl font-semibold").children("404"),
          h.p.class("text-muted-foreground").children("This page could not be found.")
        )
    })
    return DesignProvider(h, {
      view: () =>
        route._tag === "View"
          ? h.div.class("bg-background min-h-svh").children(DesignLoader(h, {}), page)
          : h.div.class("relative flex min-h-svh flex-col").children(
            DesignLoader(h, {}),
            SiteHeader(h, route),
            page,
            h.footer.class("text-muted-foreground border-t py-6 text-center text-sm").children(
              "Built on ",
              h.a.class("underline underline-offset-4").attr("href", "https://ui.effect.website").children("Effect UI"),
              ". Styles, themes and icons from ",
              h.a.class("underline underline-offset-4").attr("href", "https://ui.shadcn.com").children("shadcn/ui"),
              "."
            )
          )
    })
  }
})
