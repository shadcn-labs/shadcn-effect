import { Query } from "effect/ui"
import { Effect, Schema } from "effect"
import type { HighlighterCore } from "shiki/core"

/** One token: its text and its colour as `light-dark(...)`, or none for the default. */
export const CodeToken = Schema.Tuple([Schema.String, Schema.String])

export const HighlightedCode = Schema.Struct({
  code: Schema.String,
  lines: Schema.Array(Schema.Array(CodeToken))
})
export type HighlightedCode = typeof HighlightedCode.Type

export const CodeLanguage = Schema.Literals(["ts", "bash", "json", "css", "html", "text"])
export type CodeLanguage = typeof CodeLanguage.Type

// Shiki loads lazily, with only the languages the docs use: every page is
// prerendered, so the browser gets the tokens from the server's state and
// only loads Shiki if it ever has to highlight on its own.
let highlighter: Promise<HighlighterCore> | undefined
const getHighlighter = () =>
  (highlighter ??= Promise.all([import("shiki/core"), import("shiki/engine/javascript")]).then(
    ([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
      createHighlighterCore({
        themes: [import("@shikijs/themes/github-light-default"), import("@shikijs/themes/github-dark-default")],
        langs: [
          import("@shikijs/langs/typescript"),
          import("@shikijs/langs/bash"),
          import("@shikijs/langs/json"),
          import("@shikijs/langs/css"),
          import("@shikijs/langs/html")
        ],
        engine: createJavaScriptRegexEngine()
      })
  ))

const highlight = async (code: string, lang: CodeLanguage): Promise<HighlightedCode> => {
  const trimmed = code.replace(/\n+$/, "")
  if (lang === "text") return { code: trimmed, lines: trimmed.split("\n").map((line) => [[line, ""]]) }
  const shiki = await getHighlighter()
  const { tokens } = shiki.codeToTokens(trimmed, {
    lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: "light-dark()"
  })
  return {
    code: trimmed,
    lines: tokens.map((line) => line.map((token) => [token.content, token.htmlStyle?.color ?? ""] as const))
  }
}

/** Code, split into lines of coloured tokens. */
export class HighlightCode extends Query.Service<HighlightCode>()("site/HighlightCode", {
  args: { code: Schema.String, lang: CodeLanguage },
  success: HighlightedCode,
  error: Schema.Never,
  staleTime: "1 hour"
}) {
  static readonly layer = this.toLayer(({ code, lang }) => Effect.promise(() => highlight(code, lang)))
}

const sources = import.meta.glob<string>("/registry/new-york/**/*.ts", { query: "?raw", import: "default" })

/**
 * A registry file, by its path under `registry/new-york/`, highlighted as it
 * lands in a project: with the imports rewritten to the default aliases.
 */
export class RegistrySource extends Query.Service<RegistrySource>()("site/RegistrySource", {
  args: { file: Schema.String },
  success: HighlightedCode,
  error: Schema.Never,
  staleTime: "1 hour"
}) {
  static readonly layer = this.toLayer(({ file }) =>
    Effect.promise(async () => {
      const load = sources[`/registry/new-york/${file}`]
      if (load === undefined) return highlight(`// ${file} not found`, "ts")
      const code = (await load())
        .replaceAll("@/registry/new-york/ui/", "@/components/ui/")
        .replaceAll("@/registry/new-york/lib/", "@/lib/")
        .replaceAll("@/registry/new-york/examples/", "@/components/examples/")
        .replaceAll("@/registry/new-york/blocks/", "@/components/blocks/")
      return highlight(code, "ts")
    })
  )
}

/**
 * The npm packages a registry item's files import, as a manual install needs
 * them: `effect@^4.2.0` for Effect UI and its kit, then the rest by name.
 */
export class ItemPackages extends Query.Service<ItemPackages>()("site/ItemPackages", {
  args: { files: Schema.Array(Schema.String) },
  success: Schema.Array(Schema.String),
  error: Schema.Never,
  staleTime: "1 hour"
}) {
  static readonly layer = this.toLayer(({ files }) =>
    Effect.promise(async () => {
      const packages = new Set<string>()
      for (const file of files) {
        const load = sources[`/registry/new-york/${file}`]
        if (load === undefined) continue
        for (const [, specifier] of (await load()).matchAll(/from "([^"]+)"/g)) {
          if (specifier === undefined || specifier.startsWith(".") || specifier.startsWith("@/")) continue
          const name = specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/")
          packages.add(name === "effect" ? "effect@^4.2.0" : name)
        }
      }
      return [...packages].toSorted((a, b) => (a.startsWith("effect") ? -1 : b.startsWith("effect") ? 1 : a.localeCompare(b)))
    })
  )
}
