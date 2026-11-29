/**
 * Turns the `cn-*` classes the components are written with into one style's
 * Tailwind classes, as shadcn/ui's registry build does: each style file
 * (`registry/styles/style-<name>.css`) defines every `cn-*` class with
 * `@apply`, and a component installed in that style has the classes inlined.
 *
 * `cn-menu-target` and `cn-menu-translucent` stay: the menu color is CSS the
 * `registry:base` item adds (see `menuCss` in `config.ts`).
 */

const kept: Record<string, true> = { "cn-menu-target": true, "cn-menu-translucent": true }

/** The classes each `cn-*` class of a style file applies. */
export const parseStyle = (css: string): ReadonlyMap<string, string> => {
  // Headings take the heading font, which the `registry:base` item defines as `--font-heading`.
  const classes = new Map<string, string>([
    ["cn-font-heading", "font-heading"],
    // Arrows point the other way in a right-to-left page.
    ["cn-rtl-flip", "rtl:rotate-180"]
  ])
  for (const [, name, body] of css.matchAll(/\.(cn-[a-z0-9-]+)\s*\{\s*@apply\s+([^;]+);\s*\}/g)) {
    classes.set(name!, body!.trim().replace(/\s+/g, " "))
  }
  return classes
}

/**
 * A source file with every `cn-*` class replaced by the style's classes, or
 * dropped when the style defines none, and the whitespace of each changed
 * string tidied.
 */
export const resolveStyle = (source: string, classes: ReadonlyMap<string, string>): string =>
  source.replace(/"([^"\n]*\bcn-[a-z0-9-]+[^"\n]*)"/g, (_, text: string) => {
    const resolved = text
      .split(/(\s+)/)
      .map((token) => (/^cn-[a-z0-9-]+$/.test(token) && kept[token] !== true ? (classes.get(token) ?? "") : token))
      .join("")
      .replace(/\s+/g, " ")
      .trim()
    return `"${resolved}"`
  })
