/**
 * Writes the registry into `public/r`:
 *
 * - `r/<style>/<iconLibrary>/<name>.json`: every component, example and
 *   helper, with the style's classes inlined and the icon library's icons,
 *   for each of the 8 styles and 5 icon libraries. Their dependencies point
 *   at items of the same tree.
 * - `r/<name>.json`: the default tree (`DEFAULT_CONFIG`), for short URLs.
 * - `r/fonts/font-<name>.json` and `r/fonts/font-heading-<name>.json`.
 * - `r/init/<preset>.json`: the `registry:base` item of each preset, for
 *   `shadcn init` without a server. The server's `/init` builds one for any
 *   configuration.
 *
 * Every component also depends on `effect`, `@effect/ui` and `@effect/ui-kit`.
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises"
import * as path from "node:path"
import { buildIcons, iconFile, type Library, libraries } from "./build-icons.ts"
import {
  DEFAULT_CONFIG,
  FONTS,
  PRESETS,
  registryBase,
  registryFont,
  STYLES,
  treeUrl
} from "../registry/design/config.ts"
import { parseStyle, resolveStyle } from "../registry/design/resolve.ts"
import { effectDependencies, type ItemMeta, libItems, pascalCase, SITE_URL } from "../registry/meta.ts"

const root = path.join(import.meta.dirname, "..")
const base = "registry/new-york"
const out = path.join(root, "public/r")
// `SITE_URL=http://localhost:4000 pnpm registry:build` builds a registry whose
// items point at each other on a local server, to try `shadcn add` before deploying.
const site = process.env["SITE_URL"] ?? SITE_URL

const metas: Array<ItemMeta> = await Promise.all(
  (await readdir(path.join(root, "registry/items")))
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map(async (file) => JSON.parse(await readFile(path.join(root, "registry/items", file), "utf8")) as ItemMeta)
)

const sources = new Map<string, string>()
const allFiles = [
  ...libItems.flatMap((item) => item.files),
  ...metas.flatMap((meta) => [...meta.files, ...meta.examples.map((example) => `examples/${example.name}.ts`)])
]
for (const file of allFiles) {
  if (file === "lib/icons.ts") continue
  sources.set(file, await readFile(path.join(root, base, file), "utf8"))
}
for (const meta of metas) {
  for (const example of meta.examples) {
    if (!sources.get(`examples/${example.name}.ts`)!.includes(`export const ${pascalCase(example.name)} =`)) {
      throw new Error(`examples/${example.name}.ts must export ${pascalCase(example.name)}`)
    }
  }
}

const known = new Set([...libItems.map((item) => item.name), ...metas.map((meta) => meta.name)])
// Packages every component gets through `effectDependencies`.
const provided: Record<string, true> = { effect: true, "@effect/ui": true, "@effect/ui-kit": true }

/**
 * What a set of files imports: this registry's items, from
 * `@/registry/new-york/{ui,lib}/<name>`, and npm packages, from bare specifiers.
 */
const imports = (owner: string, paths: ReadonlyArray<string>) => {
  const items = new Set<string>()
  const packages = new Set<string>()
  for (const file of paths) {
    const source = sources.get(file)
    if (source === undefined) continue
    for (const [, specifier] of source.matchAll(/from "([^"]+)"/g)) {
      const item = /^@\/registry\/new-york\/(?:ui|lib)\/([\w-]+)$/.exec(specifier!)?.[1]
      if (specifier!.startsWith("@/registry/new-york/blocks/") || specifier!.startsWith("@/registry/new-york/examples/")) continue
      if (item !== undefined) {
        if (!known.has(item)) throw new Error(`${file} imports ${specifier}, which isn't a registry item`)
        if (item !== owner) items.add(item)
      } else if (!specifier!.startsWith(".") && !specifier!.startsWith("@/")) {
        const name = specifier!.split("/").slice(0, specifier!.startsWith("@") ? 2 : 1).join("/")
        if (provided[name] !== true) packages.add(name)
      }
    }
  }
  return { items, packages }
}

interface Entry {
  readonly name: string
  readonly type: string
  readonly title: string
  readonly description: string
  readonly dependencies: ReadonlyArray<string>
  readonly registryDependencies: ReadonlyArray<string>
  readonly files: ReadonlyArray<string>
}

const fileType = (file: string) =>
  file.startsWith("ui/")
    ? "registry:ui"
    : file.startsWith("lib/")
    ? "registry:lib"
    : file.startsWith("blocks/")
    ? "registry:block"
    : "registry:example"

