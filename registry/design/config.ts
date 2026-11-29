/**
 * The design system: every option shadcn/ui's create page offers, the
 * defaults and presets, and the functions that turn a configuration into
 * theme variables and the `registry:base` item `shadcn init` installs.
 *
 * It follows shadcn/ui's `apps/v4/registry/config.ts`. There is one base,
 * Effect UI's kit, where shadcn/ui has Radix, Base UI and React Aria.
 *
 * The site and `scripts/build-registry.ts` both use it, so it imports only
 * JSON and runs under plain `node`.
 */
import fontData from "./fonts.json" with { type: "json" }
import themeData from "./themes.json" with { type: "json" }

export const STYLES = [
  { name: "vega", title: "Vega", description: "Clean, neutral, and familiar" },
  { name: "nova", title: "Nova", description: "Reduced padding and margins" },
  { name: "maia", title: "Maia", description: "Rounded, with generous spacing." },
  { name: "lyra", title: "Lyra", description: "Boxy and sharp. For mono fonts." },
  { name: "mira", title: "Mira", description: "Made for compact interfaces." },
  { name: "luma", title: "Luma", description: "Fluid, luminous, and soft." },
  { name: "sera", title: "Sera", description: "Editorial and typographic." },
  { name: "rhea", title: "Rhea", description: "Like Luma but compact." }
] as const
export type StyleName = (typeof STYLES)[number]["name"]

export const ICON_LIBRARIES = [
  { name: "lucide", title: "Lucide" },
  { name: "tabler", title: "Tabler Icons" },
  { name: "hugeicons", title: "HugeIcons" },
  { name: "phosphor", title: "Phosphor Icons" },
  { name: "remixicon", title: "Remix Icon" }
] as const
export type IconLibraryName = (typeof ICON_LIBRARIES)[number]["name"]

export interface ThemeDefinition {
  readonly name: string
  readonly title: string
  readonly cssVars: {
    readonly theme?: Readonly<Record<string, string>>
    readonly light?: Readonly<Record<string, string>>
    readonly dark?: Readonly<Record<string, string>>
  }
}

/** The base colors, then the accent themes that tint one. */
export const THEMES: ReadonlyArray<ThemeDefinition> = themeData

export const BASE_COLOR_NAMES = ["neutral", "stone", "zinc", "mauve", "olive", "mist", "taupe"] as const
export type BaseColorName = (typeof BASE_COLOR_NAMES)[number]

export const BASE_COLORS = THEMES.filter((theme) => (BASE_COLOR_NAMES as ReadonlyArray<string>).includes(theme.name))

/** A base color's own theme, and every accent theme. */
export const themesFor = (baseColor: string) =>
  THEMES.filter((theme) => theme.name === baseColor || !(BASE_COLOR_NAMES as ReadonlyArray<string>).includes(theme.name))

export interface FontDefinition {
  readonly name: string
  readonly title: string
  readonly type: "sans" | "mono" | "serif"
  readonly family: string
  readonly registryVariable: string
  readonly provider: string
  readonly import: string
  readonly dependency: string
  readonly subsets: ReadonlyArray<string>
  readonly weight?: ReadonlyArray<string>
}

export const FONTS: ReadonlyArray<FontDefinition> = fontData as ReadonlyArray<FontDefinition>

export const RADII = [
  { name: "default", label: "Default", value: "" },
  { name: "none", label: "None", value: "0" },
  { name: "small", label: "Small", value: "0.45rem" },
  { name: "medium", label: "Medium", value: "0.625rem" },
  { name: "large", label: "Large", value: "0.875rem" }
] as const
export type RadiusName = (typeof RADII)[number]["name"]

export const MENU_COLORS = [
  { value: "default", label: "Default" },
  { value: "inverted", label: "Inverted" },
  { value: "default-translucent", label: "Default Translucent" },
  { value: "inverted-translucent", label: "Inverted Translucent" }
] as const
export type MenuColor = (typeof MENU_COLORS)[number]["value"]

export const MENU_ACCENTS = [
  { value: "subtle", label: "Subtle" },
  { value: "bold", label: "Bold" }
] as const
export type MenuAccent = (typeof MENU_ACCENTS)[number]["value"]

export interface DesignConfig {
  readonly style: StyleName
  readonly iconLibrary: IconLibraryName
  readonly baseColor: BaseColorName
  readonly theme: string
  readonly chartColor: string
  readonly font: string
  /** A font name, or `"inherit"` for the body font. */
  readonly fontHeading: string
  readonly radius: RadiusName
  readonly menuColor: MenuColor
  readonly menuAccent: MenuAccent
  readonly rtl: boolean
}

export const DEFAULT_CONFIG: DesignConfig = {
  style: "nova",
  iconLibrary: "lucide",
  baseColor: "neutral",
  theme: "neutral",
  chartColor: "neutral",
  font: "geist",
  fontHeading: "inherit",
  radius: "default",
  menuColor: "default",
  menuAccent: "subtle",
  rtl: false
}

