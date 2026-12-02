import type { Html } from "effect/ui/html"
import { Icon as RegistryIcon, type IconSet } from "@/registry/new-york/lib/icon"

/**
 * An icon in the site's own interface: always its Lucide drawing, as on the
 * other Shadcn Labs sites. One `<svg>`, unlike the registry's `Icon`, which
 * draws every icon library and lets CSS show the picked one.
 *
 * `Icon(h, ChevronDownIcon, { class: "size-3" })`
 */
export const Icon = <Msg>(h: Html.H<Msg>, icon: IconSet, options: { readonly class?: string | undefined } = {}) =>
  RegistryIcon(h, icon.lucide, options)
