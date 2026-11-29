import { Route } from "@effect/ui"
import { Schema } from "effect"

export const AppRoute = Route.union({
  Home: Route.make("/"),
  Create: Route.make("/create"),
  Components: Route.make("/docs/components"),
  Component: Route.make("/docs/components/:name", { params: { name: Schema.String } }),
  Doc: Route.make("/docs/:slug", { params: { slug: Schema.String } }),
  Themes: Route.make("/themes"),
  Colors: Route.make("/colors"),
  Blocks: Route.make("/blocks"),
  Charts: Route.make("/charts"),
  /** A block or example alone, without the site around it, for an iframe. */
  View: Route.make("/view/:name", { params: { name: Schema.String } }),
  NotFound: Route.make("/*")
})
export type AppRoute = typeof AppRoute.Type