const preset = (
  style: StyleName,
  iconLibrary: IconLibraryName,
  font: string,
  extra: Partial<DesignConfig> = {}
): DesignConfig => ({ ...DEFAULT_CONFIG, style, iconLibrary, font, ...extra })

/** shadcn/ui's presets, one per style. */
export const PRESETS: ReadonlyArray<{ readonly name: string; readonly title: string; readonly description: string; readonly config: DesignConfig }> = [
  { name: "vega", title: "Vega", description: "Vega / Lucide / Inter", config: preset("vega", "lucide", "inter") },
  { name: "nova", title: "Nova", description: "Nova / Lucide / Geist", config: preset("nova", "lucide", "geist") },
  { name: "maia", title: "Maia", description: "Maia / Hugeicons / Figtree", config: preset("maia", "hugeicons", "figtree") },
  { name: "lyra", title: "Lyra", description: "Lyra / Phosphor / JetBrains Mono", config: preset("lyra", "phosphor", "jetbrains-mono") },
  { name: "mira", title: "Mira", description: "Mira / Hugeicons / Inter", config: preset("mira", "hugeicons", "inter") },
  { name: "luma", title: "Luma", description: "Luma / Lucide / Inter", config: preset("luma", "lucide", "inter") },
  {
    name: "sera",
    title: "Sera",
    description: "Sera / Lucide / Noto Sans + Playfair Display",
    config: preset("sera", "lucide", "noto-sans", {
      baseColor: "taupe",
      theme: "taupe",
      chartColor: "taupe",
      fontHeading: "playfair-display"
    })
  },
  { name: "rhea", title: "Rhea", description: "Rhea / Lucide / Inter", config: preset("rhea", "lucide", "inter") }
]

const pick = <A extends { readonly name: string }>(list: ReadonlyArray<A>, name: string, fallback: string): A =>
  list.find((item) => item.name === name) ?? list.find((item) => item.name === fallback)!

/** Reads a configuration from untrusted values, such as a URL's search, keeping the defaults for anything unknown. */
export const parseConfig = (input: Readonly<Record<string, string | undefined>>): DesignConfig => {
  const oneOf = <A extends string>(values: ReadonlyArray<A>, value: string | undefined, fallback: A): A =>
    value !== undefined && (values as ReadonlyArray<string>).includes(value) ? (value as A) : fallback
  const baseColor = oneOf(BASE_COLOR_NAMES, input["baseColor"], DEFAULT_CONFIG.baseColor)
  const themeNames = themesFor(baseColor).map((theme) => theme.name)
  const fontNames = FONTS.map((font) => font.name)
  return {
    style: oneOf(STYLES.map((style) => style.name), input["style"], DEFAULT_CONFIG.style),
    iconLibrary: oneOf(ICON_LIBRARIES.map((library) => library.name), input["iconLibrary"], DEFAULT_CONFIG.iconLibrary),
    baseColor,
    theme: oneOf(themeNames, input["theme"], baseColor),
    chartColor: oneOf(themeNames, input["chartColor"], oneOf(themeNames, input["theme"], baseColor)),
    font: oneOf(fontNames, input["font"], DEFAULT_CONFIG.font),
    fontHeading: oneOf(["inherit", ...fontNames], input["fontHeading"], "inherit"),
    radius: oneOf(RADII.map((radius) => radius.name), input["radius"], DEFAULT_CONFIG.radius),
    menuColor: oneOf(MENU_COLORS.map((color) => color.value), input["menuColor"], DEFAULT_CONFIG.menuColor),
    menuAccent: oneOf(MENU_ACCENTS.map((accent) => accent.value), input["menuAccent"], DEFAULT_CONFIG.menuAccent),
    rtl: input["rtl"] === "true"
  }
}

/** The configuration as URL search parameters, leaving out the defaults. */
export const configSearch = (config: DesignConfig) => {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(config)) {
    if (value !== DEFAULT_CONFIG[key as keyof DesignConfig]) search.set(key, String(value))
  }
  return search.toString()
}

/**
 * The theme's CSS variables: the base color, the accent theme over it, the
 * chart colors, the bold menu accent and the radius, as shadcn/ui merges them.
 */
