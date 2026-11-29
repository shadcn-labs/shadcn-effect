import { HtmlServer } from "@effect/ui/html"
import { Effect, Layer, Option } from "effect"
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http"
import { document } from "virtual:@effect/ui/document"
import { parseConfig, registryBase } from "@/registry/design/config"
import { effectDependencies, SITE_URL } from "@/registry/meta"
import { App } from "#site/App"
import { guides } from "#site/docs/guides"
import { blockItems, items } from "#site/registry"
import { AppRoute } from "#site/routes"

const json = (body: unknown) =>
  HttpServerResponse.text(JSON.stringify(body, null, 2), { contentType: "application/json; charset=utf-8" })

/**
 * `GET /init?style=…&iconLibrary=…&baseColor=…`: the `registry:base` item for
 * any configuration of the Create page, for `shadcn init "<url>"`. Unknown or
 * missing options keep their defaults. The presets also exist as static files,
 * `r/init/<preset>.json`, for hosts without a server.
 */
const init = HttpRouter.add("GET", "/init", (request: HttpServerRequest.HttpServerRequest) => {
  const url = new URL(request.originalUrl, "http://localhost")
  const config = parseConfig(Object.fromEntries(url.searchParams))
  return Effect.succeed(json(registryBase(config, SITE_URL, effectDependencies)))
})

// Every page, rendered per request in dev and prerendered in a build. The
// budget covers Shiki's first start, which highlights the page's code.
const pages = HttpRouter.add("GET", "/*", (request: HttpServerRequest.HttpServerRequest) => {
  const url = new URL(request.originalUrl, "http://localhost")
  const route = Option.getOrElse(AppRoute.parse(url.pathname), () => AppRoute.NotFound({ params: { "*": "" } }))
  return HtmlServer.renderToHtml(App, { route }, { budget: "20 seconds" }).pipe(
    Effect.map((page) =>
      HttpServerResponse.text(document(page), {
        status: route._tag === "NotFound" ? 404 : 200,
        contentType: "text/html; charset=utf-8"
      })
    )
  )
})

export default Layer.mergeAll(init, pages)

export const prerender = [
  AppRoute.print(AppRoute.Home()),
  AppRoute.print(AppRoute.Create()),
  AppRoute.print(AppRoute.Components()),
  AppRoute.print(AppRoute.Themes()),
  AppRoute.print(AppRoute.Colors()),
  AppRoute.print(AppRoute.Blocks()),
  AppRoute.print(AppRoute.Charts()),
  ...guides.map((guide) => AppRoute.print(AppRoute.Doc({ params: { slug: guide.slug } }))),
  ...items.map((item) => AppRoute.print(AppRoute.Component({ params: { name: item.name } }))),
  ...blockItems.map((item) => AppRoute.print(AppRoute.View({ params: { name: item.name } }))),
  "/404"
]
