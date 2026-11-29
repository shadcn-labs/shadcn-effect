/**
 * Registry facts shared by the site and `scripts/build-registry.ts`.
 * No imports, so plain `node` can load it.
 */

/** Where the site, and so the registry under `/r`, is served. */
export const SITE_URL = "https://shadcn-effect.dev"

export const registryUrl = (name: string, site: string = SITE_URL) => `${site}/r/${name}.json`

/** The Effect UI snapshot the components are written against. Effect UI isn't on npm yet. */
export const EFFECT_UI_SHA = "0c871f7"

export const effectDependencies = [
  "effect",
  `@effect/ui@https://pkg.pr.new/Effect-TS/ui/@effect/ui@${EFFECT_UI_SHA}`,
  `@effect/ui-kit@https://pkg.pr.new/Effect-TS/ui/@effect/ui-kit@${EFFECT_UI_SHA}`
]

/** One file in `registry/items/*.json`: a component, its files and its examples. */
export interface ItemMeta {
  readonly name: string
  /** `"registry:block"` for a page-sized composition under `blocks/`; a component otherwise. */
  readonly type?: "registry:ui" | "registry:block"
  /** For a block: where the Blocks page lists it, such as "login" or "sidebar". */
  readonly category?: string
  readonly title: string
  readonly description: string
  /** The `@effect/ui-kit` export it builds on, if any. */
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
