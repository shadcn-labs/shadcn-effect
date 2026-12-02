/**
 * Registry facts shared by the site and `scripts/build-registry.ts`.
 * No imports, so plain `node` can load it.
 */

export const FALLBACK_SITE_ORIGIN = "https://shadcn-effect.com"

/**
 * Where the site, and so the registry under `/r`, is served, as shadcn-cssinjs
 * decides it: the dev server in development; in production, Vercel's
 * production domain, else `SITE_URL`, else shadcn-effect.com.
 */
export const getBaseUrl = (production: boolean = process.env["NODE_ENV"] === "production"): string => {
  if (!production) {
    return "http://localhost:5173"
  }

  if (process.env["VERCEL_PROJECT_PRODUCTION_URL"]) {
    return `https://${process.env["VERCEL_PROJECT_PRODUCTION_URL"]}`
  }

  return process.env["SITE_URL"] ?? FALLBACK_SITE_ORIGIN
}

/** Vite writes the base URL it worked out into the site's code, so the browser, which has no `process.env`, gets the server's. */
declare const __SITE_URL__: string | undefined

export const SITE_URL: string = typeof __SITE_URL__ === "string" ? __SITE_URL__ : getBaseUrl()

export const registryUrl = (name: string, site: string = SITE_URL) => `${site}/r/${name}.json`

/** Effect UI, its HTML host and the headless kit ship in `effect` itself, from 4.2. */
export const effectDependencies = ["effect@^4.2.0"]

/** One file in `registry/items/*.json`: a component, its files and its examples. */
export interface ItemMeta {
  readonly name: string
  /** `"registry:block"` for a page-sized composition under `blocks/`; a component otherwise. */
  readonly type?: "registry:ui" | "registry:block"
  /** For a block: where the Blocks page lists it, such as "login" or "sidebar". */
  readonly category?: string
  readonly title: string
  readonly description: string
  /** The `effect/ui/kit` export it builds on, if any. */
  readonly kit?: string
  readonly dependencies?: ReadonlyArray<string>
  /** Other items of this registry, by name. */
  readonly registryDependencies?: ReadonlyArray<string>
  /** Paths under `registry/new-york/`. */
  readonly files: ReadonlyArray<string>
  readonly examples: ReadonlyArray<ExampleMeta>
}

export interface ExampleMeta {
  /** The file `registry/new-york/examples/<name>.ts`, exporting `PascalCase(name)`. */
  readonly name: string
  readonly title: string
  readonly description?: string
}

/** Library items every component may depend on. */
export const libItems = [
  {
    name: "utils",
    title: "utils",
    description: "The cn helper: clsx and tailwind-merge.",
    dependencies: ["clsx", "tailwind-merge"],
    files: ["lib/utils.ts"]
  },
  {
    name: "icon",
    title: "icon",
    description: "Draws an icon from lib/icons with an Effect UI view builder.",
    dependencies: [],
    registryDependencies: ["utils"],
    files: ["lib/icon.ts"]
  },
  {
    name: "icons",
    title: "icons",
    description: "The icons the components draw, in the configured icon library, under shadcn/ui's names.",
    dependencies: [],
    registryDependencies: ["icon"],
    files: ["lib/icons.ts"]
  }
] as const

export const pascalCase = (name: string) =>
  name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())
