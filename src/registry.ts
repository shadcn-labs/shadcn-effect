import { Component, type View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { type ItemMeta, pascalCase } from "@/registry/meta"

const allItems: ReadonlyArray<ItemMeta> = Object.values(
  import.meta.glob<ItemMeta>("/registry/items/*.json", { eager: true, import: "default" })
).sort((a, b) => a.title.localeCompare(b.title))

/** Every component of the registry, from `registry/items/*.json`, by title. */
export const items: ReadonlyArray<ItemMeta> = allItems.filter((item) => item.type !== "registry:block")

/** Every block: a page-sized composition under `registry/new-york/blocks`. */
export const blockItems: ReadonlyArray<ItemMeta> = allItems.filter((item) => item.type === "registry:block")

export const itemByName = new Map(allItems.map((item) => [item.name, item]))

/** A demo as the page calls it: no props, one per page per name. */
export type Demo = (<Msg>(h: Html.H<Msg>, options: { readonly key?: string }) => View.Child<Msg, never>) & {
  readonly preload: () => Promise<void>
}

// Each module loads in a chunk of its own. A page marks the ones it shows
// with `data-demo`, and `main.ts` loads them before it hydrates.
const lazyModules = (modules: Record<string, () => Promise<Record<string, unknown>>>): ReadonlyMap<string, Demo> =>
  new Map(
    Object.entries(modules).map(([path, load]) => {
      const name = path.slice(path.lastIndexOf("/") + 1, -".ts".length)
      const exportName = pascalCase(name)
      const lazy = Component.lazy(exportName, () => load().then((module) => module[exportName] as Component.Any))
      return [name, lazy as unknown as Demo]
    })
  )

/** Every example of `registry/new-york/examples`, by file name. */
export const demos = lazyModules(import.meta.glob<Record<string, unknown>>("/registry/new-york/examples/*.ts"))

/** Every block of `registry/new-york/blocks/<name>.ts`, by name. */
export const blocks = lazyModules(import.meta.glob<Record<string, unknown>>("/registry/new-york/blocks/*.ts"))

/** An example or a block, by name. */
export const renderable = (name: string) => demos.get(name) ?? blocks.get(name)
