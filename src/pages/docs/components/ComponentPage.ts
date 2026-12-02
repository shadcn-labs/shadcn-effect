import { Head } from "effect/ui"
import { Html, Markdown } from "effect/ui/html"
import { Schema } from "effect"
import { ComponentPreview } from "#site/components/ComponentPreview"
import { DocMarkdown, h2Class, slugify, tableOfContents } from "#site/components/DocMarkdown"
import { DocsLayout, type TocEntry } from "#site/components/DocsLayout"
import { Installation } from "#site/components/Installation"
import { componentDocs } from "#site/docs/guides"
import { itemByName } from "#site/registry"
import { AppRoute } from "#site/routes"
import { docsBreadcrumbs, pageHead } from "#site/seo/head"

const componentPath = (name: string) => AppRoute.print(AppRoute.Component({ params: { name } }))

const kitSource = (kit: string) =>
  `https://github.com/Effect-TS/effect/blob/main/packages/effect/src/ui/kit/${kit}.ts`

/**
 * A component's page: `src/docs/components/<name>.md` when it exists, or the
 * examples and the install steps from `registry/items/<name>.json`.
 */
export const ComponentPage = Html.component({
  name: "ComponentPage",
  props: Schema.Struct({ route: AppRoute, name: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: ({ props }) => {
    const item = itemByName.get(props.name)
    return item === undefined
      ? [Head.title("Not found")]
      : [
        ...pageHead({ title: item.title, description: item.description, path: componentPath(item.name), ogType: "article" }),
        docsBreadcrumbs(item.title, componentPath(item.name), { name: "Components", path: AppRoute.print(AppRoute.Components()) })
      ]
  },
  view: (h) => {
    const item = itemByName.get(h.props.name)
    if (item === undefined) return h.p("This component doesn't exist.")
    const doc = componentDocs.get(item.name)
    const document = doc === undefined ? undefined : Markdown.decodeDocument(doc.document)
    const [first, ...rest] = item.examples
    const toc: ReadonlyArray<TocEntry> = document !== undefined
      ? tableOfContents(document)
      : [
        { level: 2, text: "Installation", id: "installation" },
        ...rest.map((example) => ({ level: 2, text: example.title, id: slugify(example.title) }))
      ]
    return DocsLayout(h, {
      route: h.props.route,
      title: item.title,
      description: item.description,
      links: item.kit === undefined
        ? undefined
        : [{ title: "API Reference", href: kitSource(item.kit) }],
      toc,
      children: [
        document !== undefined
          ? DocMarkdown(h, document)
          : h.div.children(
          first !== undefined && ComponentPreview(h, { key: first.name, props: { name: first.name } }),
          h.h2.class(h2Class).attr("id", "installation").children("Installation"),
          Installation(h, { props: { name: item.name } }),
          rest.flatMap((example) => [
            h.h2.key(`heading-${example.name}`).class(h2Class).attr("id", slugify(example.title)).children(example.title),
            ComponentPreview(h, { key: example.name, props: { name: example.name } })
          ])
        )
      ]
    })
  }
})