const target = (file: string) =>
  file.startsWith("examples/")
    ? { target: `components/examples/${path.basename(file)}` }
    : file.startsWith("blocks/")
    ? { target: `components/blocks/${file.slice("blocks/".length)}` }
    : {}

// The items, independent of style and icon library; dependencies by name.
const entries: Array<Entry> = [
  ...libItems.map((item) => ({
    name: item.name,
    type: "registry:lib",
    title: item.title,
    description: item.description,
    dependencies: [...item.dependencies],
    registryDependencies: "registryDependencies" in item ? [...item.registryDependencies] : [],
    files: [...item.files]
  })),
  ...metas.map((meta) => {
    const used = imports(meta.name, meta.files)
    return {
      name: meta.name,
      type: meta.type ?? "registry:ui",
      title: meta.title,
      description: meta.description,
      dependencies: [...effectDependencies, ...new Set([...(meta.dependencies ?? []), ...used.packages])],
      registryDependencies: [...new Set([...(meta.registryDependencies ?? []), ...used.items])],
      files: [...meta.files]
    }
  }),
  ...metas.flatMap((meta) =>
    meta.examples.map((example) => {
      const used = imports(example.name, [`examples/${example.name}.ts`])
      return {
        name: example.name,
        type: "registry:example",
        title: `${meta.title}: ${example.title}`,
        description: example.description ?? meta.description,
        dependencies: [...effectDependencies, ...used.packages],
        registryDependencies: [...new Set([meta.name, ...used.items])],
        files: [`examples/${example.name}.ts`]
      }
    })
  )
]

const icons = await buildIcons()
const styles = new Map(
  await Promise.all(
    STYLES.map(async (style) =>
      [style.name, parseStyle(await readFile(path.join(root, `registry/styles/style-${style.name}.css`), "utf8"))] as const
    )
  )
)

const write = async (file: string, data: unknown) => {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify(data, null, 2) + "\n")
}

/** Every item of one tree, with dependencies pointing at `url`. */
const tree = (style: (typeof STYLES)[number]["name"], library: Library, url: string) => {
  const classes = styles.get(style)!
  const content = (file: string) =>
    file === "lib/icons.ts" ? iconFile(icons, library) : resolveStyle(sources.get(file)!, classes)
  return entries.map((entry) => ({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: entry.name,
    type: entry.type,
    title: entry.title,
    description: entry.description,
    dependencies: entry.dependencies,
    registryDependencies: entry.registryDependencies.map((name) => `${url}/${name}.json`),
    files: entry.files.map((file) => ({
      path: `${base}/${file}`,
      type: fileType(file),
      content: content(file),
      ...target(file)
    }))
  }))
}

const index = (items: ReadonlyArray<{ readonly name: string; readonly type: string; readonly title: string; readonly description?: string }>) => ({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "shadcn-effect",
  homepage: site,
  items: items.map(({ name, type, title, description }) => ({ name, type, title, ...(description === undefined ? {} : { description }) }))
})

await rm(out, { recursive: true, force: true })

for (const style of STYLES) {
  for (const library of libraries) {
    const url = treeUrl(site, { style: style.name, iconLibrary: library })
    const items = tree(style.name, library, url)
    const dir = path.join(out, style.name, library)
    await Promise.all(items.map((item) => write(path.join(dir, `${item.name}.json`), item)))
    await write(path.join(dir, "registry.json"), index(items))
  }
}

// The default tree again at the top, so `r/button.json` works.
const defaults = tree(DEFAULT_CONFIG.style, DEFAULT_CONFIG.iconLibrary, `${site}/r`)
await Promise.all(defaults.map((item) => write(path.join(out, `${item.name}.json`), item)))

const fonts = FONTS.flatMap((font) => [registryFont(font, "body"), registryFont(font, "heading")])
await Promise.all(fonts.map((font) => write(path.join(out, "fonts", `${font.name}.json`), font)))

const inits = PRESETS.map((preset) => ({ ...registryBase(preset.config, site, effectDependencies), name: preset.name }))
await Promise.all(inits.map((item) => write(path.join(out, "init", `${item.name}.json`), item)))
// `r/style.json` initialises the default configuration.
await write(path.join(out, "style.json"), registryBase(DEFAULT_CONFIG, site, effectDependencies))

await write(path.join(out, "registry.json"), index([...defaults, ...fonts, ...inits]))

console.log(
  `registry: ${STYLES.length * libraries.length} trees of ${entries.length} items, ${fonts.length} fonts, ${inits.length} presets`
)
