/**
 * The docs pages, read from `src/docs` and `registry/items`, for the build
 * scripts that write files about them into `public/`: `build-llms.ts` and
 * `build-seo.ts`. The site reads the same sources through Vite.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { SEO } from "../src/seo/config.ts"

/** The site's origin. Absolute URLs in sitemaps, `llms.txt` and meta tags need it. */
export const ORIGIN = SEO.ORIGIN

export const root = join(import.meta.dirname, "..")

export const read = (path: string) => readFileSync(join(root, path), "utf8")

/** Writes a file under `public/`, making its folders. */
export const write = (path: string, content: string | Uint8Array) => {
  const file = join(root, "public", path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

export interface Item {
  readonly name: string
  readonly title: string
  readonly description: string
  readonly type?: string
  readonly files?: ReadonlyArray<string>
  readonly examples: ReadonlyArray<{ readonly name: string; readonly title: string }>
}

export interface DocsPage {
  /** The page's path on the site, such as `/docs/installation`. */
  readonly path: string
  readonly title: string
  readonly description: string
  /** The Markdown under the frontmatter, islands included; none for a page drawn from its registry item. */
  readonly body: string | undefined
  /** The registry item a component page documents. */
  readonly item: Item | undefined
}

/** The guides' order in the sidebar, as `src/docs/guides.ts` has it. */
const order = ["introduction", "installation", "theming", "registry", "mcp", "changelog"]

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

/** Every component of the registry, by title, as the site lists them. */
export const items: ReadonlyArray<Item> = readdirSync(join(root, "registry/items"))
  .map((file) => JSON.parse(read(`registry/items/${file}`)) as Item)
  .filter((item) => item.type !== "registry:block")
  .sort((a, b) => a.title.localeCompare(b.title))

export const itemByName = new Map(items.map((item) => [item.name, item]))

export const guidePages: ReadonlyArray<DocsPage> = readdirSync(join(root, "src/docs"))
  .filter((file) => file.endsWith(".md"))
  .map((file) => file.slice(0, -".md".length))
  .sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
  .map((slug) => {
    const doc = parseFrontmatter(read(`src/docs/${slug}.md`))
    return { path: `/docs/${slug}`, title: doc.title, description: doc.description, body: doc.body, item: undefined }
  })

export const componentPages: ReadonlyArray<DocsPage> = items.map((item) => {
  const path = `/docs/components/${item.name}`
  const written = `src/docs/components/${item.name}.md`
  if (!existsSync(join(root, written))) {
    return { path, title: item.title, description: item.description, body: undefined, item }
  }
  return { path, title: item.title, description: item.description, body: parseFrontmatter(read(written)).body, item }
})
