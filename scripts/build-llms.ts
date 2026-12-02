/**
 * Writes the docs for LLMs into `public/` (https://llmstxt.org):
 * - `llms.txt`, an index of every docs page;
 * - `llms-full.txt`, every page at once;
 * - `docs/<slug>.md` and `docs/components/<name>.md`, each page as Markdown.
 *
 * Islands become plain Markdown: commands as `bash` blocks, examples as their
 * source. Run by `pnpm build`, after `pnpm registry:build`.
 */
import { rmSync } from "node:fs"
import { join } from "node:path"
import { componentPages as componentDocs, type DocsPage, guidePages as guideDocs, itemByName, ORIGIN, read, root, write } from "./docs-pages.ts"

interface Page {
  readonly path: string
  readonly title: string
  readonly description: string
  readonly body: string
}

const fence = (lang: string, code: string) => `\`\`\`${lang}\n${code.trimEnd()}\n\`\`\``

const exampleSource = (name: string) => fence("ts", read(`registry/new-york/examples/${name}.ts`))
const addCommand = (name: string) => fence("bash", `npx shadcn@latest add ${ORIGIN}/r/${name}.json`)

const attribute = (attrs: string, key: string) => {
  const match = new RegExp(`${key}=(?:"([^"]*)"|'([^']*)')`).exec(attrs)
  return match?.[1] ?? match?.[2] ?? ""
}

/** The islands of a docs page, as plain Markdown. */
const plain = (body: string) =>
  body
    .replace(/^:::Callout(?:\{[^}]*\})?\n([\s\S]*?)\n:::$/gm, (_, content: string) =>
      content.split("\n").map((line) => `> ${line}`).join("\n"))
    .replace(/^::(\w+)\{(.*)\}$/gm, (_, name: string, attrs: string) => {
      switch (name) {
        case "Command":
          return fence("bash", `npx ${attribute(attrs, "args")}`)
        case "Install":
          return fence("bash", `npm install ${attribute(attrs, "packages")}`)
        case "ComponentPreview":
          return exampleSource(attribute(attrs, "name"))
        case "Installation":
        case "InstallCommand":
          return addCommand(attribute(attrs, "name"))
        case "ComponentSource": {
          const itemName = attribute(attrs, "name")
          const files = itemByName.get(itemName)?.files ?? [`ui/${itemName}.ts`]
          return files.map((file) => fence("ts", read(`registry/new-york/${file}`))).join("\n\n")
        }
        default:
          throw new Error(`No plain Markdown for ::${name}`)
      }
    })

/** A page drawn from its registry item: its first example, the install command, then each other example. */
const fromItem = (page: DocsPage) => {
  const [first, ...rest] = page.item?.examples ?? []
  return [
    first === undefined ? "" : exampleSource(first.name),
    "## Installation",
    addCommand(page.item?.name ?? ""),
    ...rest.flatMap((example) => [`## ${example.title}`, exampleSource(example.name)])
  ].filter((part) => part !== "").join("\n\n")
}

const toPage = (page: DocsPage): Page => ({
  path: page.path,
  title: page.title,
  description: page.description,
  body: page.body === undefined ? fromItem(page) : plain(page.body)
})

const guidePages = guideDocs.map(toPage)
const componentPages = componentDocs.map(toPage)

const markdown = (page: Page) => `# ${page.title}\n\n> ${page.description}\n\n${page.body}\n`
const link = (page: Page) => `- [${page.title}](${ORIGIN}${page.path}.md): ${page.description}`

rmSync(join(root, "public/docs"), { recursive: true, force: true })
for (const page of [...guidePages, ...componentPages]) write(`${page.path}.md`, markdown(page))

write(
  "llms.txt",
  [
    "# shadcn-effect",
    "",
    "> shadcn/ui's components, ported to Effect UI and distributed as a shadcn registry. Each component is a TypeScript file of Tailwind CSS classes over a headless component of effect/ui/kit.",
    "",
    "## Docs",
    "",
    ...guidePages.map(link),
    "",
    "## Components",
    "",
    ...componentPages.map(link),
    "",
    "## Optional",
    "",
    `- [Every page at once](${ORIGIN}/llms-full.txt)`,
    `- [Registry index](${ORIGIN}/r/registry.json)`,
    ""
  ].join("\n")
)
write("llms-full.txt", [...guidePages, ...componentPages].map(markdown).join("\n---\n\n"))

console.log(`llms.txt: ${guidePages.length} guides, ${componentPages.length} components`)
