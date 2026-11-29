/**
 * Writes `registry/new-york/lib/icons.ts`: every icon the components and
 * examples use, in all five of shadcn/ui's icon libraries, under the names
 * shadcn/ui uses (lucide's, with an `Icon` suffix, such as `ChevronDownIcon`).
 *
 * Which icon of each library stands for a name comes from
 * `registry/icon-map.json`, harvested from shadcn/ui's `IconPlaceholder`s,
 * then `registry/icon-overrides.json`, then a guess from the name. A name no
 * library has falls back to lucide's drawing.
 *
 * `scripts/build-registry.ts` writes each library's own `lib/icons.ts` into
 * the registry from the same data, with `iconFile`.
 */
import * as hugeicons from "@hugeicons/core-free-icons"
import { readdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import * as path from "node:path"

const require = createRequire(import.meta.url)
const root = path.join(import.meta.dirname, "..")

export const libraries = ["lucide", "tabler", "hugeicons", "phosphor", "remixicon"] as const
export type Library = (typeof libraries)[number]

export interface IconData {
  readonly viewBox: string
  readonly stroke: boolean
  readonly nodes: ReadonlyArray<readonly [string, Record<string, string>]>
}

type Mapping = Partial<Record<Library, string>>

const kebab = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])([0-9])/g, "$1-$2")
    .toLowerCase()

const svgNodes = (svg: string): IconData["nodes"] =>
  [...svg.matchAll(/<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)\/?>/g)].map(([, tag, attrs]) => [
    tag!,
    Object.fromEntries(
      [...attrs!.matchAll(/([a-zA-Z-:]+)="([^"]*)"/g)]
        .filter(([, name]) => name !== "fill" && name !== "stroke" && !name!.startsWith("data-"))
        .map(([, name, value]) => [name!, value!])
    )
  ])

// Each library's lookup: a name in its own convention to the drawing, or undefined.
const lucide = require("lucide") as Record<string, ReadonlyArray<readonly [string, Record<string, string | number>]>>
const tablerNodes = JSON.parse(
  await readFile(path.join(root, "node_modules/@tabler/icons/tabler-nodes-outline.json"), "utf8")
) as Record<string, ReadonlyArray<readonly [string, Record<string, string>]>>
const huge = hugeicons as unknown as Record<string, ReadonlyArray<readonly [string, Record<string, string>]>>
const phosphorDir = path.join(root, "node_modules/@phosphor-icons/core/assets/regular")
const remixDir = path.join(root, "node_modules/remixicon/icons")
const remixFiles = new Map<string, string>()
for (const category of await readdir(remixDir)) {
  for (const file of await readdir(path.join(remixDir, category))) remixFiles.set(file.replace(/\.svg$/, ""), path.join(remixDir, category, file))
}

const stringify = (attrs: Record<string, string | number>) =>
  Object.fromEntries(
    Object.entries(attrs)
      .filter(([key]) => key !== "key" && key !== "stroke" && key !== "strokeWidth" && key !== "fill")
      .map(([key, value]) => [key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), String(value)])
  )

const load: Record<Library, (name: string) => Promise<IconData | undefined>> = {
  lucide: async (name) => {
    const node = lucide[name.replace(/Icon$/, "")] ?? lucide[name]
    return node === undefined ? undefined : { viewBox: "0 0 24 24", stroke: true, nodes: node.map(([tag, attrs]) => [tag, stringify(attrs)]) }
  },
  tabler: async (name) => {
    const node = tablerNodes[kebab(name.replace(/^Icon/, ""))]
    return node === undefined ? undefined : { viewBox: "0 0 24 24", stroke: true, nodes: node.map(([tag, attrs]) => [tag, stringify(attrs)]) }
  },
  hugeicons: async (name) => {
    const node = huge[name]
    return node === undefined ? undefined : { viewBox: "0 0 24 24", stroke: true, nodes: node.map(([tag, attrs]) => [tag, stringify(attrs)]) }
  },
  phosphor: async (name) => {
    const file = path.join(phosphorDir, `${kebab(name.replace(/Icon$/, ""))}.svg`)
    try {
      return { viewBox: "0 0 256 256", stroke: false, nodes: svgNodes(await readFile(file, "utf8")) }
    } catch {
      return undefined
    }
  },
  remixicon: async (name) => {
    const file = remixFiles.get(kebab(name.replace(/^Ri/, "")))
    return file === undefined ? undefined : { viewBox: "0 0 24 24", stroke: false, nodes: svgNodes(await readFile(file, "utf8")) }
  }
}

