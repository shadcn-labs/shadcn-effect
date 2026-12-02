/**
 * What search engines and link previews read about the site, as on
 * shadcn-cssinjs. `scripts/build-seo.ts` runs it in Node, which draws the
 * Open Graph images, the sitemap and the icons from it, so it imports only
 * `registry/meta.ts`, by a relative path.
 */
import { SITE_URL } from "../../registry/meta.ts"

export const SEO = {
  NAME: "shadcn-effect",
  ORIGIN: SITE_URL,
  AUTHOR: { NAME: "Aniket Pawar", TWITTER: "@alaymanguy", URL: "https://aniketpawar.com" },
  DESCRIPTION: {
    LONG: "A shadcn registry of components built on Effect UI's headless kit and styled with Tailwind CSS. Copy, paste, and own the code.",
    SHORT: "shadcn/ui components, ported to Effect UI"
  },
  KEYWORDS: [
    "shadcn",
    "shadcn registry",
    "effect",
    "effect ui",
    "effect/ui/kit",
    "tailwind css",
    "component registry",
    "typescript components",
    "npx shadcn add"
  ],
  GITHUB: "https://github.com/shadcn-labs/shadcn-effect",
  LICENSE: "https://github.com/shadcn-labs/shadcn-effect/blob/main/LICENSE",
  X: "https://x.com/alaymanguy"
} as const

export const THEME_COLORS = { light: "#ffffff", dark: "#09090b" } as const

/** The pages besides the docs, with what their previews say. */
export const STATIC_PAGES = {
  home: { path: "/", title: SEO.NAME, description: SEO.DESCRIPTION.LONG },
  sponsors: {
    path: "/sponsors",
    title: "Sponsors",
    description: "Support shadcn-effect — shadcn/ui for Effect UI. Sponsor tiers, stargazers, and how to contribute."
  },
  components: {
    path: "/docs/components",
    title: "Components",
    description: "Here you can find all the components available in the library. We are working on adding more components."
  }
} as const

/** The Open Graph image of a page, prerendered by `scripts/build-seo.ts`. */
export const ogImagePath = (path: string) => (path === "/" ? "/og.png" : `/og${path}.png`)

export const absolute = (path: string) => `${SEO.ORIGIN}${path}`
