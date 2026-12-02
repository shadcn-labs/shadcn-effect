import { Route } from "effect/ui"
import { Schema } from "effect"

export const AppRoute = Route.union({
  Home: Route.make("/"),
  Components: Route.make("/docs/components"),
  Component: Route.make("/docs/components/:name", { params: { name: Schema.String } }),
  Doc: Route.make("/docs/:slug", { params: { slug: Schema.String } }),
  Sponsors: Route.make("/sponsors"),
  NotFound: Route.make("/*")
})
export type AppRoute = typeof AppRoute.Type