// The names a library would give a lucide icon, when no mapping says.
const guesses: Record<Library, (base: string) => ReadonlyArray<string>> = {
  lucide: (base) => [base],
  tabler: (base) => [`Icon${base}`],
  hugeicons: (base) => [`${base}Icon`, `${base}01Icon`],
  phosphor: (base) => [`${base}Icon`],
  remixicon: (base) => [`Ri${base}Line`, `Ri${base}Fill`]
}

const used = async (): Promise<Set<string>> => {
  const names = new Set<string>()
  const walk = async (dir: string): Promise<void> => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) await walk(file)
      else if (entry.name.endsWith(".ts") && entry.name !== "icons.ts") {
        const source = await readFile(file, "utf8")
        for (const [, list] of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@\/registry\/new-york\/lib\/icons"/g)) {
          for (const name of list!.split(",").map((part) => part.replace(/^type\s+/, "").trim()).filter(Boolean)) names.add(name)
        }
      }
    }
  }
  await walk(path.join(root, "registry/new-york"))
  await walk(path.join(root, "src"))
  return names
}

/** Every icon, with its drawing in each library. */
export const buildIcons = async (): Promise<Map<string, Record<Library, IconData>>> => {
  const map = JSON.parse(await readFile(path.join(root, "registry/icon-map.json"), "utf8")) as Record<string, Mapping>
  const overrides = JSON.parse(await readFile(path.join(root, "registry/icon-overrides.json"), "utf8")) as Record<string, Mapping>
  const names = new Set([...Object.keys(map), ...Object.keys(overrides), ...(await used())])
  const icons = new Map<string, Record<Library, IconData>>()
  const missing: Array<string> = []
  for (const name of [...names].sort()) {
    const mapping = { ...map[name], ...overrides[name] }
    const base = name.replace(/Icon$/, "")
    const lucideData = await load.lucide(mapping.lucide ?? name)
    if (lucideData === undefined) {
      missing.push(`${name} (lucide)`)
      continue
    }
    const entry = { lucide: lucideData } as Record<Library, IconData>
    for (const library of libraries.slice(1)) {
      const candidates = mapping[library] !== undefined ? [mapping[library]!] : guesses[library](base)
      let data: IconData | undefined
      for (const candidate of candidates) {
        data = await load[library](candidate)
        if (data !== undefined) break
      }
      if (data === undefined) missing.push(`${name} (${library})`)
      entry[library] = data ?? lucideData
    }
    icons.set(name, entry)
  }
  if (missing.length > 0) console.warn(`icons drawn with lucide instead: ${missing.join(", ")}`)
  return icons
}

const literal = (data: IconData) => JSON.stringify(data)

/** `lib/icons.ts` for one library, as the registry ships it. */
export const iconFile = (icons: Map<string, Record<Library, IconData>>, library: Library) =>
  [
    `// ${library} icons under shadcn/ui's names. Draw one with \`Icon(h, ChevronDownIcon)\` from "@/registry/new-york/lib/icon".`,
    `import type { IconData } from "@/registry/new-york/lib/icon"`,
    "",
    ...[...icons].map(([name, data]) => `export const ${name}: IconData = ${literal(data[library])}`),
    ""
  ].join("\n")

if (import.meta.main) {
  const icons = await buildIcons()
  const source = [
    "// Generated by scripts/build-icons.ts. Do not edit: add a name to an import and run `pnpm icons`.",
    "// Every icon in all five libraries; the registry ships each library's own file.",
    `import type { IconSet } from "@/registry/new-york/lib/icon"`,
    "",
    ...[...icons].map(
      ([name, data]) => `export const ${name}: IconSet = {${libraries.map((library) => `${library}:${literal(data[library])}`).join(",")}}`
    ),
    ""
  ].join("\n")
  await writeFile(path.join(root, "registry/new-york/lib/icons.ts"), source)
  console.log(`lib/icons.ts: ${icons.size} icons`)
}
