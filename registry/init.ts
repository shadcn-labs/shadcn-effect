/**
 * The `registry:base` item `shadcn init` takes: it writes `components.json`
 * (with the `@shadcn-effect` registry), installs Effect UI and the helpers'
 * packages, and adds shadcn/ui's neutral theme variables and base styles.
 * `scripts/build-registry.ts` writes it to `r/init.json`.
 */
import { effectDependencies, registryUrl } from "./meta.ts"

const light = {
  "background": "oklch(1 0 0)",
  "foreground": "oklch(0.145 0 0)",
  "card": "oklch(1 0 0)",
  "card-foreground": "oklch(0.145 0 0)",
  "popover": "oklch(1 0 0)",
  "popover-foreground": "oklch(0.145 0 0)",
  "primary": "oklch(0.205 0 0)",
  "primary-foreground": "oklch(0.985 0 0)",
  "secondary": "oklch(0.97 0 0)",
  "secondary-foreground": "oklch(0.205 0 0)",
  "muted": "oklch(0.97 0 0)",
  "muted-foreground": "oklch(0.556 0 0)",
  "accent": "oklch(0.97 0 0)",
  "accent-foreground": "oklch(0.205 0 0)",
  "destructive": "oklch(0.577 0.245 27.325)",
  "border": "oklch(0.922 0 0)",
  "input": "oklch(0.922 0 0)",
  "ring": "oklch(0.708 0 0)",
  "chart-1": "oklch(0.87 0 0)",
  "chart-2": "oklch(0.556 0 0)",
  "chart-3": "oklch(0.439 0 0)",
  "chart-4": "oklch(0.371 0 0)",
  "chart-5": "oklch(0.269 0 0)",
  "radius": "0.625rem",
  "sidebar": "oklch(0.985 0 0)",
  "sidebar-foreground": "oklch(0.145 0 0)",
  "sidebar-primary": "oklch(0.205 0 0)",
  "sidebar-primary-foreground": "oklch(0.985 0 0)",
  "sidebar-accent": "oklch(0.97 0 0)",
  "sidebar-accent-foreground": "oklch(0.205 0 0)",
  "sidebar-border": "oklch(0.922 0 0)",
  "sidebar-ring": "oklch(0.708 0 0)"
}

const dark = {
  "background": "oklch(0.145 0 0)",
  "foreground": "oklch(0.985 0 0)",
  "card": "oklch(0.205 0 0)",
  "card-foreground": "oklch(0.985 0 0)",
  "popover": "oklch(0.205 0 0)",
  "popover-foreground": "oklch(0.985 0 0)",
  "primary": "oklch(0.922 0 0)",
  "primary-foreground": "oklch(0.205 0 0)",
  "secondary": "oklch(0.269 0 0)",
  "secondary-foreground": "oklch(0.985 0 0)",
  "muted": "oklch(0.269 0 0)",
  "muted-foreground": "oklch(0.708 0 0)",
  "accent": "oklch(0.269 0 0)",
  "accent-foreground": "oklch(0.985 0 0)",
  "destructive": "oklch(0.704 0.191 22.216)",
  "border": "oklch(1 0 0 / 10%)",
  "input": "oklch(1 0 0 / 15%)",
  "ring": "oklch(0.556 0 0)",
  "chart-1": "oklch(0.87 0 0)",
  "chart-2": "oklch(0.556 0 0)",
  "chart-3": "oklch(0.439 0 0)",
  "chart-4": "oklch(0.371 0 0)",
  "chart-5": "oklch(0.269 0 0)",
  "sidebar": "oklch(0.205 0 0)",
  "sidebar-foreground": "oklch(0.985 0 0)",
  "sidebar-primary": "oklch(0.488 0.243 264.376)",
  "sidebar-primary-foreground": "oklch(0.985 0 0)",
  "sidebar-accent": "oklch(0.269 0 0)",
  "sidebar-accent-foreground": "oklch(0.985 0 0)",
  "sidebar-border": "oklch(1 0 0 / 10%)",
  "sidebar-ring": "oklch(0.556 0 0)"
}

export const initItem = (site: string) => ({
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "init",
  title: "shadcn-effect",
  description: "Effect UI, the theme, the helpers and components.json for shadcn-effect.",
  type: "registry:base",
  extends: "none",
  config: {
    style: "new-york",
    iconLibrary: "lucide",
    tailwind: { baseColor: "neutral" },
    registries: { "@shadcn-effect": `${site}/r/{name}.json` }
  },
  dependencies: [...effectDependencies, "shadcn", "class-variance-authority", "clsx", "tailwind-merge", "tw-animate-css"],
  registryDependencies: ["utils", "icon", "icons"].map((name) => registryUrl(name, site)),
  cssVars: { light, dark },
  css: {
    '@import "tw-animate-css"': {},
    '@import "shadcn/tailwind.css"': {},
    "@layer base": {
      "*": { "@apply border-border outline-ring/50": {} },
      body: { "@apply bg-background text-foreground": {} }
    }
  }
})
