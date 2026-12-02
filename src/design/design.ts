import { Command } from "effect/ui"
import { Effect, Schema } from "effect"
import {
  BASE_COLOR_NAMES,
  type DesignConfig,
  fontFor,
  ICON_LIBRARIES,
  MENU_ACCENTS,
  MENU_COLORS,
  RADII,
  STYLES,
  themeVars
} from "@/registry/design/config"

/** A design configuration, as a Schema, for Models and shared state. */
export const DesignConfigSchema = Schema.Struct({
  style: Schema.Literals(STYLES.map((style) => style.name)),
  iconLibrary: Schema.Literals(ICON_LIBRARIES.map((library) => library.name)),
  baseColor: Schema.Literals(BASE_COLOR_NAMES),
  theme: Schema.String,
  chartColor: Schema.String,
  font: Schema.String,
  fontHeading: Schema.String,
  radius: Schema.Literals(RADII.map((radius) => radius.name)),
  menuColor: Schema.Literals(MENU_COLORS.map((color) => color.value)),
  menuAccent: Schema.Literals(MENU_ACCENTS.map((accent) => accent.value)),
  rtl: Schema.Boolean
}) satisfies Schema.Codec<DesignConfig, unknown>

const block = (selector: string, vars: Readonly<Record<string, string>>) =>
  `${selector}{${Object.entries(vars).map(([name, value]) => `--${name}:${value};`).join("")}}`

/** Where the picked fonts apply: every preview, but not a component preview's tabs and code. */
export const DESIGN_SCOPE = "[data-demo]:not([data-slot=component-preview]),[data-design-scope]"

/** The theme's variables and fonts for a configuration, as CSS. */
export const designCss = (config: DesignConfig) => {
  const { light, dark } = themeVars(config)
  const body = fontFor(config.font)
  const heading = config.fontHeading === "inherit" ? undefined : fontFor(config.fontHeading)
  const fonts: Record<string, string> = {}
  if (body !== undefined) {
    fonts[`design-${body.registryVariable.slice(2)}`] = body.family
    fonts["design-font-sans"] = body.family
  }
  if (heading !== undefined) fonts["design-font-heading"] = heading.family
  const inverted = config.menuColor === "inverted" || config.menuColor === "inverted-translucent"
  return [
    block(":root", light),
    // The picked fonts dress the previews only: the site's own text stays in Goeist.
    Object.keys(fonts).length === 0 ? "" : block(DESIGN_SCOPE, fonts),
    block(".dark", dark),
    inverted ? `${block(".cn-menu-target", dark)}.cn-menu-target{color-scheme:dark}` : ""
  ].join("")
}

/** What `<html>` carries for a configuration: the style's class and the attributes CSS reads. */
export const designAttributes = (config: DesignConfig) => ({
  className: `style-${config.style}`,
  attributes: {
    "data-icon-library": config.iconLibrary,
    "data-menu-color": config.menuColor,
    "data-menu-accent": config.menuAccent,
    dir: config.rtl ? "rtl" : "ltr"
  }
})

/** Where the configuration is kept between visits. `index.html` reads the same keys before the first paint. */
export const STORAGE_KEY = "shadcn-effect:design"

/** Applies a configuration to the page and keeps it for the next visit. */
export const ApplyDesign = Command.make("ApplyDesign", { args: { config: DesignConfigSchema } }, ({ config }) =>
  Effect.sync(() => {
    const html = document.documentElement
    const { attributes, className } = designAttributes(config)
    for (const name of [...html.classList]) if (name.startsWith("style-")) html.classList.remove(name)
    html.classList.add(className)
    for (const [name, value] of Object.entries(attributes)) html.setAttribute(name, value)
    const css = designCss(config)
    let style = document.getElementById("design-theme")
    if (style === null) {
      style = document.createElement("style")
      style.id = "design-theme"
      document.head.append(style)
    }
    style.textContent = css
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ config, className, attributes, css }))
  }))

/** The configuration kept from the last visit, if any. */
export const readSavedConfig = (): unknown => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")?.config ?? null
  } catch {
    return null
  }
}
