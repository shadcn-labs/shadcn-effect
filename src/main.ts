import { inject } from "@vercel/analytics"
import { HtmlHydrate } from "effect/ui/html"
import { Effect, Layer, Option } from "effect"
import { App } from "#site/App"
import { renderable } from "#site/registry"
import { AppRoute } from "#site/routes"

inject()

const root = document.getElementById("root")!
const state = JSON.parse(document.getElementById("state")!.textContent!)
const route = Option.getOrElse(AppRoute.parse(location.pathname), () => AppRoute.NotFound({ params: { "*": "" } }))

// The examples load in chunks of their own. Load the ones this page shows
// first, so hydration adopts the server's nodes instead of their fallback.
await Promise.all(
  Array.from(document.querySelectorAll<HTMLElement>("[data-demo]"), (node) => renderable(node.dataset.demo!)?.preload())
)

Layer.launch(HtmlHydrate.hydrate(App, { route }, root, state)).pipe(Effect.runFork)
