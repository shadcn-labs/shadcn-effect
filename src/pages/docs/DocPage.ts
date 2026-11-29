import { Head } from "@effect/ui"
import { Html, HtmlHead, Markdown } from "@effect/ui/html"
import { Schema } from "effect"
import { DocMarkdown, tableOfContents } from "#site/components/DocMarkdown"
import { DocsLayout } from "#site/components/DocsLayout"
import { guides } from "#site/docs/guides"
import { AppRoute } from "#site/routes"

/** A guide from `src/docs/<slug>.md`. */
export const DocPage = Html.component({
  name: "DocPage",
  props: Schema.Struct({ route: AppRoute, slug: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: ({ props }) => {
    const guide = guides.find((doc) => doc.slug === props.slug)
    return guide === undefined
      ? [Head.title("Not found")]
      : [Head.title(guide.frontmatter.title), HtmlHead.meta({ name: "description", content: guide.frontmatter.description })]
  },
  view: (h) => {
    const route = h.props.route
    const guide = guides.find((doc) => doc.slug === h.props.slug)
    if (guide === undefined) return h.p("This page doesn't exist.")
    const document = Markdown.decodeDocument(guide.document)
    return DocsLayout(h, {
      route,
      toc: tableOfContents(document),
      children: [
        h.div.class("mb-8 flex flex-col gap-2").children(
          h.h1.class("scroll-m-20 text-3xl font-semibold tracking-tight").children(guide.frontmatter.title),
          h.p.class("text-muted-foreground text-base").children(guide.frontmatter.description)
        ),
        h.div.class("text-[15px]").children(DocMarkdown(h, document))
      ]
    })
  }
})
