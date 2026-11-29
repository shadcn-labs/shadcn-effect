import { plugin as htmlServer } from "@effect/ui/html/HtmlServerVite"
import { markdown } from "@effect/ui/html/MarkdownVite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"
import { DocFrontmatter, DocIslands } from "./src/docs/islands.ts"

export const SITE_ORIGIN = "https://shadcn-effect.dev"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    markdown({ islands: DocIslands, frontmatter: DocFrontmatter }),
    htmlServer({ entry: "/src/entry.server.ts", origin: SITE_ORIGIN })
  ]
})
