import { plugin as htmlServer } from "effect/ui/html/HtmlServerVite"
import { markdown } from "effect/ui/html/MarkdownVite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { getBaseUrl } from "./registry/meta.ts"
import { DocFrontmatter, DocIslands } from "./src/docs/islands.ts"

export default defineConfig(({ command }) => {
  const siteUrl = getBaseUrl(command === "build")
  return {
    resolve: { tsconfigPaths: true },
    define: { __SITE_URL__: JSON.stringify(siteUrl) },
    plugins: [
      tailwindcss(),
      markdown({ islands: DocIslands, frontmatter: DocFrontmatter }),
      htmlServer({ entry: "/src/entry.server.ts", origin: siteUrl })
    ]
  }
})
