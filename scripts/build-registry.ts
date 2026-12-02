/**
 * Writes the registry into `public/r`:
 *
 * - `r/<name>.json`: every component, example, block and helper, with its
 *   files and its dependencies, which point at items of the same registry.
 * - `r/init.json`: the `registry:base` item for `shadcn init`.
 * - `r/registry.json`: the index of every item.
 *
 * Every component also depends on `effect`, which holds `effect/ui`,
 * `effect/ui/html` and `effect/ui/kit`.
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises"
import * as path from "node:path"
import { initItem } from "../registry/init.ts"
import { effectDependencies, type ItemMeta, libItems, pascalCase, registryUrl, SITE_URL } from "../registry/meta.ts"

const root = path.join(import.meta.dirname, "..")
const base = "registry/new-york"
const out = path.join(root, "public/r")
// `SITE_URL=http://localhost:4000 pnpm registry:build` builds a registry whose
// items point at each other on a local server, to try `shadcn add` before deploying.
const site = SITE_URL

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
const provided: Record<string, true> = { effect: true }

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

// The items; dependencies by name.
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

const write = async (file: string, data: unknown) => {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify(data, null, 2) + "\n")
}

const items = entries.map((entry) => ({
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: entry.name,
  type: entry.type,
  title: entry.title,
  description: entry.description,
  dependencies: entry.dependencies,
  registryDependencies: entry.registryDependencies.map((name) => registryUrl(name, site)),
  files: entry.files.map((file) => ({
    path: `${base}/${file}`,
    type: fileType(file),
    content: sources.get(file)!,
    ...target(file)
  }))
}))

const index = (items: ReadonlyArray<{ readonly name: string; readonly type: string; readonly title: string; readonly description?: string }>) => ({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "shadcn-effect",
  homepage: site,
  items: items.map(({ name, type, title, description }) => ({ name, type, title, ...(description === undefined ? {} : { description }) }))
})

await rm(out, { recursive: true, force: true })

const init = initItem(site)
await Promise.all([...items, init].map((item) => write(path.join(out, `${item.name}.json`), item)))
await write(path.join(out, "registry.json"), index([...items, init]))

console.log(`registry: ${items.length} items and init`)
