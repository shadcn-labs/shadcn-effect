import { Head } from "effect/ui"
import { Html, Markdown } from "effect/ui/html"
import { Schema } from "effect"
import { DocMarkdown, tableOfContents } from "#site/components/DocMarkdown"
import { DocsLayout } from "#site/components/DocsLayout"
import { guides } from "#site/docs/guides"
import { AppRoute } from "#site/routes"
import { docsBreadcrumbs, pageHead } from "#site/seo/head"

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
      : [
        ...pageHead({
          title: guide.frontmatter.title,
          description: guide.frontmatter.description,
          path: AppRoute.print(AppRoute.Doc({ params: { slug: guide.slug } })),
          ogType: "article"
        }),
        docsBreadcrumbs(guide.frontmatter.title, AppRoute.print(AppRoute.Doc({ params: { slug: guide.slug } })))
      ]
  },
  view: (h) => {
    const route = h.props.route
    const guide = guides.find((doc) => doc.slug === h.props.slug)
    if (guide === undefined) return h.p("This page doesn't exist.")
    const document = Markdown.decodeDocument(guide.document)
    return DocsLayout(h, {
      route,
      title: guide.frontmatter.title,
      description: guide.frontmatter.description,
      toc: tableOfContents(document),
      children: [DocMarkdown(h, document)]
    })
  }
})