export const themeVars = (config: DesignConfig) => {
  const baseColor = pick(BASE_COLORS, config.baseColor, "neutral")
  const theme = pick(THEMES, config.theme, config.baseColor)
  const light: Record<string, string> = { ...baseColor.cssVars.light, ...theme.cssVars.light }
  const dark: Record<string, string> = { ...baseColor.cssVars.dark, ...theme.cssVars.dark }
  const chart = pick(THEMES, config.chartColor, theme.name)
  for (let index = 1; index <= 5; index++) {
    const key = `chart-${index}`
    if (chart.cssVars.light?.[key] !== undefined) light[key] = chart.cssVars.light[key]!
    if (chart.cssVars.dark?.[key] !== undefined) dark[key] = chart.cssVars.dark[key]!
  }
  if (config.menuAccent === "bold") {
    light["accent"] = light["primary"]!
    light["accent-foreground"] = light["primary-foreground"]!
    dark["accent"] = dark["primary"]!
    dark["accent-foreground"] = dark["primary-foreground"]!
  }
  const radius = RADII.find((item) => item.name === config.radius)?.value
  light["radius"] = radius !== undefined && radius !== "" ? radius : (light["radius"] ?? "0.625rem")
  return { light, dark }
}

export const fontFor = (name: string) => FONTS.find((font) => font.name === name)

/** The classes `cn-menu-translucent` stands for, as shadcn/ui's menu transform merges them. */
export const MENU_TRANSLUCENT_CLASSES =
  "animate-none! relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-foreground/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground!"

const declarations = (vars: Readonly<Record<string, string>>) =>
  Object.fromEntries(Object.entries(vars).filter(([name]) => name !== "radius").map(([name, value]) => [`--${name}`, value]))

/**
 * CSS for the menu color: an inverted menu takes the dark theme's variables,
 * and a translucent one blurs what is behind it. The components mark their
 * menus with `cn-menu-target` and `cn-menu-translucent` for this.
 */
export const menuCss = (config: DesignConfig) => {
  const { dark } = themeVars(config)
  const inverted = config.menuColor === "inverted" || config.menuColor === "inverted-translucent"
  const translucent = config.menuColor === "default-translucent" || config.menuColor === "inverted-translucent"
  return {
    ...(inverted ? { ".cn-menu-target": { ...declarations(dark), "color-scheme": "dark" } } : {}),
    ...(translucent ? { ".cn-menu-translucent": { [`@apply ${MENU_TRANSLUCENT_CLASSES}`]: {} } } : {})
  }
}

/** Where a configuration's components live: one static tree per style and icon library. */
export const treeUrl = (site: string, config: Pick<DesignConfig, "style" | "iconLibrary">) =>
  `${site}/r/${config.style}/${config.iconLibrary}`

/**
 * The `registry:base` item for a configuration: it writes `components.json`
 * (style, icon library, menu settings and the `@shadcn-effect` registry for
 * this style and icon library), installs Effect UI, the theme's variables,
 * the fonts and the helpers.
 */
export const registryBase = (config: DesignConfig, site: string, effectDependencies: ReadonlyArray<string>) => {
  const tree = treeUrl(site, config)
  const { light, dark } = themeVars(config)
  const body = fontFor(config.font)
  const heading = config.fontHeading === "inherit" || config.fontHeading === config.font ? undefined : fontFor(config.fontHeading)
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `effect-${config.style}`,
    title: `Effect UI ${config.style}`,
    description: "Effect UI, the theme, the fonts and components.json for a shadcn/effect configuration.",
    type: "registry:base",
    extends: "none",
    config: {
      style: `effect-${config.style}`,
      iconLibrary: config.iconLibrary,
      rtl: config.rtl,
      menuColor: config.menuColor,
      menuAccent: config.menuAccent,
      tailwind: { baseColor: config.baseColor },
      registries: { "@shadcn-effect": `${tree}/{name}.json` }
    },
    dependencies: [...effectDependencies, "shadcn", "class-variance-authority", "clsx", "tailwind-merge", "tw-animate-css"],
    registryDependencies: [
      `${tree}/utils.json`,
      `${tree}/icon.json`,
      `${tree}/icons.json`,
      ...(body === undefined ? [] : [`${site}/r/fonts/font-${body.name}.json`]),
      ...(heading === undefined ? [] : [`${site}/r/fonts/font-heading-${heading.name}.json`])
    ],
    cssVars: {
      theme: heading === undefined ? { "font-heading": `var(${body?.registryVariable ?? "--font-sans"})` } : {},
      light,
      dark
    },
    css: {
      '@import "tw-animate-css"': {},
      '@import "shadcn/tailwind.css"': {},
      "@layer base": {
        "*": { "@apply border-border outline-ring/50": {} },
        body: { "@apply bg-background text-foreground": {} }
      },
      ...menuCss(config)
    }
  }
}

/** A font as a `registry:font` item, for the body or for headings. */
export const registryFont = (font: FontDefinition, role: "body" | "heading") => ({
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: role === "body" ? `font-${font.name}` : `font-heading-${font.name}`,
  title: role === "body" ? font.title : `${font.title} (Heading)`,
  type: "registry:font",
  font: {
    family: font.family,
    provider: font.provider,
    variable: role === "body" ? font.registryVariable : "--font-heading",
    ...(font.weight === undefined ? {} : { weight: [...font.weight] }),
    subsets: [...font.subsets],
    import: font.import,
    dependency: font.dependency
  }
})
