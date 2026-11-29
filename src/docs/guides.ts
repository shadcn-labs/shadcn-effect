import type { Markdown } from "@effect/ui/html"
import type { DocFrontmatter } from "#site/docs/islands"

interface MarkdownModule {
  readonly default: Markdown.DocumentEncoded
  readonly frontmatter: typeof DocFrontmatter.Type
}

export interface Doc {
  readonly slug: string
  readonly document: MarkdownModule["default"]
  readonly frontmatter: MarkdownModule["frontmatter"]
}

const order = ["introduction", "installation", "components-json", "theming", "dark-mode", "cli", "effect-ui"]

const toDocs = (modules: Record<string, MarkdownModule>): ReadonlyArray<Doc> =>
  Object.entries(modules).map(([path, module]) => ({
    slug: path.slice(path.lastIndexOf("/") + 1, -".md".length),
    document: module.default,
    frontmatter: module.frontmatter
  }))

/** The guides in `src/docs/*.md`, in sidebar order. */
export const guides = toDocs(import.meta.glob<MarkdownModule>("/src/docs/*.md", { eager: true })).toSorted(
  (a, b) => (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99)
)

/** Each component's page in `src/docs/components/<name>.md`, by name. */
export const componentDocs = new Map(
  toDocs(import.meta.glob<MarkdownModule>("/src/docs/components/*.md", { eager: true })).map((doc) => [doc.slug, doc])
)
