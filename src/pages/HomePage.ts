import { Head } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { cn } from "@/registry/new-york/lib/utils"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { demos, items } from "#site/registry"
import { AppRoute } from "#site/routes"

/** The examples the home page shows, in order, where they exist. */
const showcase = [
  "card-demo",
  "dialog-demo",
  "checkbox-demo",
  "tabs-demo",
  "select-demo",
  "calendar-demo",
  "slider-demo",
  "switch-demo",
  "accordion-demo",
  "button-demo",
  "toggle-group-demo",
  "progress-demo"
]

export const HomePage = Html.component({
  name: "HomePage",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.title("shadcn/ui for Effect UI")],
  view: (h) =>
    h.main.class("mx-auto w-full max-w-screen-2xl px-4 md:px-6").children(
      h.section.class("flex flex-col items-center gap-4 py-16 text-center md:py-24").children(
        h.a
          .class("bg-muted inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium")
          .attrs({ href: "https://ui.effect.website", target: "_blank", rel: "noreferrer" })
          .children(h.span.class("size-1.5 rounded-full bg-emerald-500"), "Built on @effect/ui-kit"),
        h.h1.class("max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl").children(
          "shadcn/ui, for Effect UI"
        ),
        h.p.class("text-muted-foreground max-w-2xl text-base text-balance md:text-lg").children(
          `${items.length} beautifully designed components on Effect UI's headless kit. The same look, the same registry, the same copy-paste workflow. Open the code and make it yours.`
        ),
        h.div.class("mt-2 flex flex-wrap justify-center gap-2").children(
          h.a
            .class(buttonVariants({ size: "lg" }))
            .attr("href", AppRoute.print(AppRoute.Doc({ params: { slug: "installation" } })))
            .children("Get Started"),
          h.a
            .class(buttonVariants({ variant: "outline", size: "lg" }))
            .attr("href", AppRoute.print(AppRoute.Components()))
            .children("Browse Components")
        )
      ),
      h.section.class("columns-1 gap-4 pb-24 md:columns-2 xl:columns-3").children(
        showcase.flatMap((name) => {
          const demo = demos.get(name)
          const item = items.find((candidate) => candidate.examples.some((example) => example.name === name))
          return demo === undefined || item === undefined
            ? []
            : [
              h.div
                .key(name)
                .class("bg-background mb-4 break-inside-avoid rounded-xl border")
                .attr("data-demo", name)
                .children(
                  h.div.class("flex items-center justify-between border-b px-4 py-2.5").children(
                    h.a
                      .class("text-sm font-medium hover:underline")
                      .attr("href", AppRoute.print(AppRoute.Component({ params: { name: item.name } })))
                      .children(item.title),
                    h.span.class(cn("text-muted-foreground font-mono text-xs")).children(name)
                  ),
                  h.div.class("flex min-h-56 items-center justify-center p-8").children(demo(h, {}))
                )
            ]
        })
      )
    )
})
