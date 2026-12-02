import type { Html } from "effect/ui/html"
import { Markdown } from "effect/ui/html"
import { Option } from "effect"
import { DocIslands } from "#site/docs/islands"
import { CodeBlock } from "#site/components/Code"
import { SourceCode } from "#site/components/SourceCode"
import { ComponentPreview } from "#site/components/ComponentPreview"
import { Installation } from "#site/components/Installation"
import { CommandLine, InstallCommand } from "#site/components/InstallCommand"
import { itemByName } from "#site/registry"
import type { CodeLanguage } from "#site/queries/HighlightCode"

type Inline = Markdown.Heading["content"][number]

const inlineText = (inlines: ReadonlyArray<Inline>): string =>
  inlines
    .map((inline) =>
      inline._tag === "Text" || inline._tag === "InlineCode"
        ? inline.value
        : "content" in inline
        ? inlineText(inline.content)
        : ""
    )
    .join("")

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

/** The `##` and `###` headings of a document, for the page's table of contents. */
export const tableOfContents = (document: Markdown.Document) =>
  document.blocks.flatMap((block) =>
    block._tag === "Heading" && (block.level === 2 || block.level === 3)
      ? [{ level: block.level, text: inlineText(block.content), id: slugify(inlineText(block.content)) }]
      : []
  )

/** Docs `##`, as shadcn-remix's prose. */
export const h2Class =
  "mt-10 scroll-mt-28 text-xl font-medium tracking-tight first:mt-0 lg:mt-12 [&+p]:!mt-4 [&+h3]:!mt-6 [&+[data-slot=steps]]:!mt-0"

const h3Class = "mt-12 scroll-mt-28 text-lg font-medium tracking-tight [&+p]:!mt-4"

const languages: ReadonlyArray<string> = ["ts", "bash", "json", "css", "html"]

/** A docs page's Markdown, in the site's typography, with its islands. */
export const DocMarkdown = <Msg>(h: Html.H<Msg>, document: Markdown.Document) =>
  Markdown.view(h, document, {
    views: {
      Heading: (h, heading, content) => {
        const id = slugify(inlineText(heading.content))
        switch (heading.level) {
          case 1:
            return h.h1.class("scroll-mt-20 text-4xl font-semibold tracking-tight").children(content)
          case 2:
            return h.h2.class(h2Class).attr("id", id).children(content)
          case 3:
            return h.h3.class(h3Class).attr("id", id).children(content)
          default:
            return h.h4.class("mt-8 scroll-mt-28 text-base font-medium tracking-tight").attr("id", id).children(content)
        }
      },
      Paragraph: (h, _paragraph, content) => h.p.class("leading-relaxed [&:not(:first-child)]:mt-6").children(content),
      Link: (h, link, content) =>
        h.a.class("font-medium underline underline-offset-4").attr("href", link.url).children(content),
      InlineCode: (h, code) =>
        h.code.class("bg-muted relative rounded-md px-[0.3rem] py-[0.2rem] font-mono text-[0.8rem] break-words outline-none").children(
          code.value
        ),
      List: (h, list, items) =>
        list.isOrdered
          ? h.ol.class("my-6 ml-6 list-decimal [&>li]:mt-2").children(items)
          : h.ul.class("my-6 ml-6 list-disc [&>li]:mt-2").children(items),
      Blockquote: (h, _quote, blocks) => h.blockquote.class("mt-6 border-l-2 pl-6 italic").children(blocks),
      CodeBlock: (h, block, occurrence) => {
        const language = Option.getOrElse(block.language, () => "text")
        return h.div.class("mt-4").children(
          CodeBlock(h, {
            key: `code-${occurrence}`,
            props: {
              code: block.value,
              lang: (languages.includes(language) ? language : "text") as CodeLanguage
            }
          })
        )
      },
      Table: (h, _table, header, rows) =>
        h.div.class("my-6 w-full overflow-y-auto rounded-xl border [scrollbar-width:none]").children(
          h.table.class("relative w-full overflow-hidden text-sm [&_td:first-child]:whitespace-nowrap [&_td:nth-child(2)]:whitespace-nowrap").children(h.thead.children(header), h.tbody.children(rows))
        ),
      TableRow: (h, _row, cells) => h.tr.class("m-0 border-b [tbody>&:last-child]:border-b-0").children(cells),
      TableCell: (h, _cell, content, _alignment, isHeader) =>
        isHeader
          ? h.th.class("px-4 py-2 text-left font-bold").children(content)
          : h.td.class("px-4 py-2 text-left").children(content)
    },
    islands: Markdown.islandsFor(DocIslands, {
      ComponentPreview: (h, { name }) => ComponentPreview(h, { key: `preview-${name}`, props: { name } }),
      ComponentSource: (h, { name }, _content, occurrence) => {
        const item = itemByName.get(name)
        return h.div.class("mt-4 flex flex-col gap-4").children(
          (item?.files ?? [`ui/${name}.ts`]).map((file) =>
            SourceCode(h, {
              key: `source-${occurrence}-${file}`,
              props: { file, title: file.replace(/^ui\//, "components/ui/").replace(/^lib\//, "lib/"), class: "max-h-[600px]" }
            })
          )
        )
      },
      Installation: (h, { name }, _content, occurrence) =>
        Installation(h, { key: `installation-${occurrence}`, props: { name } }),
      InstallCommand: (h, { name }, _content, occurrence) =>
        InstallCommand(h, { key: `install-${occurrence}`, props: { name } }),
      Command: (h, { args }, _content, occurrence) =>
        h.div.class("mt-6").children(CommandLine(h, { key: `command-${occurrence}`, props: { args } })),
      Install: (h, { packages }, _content, occurrence) =>
        h.div.class("mt-6").children(CommandLine(h, { key: `install-packages-${occurrence}`, props: { args: packages, mode: "install" } })),
      Callout: (h, { title }, content) =>
        h.div.class("bg-muted/50 mt-6 rounded-lg border px-4 py-3 text-sm").children(
          title !== undefined && h.p.class("font-medium").children(title),
          h.div.class("text-muted-foreground [&_p]:mt-1").children(content)
        )
    })
  })
