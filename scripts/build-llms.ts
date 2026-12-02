/**
 * Writes the docs for LLMs into `public/` (https://llmstxt.org):
 * - `llms.txt`, an index of every docs page;
 * - `llms-full.txt`, every page at once;
 * - `docs/<slug>.md` and `docs/components/<name>.md`, each page as Markdown.
 *
 * Islands become plain Markdown: commands as `bash` blocks, examples as their
 * source. Run by `pnpm build`, after `pnpm registry:build`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"

const ORIGIN = "https://shadcn-effect.dev"
const root = join(import.meta.dirname, "..")
const out = join(root, "public")

interface Item {
  readonly name: string
  readonly title: string
  readonly description: string
  readonly type?: string
  readonly files?: ReadonlyArray<string>
  readonly examples: ReadonlyArray<{ readonly name: string; readonly title: string }>
}

interface Page {
  readonly path: string
  readonly title: string
  readonly description: string
  readonly body: string
}

const order = ["introduction", "installation", "theming", "registry", "mcp", "changelog"]

const read = (path: string) => readFileSync(join(root, path), "utf8")

const parseFrontmatter = (source: string) => {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(source)
  if (match === null) throw new Error("A docs page needs frontmatter")
  const fields = Object.fromEntries(
    match[1]!.split("\n").map((line) => {
      const index = line.indexOf(":")
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()]
    })
  )
  return { title: fields.title ?? "", description: fields.description ?? "", body: source.slice(match[0].length).trim() }
}

const fence = (lang: string, code: string) => `\`\`\`${lang}\n${code.trimEnd()}\n\`\`\``

const items: ReadonlyArray<Item> = readdirSync(join(root, "registry/items"))
  .map((file) => JSON.parse(read(`registry/items/${file}`)) as Item)
  .filter((item) => item.type !== "registry:block")
  .sort((a, b) => a.title.localeCompare(b.title))
const itemByName = new Map(items.map((item) => [item.name, item]))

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

const guidePages: ReadonlyArray<Page> = readdirSync(join(root, "src/docs"))
  .filter((file) => file.endsWith(".md"))
  .map((file) => file.slice(0, -".md".length))
  .sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
  .map((slug) => {
    const doc = parseFrontmatter(read(`src/docs/${slug}.md`))
    return { path: `/docs/${slug}`, title: doc.title, description: doc.description, body: plain(doc.body) }
  })

const componentPages: ReadonlyArray<Page> = items.map((item) => {
  const path = `/docs/components/${item.name}`
  const written = `src/docs/components/${item.name}.md`
  if (existsSync(join(root, written))) {
    const doc = parseFrontmatter(read(written))
    return { path, title: doc.title, description: doc.description, body: plain(doc.body) }
  }
  const [first, ...rest] = item.examples
  const body = [
    first === undefined ? "" : exampleSource(first.name),
    "## Installation",
    addCommand(item.name),
    ...rest.flatMap((example) => [`## ${example.title}`, exampleSource(example.name)])
  ].filter((part) => part !== "")
  return { path, title: item.title, description: item.description, body: body.join("\n\n") }
})

const markdown = (page: Page) => `# ${page.title}\n\n> ${page.description}\n\n${page.body}\n`
const link = (page: Page) => `- [${page.title}](${ORIGIN}${page.path}.md): ${page.description}`

const write = (path: string, content: string) => {
  const file = join(out, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

rmSync(join(out, "docs"), { recursive: true, force: true })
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
