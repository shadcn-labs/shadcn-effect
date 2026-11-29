import { Head } from "@effect/ui"
import { Html, HtmlHead, Markdown } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowUpRightIcon } from "@/registry/new-york/lib/icons"
import { EFFECT_UI_SHA } from "@/registry/meta"
import { badgeClass } from "#site/components/badge"
import { SourceCode } from "#site/components/SourceCode"
import { ComponentPreview } from "#site/components/ComponentPreview"
import { DocMarkdown, tableOfContents } from "#site/components/DocMarkdown"
import { DocsLayout, type TocEntry } from "#site/components/DocsLayout"
import { InstallCommand } from "#site/components/InstallCommand"
import { componentDocs } from "#site/docs/guides"
import { itemByName } from "#site/registry"
import { AppRoute } from "#site/routes"

const kitSource = (kit: string) =>
  `https://github.com/Effect-TS/ui/blob/${EFFECT_UI_SHA}/packages/ui-kit/src/${kit}.ts`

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
      : [Head.title(item.title), HtmlHead.meta({ name: "description", content: item.description })]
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
        ...(rest.length > 0 ? [{ level: 2, text: "Examples", id: "examples" }] : [])
      ]
    return DocsLayout(h, {
      route: h.props.route,
      toc,
      children: [
        h.div.class("mb-6 flex flex-col gap-3").children(
          h.h1.class("scroll-m-20 text-3xl font-semibold tracking-tight").children(item.title),
          h.p.class("text-muted-foreground text-base").children(item.description),
          item.kit !== undefined &&
            h.div.class("flex gap-2").children(
              h.a
                .class(badgeClass)
                .attrs({ href: kitSource(item.kit), target: "_blank", rel: "noreferrer" })
                .children(`@effect/ui-kit ${item.kit}`, Icon(h, ArrowUpRightIcon, { class: "size-3" }))
            )
        ),
        document !== undefined
          ? h.div.class("text-[15px]").children(DocMarkdown(h, document))
          : h.div.class("text-[15px]").children(
            first !== undefined && ComponentPreview(h, { key: first.name, props: { name: first.name } }),
            h.h2.class("mt-10 scroll-m-20 text-xl font-semibold tracking-tight").attr("id", "installation").children(
              "Installation"
            ),
            InstallCommand(h, { props: { name: item.name } }),
            h.p.class("mt-4 leading-7").children("Or copy the source into your project:"),
            h.div.class("mt-4 flex flex-col gap-4").children(
              item.files.map((file) => SourceCode(h, { key: file, props: { file, title: file, class: "max-h-[600px]" } }))
            ),
            rest.length > 0 &&
              h.h2.class("mt-10 scroll-m-20 text-xl font-semibold tracking-tight").attr("id", "examples").children(
                "Examples"
              ),
            rest.map((example) =>
              h.section.key(example.name).children(
                h.h3.class("mt-8 scroll-m-20 text-lg font-semibold tracking-tight").children(example.title),
                ComponentPreview(h, { key: example.name, props: { name: example.name } })
              )
            )
          )
      ]
    })
  }
})
