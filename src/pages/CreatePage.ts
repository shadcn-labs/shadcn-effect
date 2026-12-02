import { Command, Head, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import {
  BASE_COLORS,
  configSearch,
  DEFAULT_CONFIG,
  type DesignConfig,
  FONTS,
  ICON_LIBRARIES,
  MENU_ACCENTS,
  MENU_COLORS,
  parseConfig,
  PRESETS,
  RADII,
  STYLES,
  themesFor
} from "@/registry/design/config"
import { Icon, type IconLibraryName } from "@/registry/new-york/lib/icon"
import { ArrowRightIcon, BellIcon, CheckIcon, SearchIcon, SettingsIcon, StarIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { SITE_URL } from "@/registry/meta"
import { CommandLine } from "#site/components/InstallCommand"
import { DesignConfigSchema } from "#site/design/design"
import { DesignProvider, requestDesign } from "#site/design/DesignProvider"
import { renderable } from "#site/registry"

/** The examples the preview shows, where they exist, in columns. */
const previews = [
  "card-demo",
  "field-demo",
  "dropdown-menu-demo",
  "tabs-demo",
  "calendar-demo",
  "select-demo",
  "combobox-demo",
  "item-demo",
  "input-group-demo",
  "button-group-demo",
  "chart-area-demo",
  "empty-demo",
  "slider-demo",
  "switch-demo",
  "toggle-group-demo",
  "alert-demo",
  "badge-demo",
  "avatar-demo",
  "progress-demo",
  "input-otp-demo",
  "radio-group-demo",
  "accordion-demo",
  "sonner-demo",
  "dialog-demo"
]

const Option = Schema.Literals([
  "style",
  "iconLibrary",
  "baseColor",
  "theme",
  "chartColor",
  "font",
  "fontHeading",
  "radius",
  "menuColor",
  "menuAccent",
  "rtl"
])
type Option = typeof Option.Type

const CreatePageMessage = UiSchema.TaggedEnum({
  PickedOption: { option: Option, value: Schema.String },
  PickedPreset: { preset: Schema.String },
  ClickedRandomize: {},
  RolledDesign: { config: DesignConfigSchema },
  ClickedReset: {},
  CompletedReadUrl: { config: Schema.NullOr(DesignConfigSchema) }
})

const asStrings = (config: DesignConfig): Record<string, string> =>
  Object.fromEntries(Object.entries(config).map(([key, value]) => [key, String(value)]))

const any = <A>(values: ReadonlyArray<A>): A => values[Math.floor(Math.random() * values.length)]!

const RollDesign = Command.make("RollDesign", {}, () =>
  Effect.sync(() => {
    const baseColor = any(BASE_COLORS).name
    const theme = any(themesFor(baseColor)).name
    return CreatePageMessage.RolledDesign({
      config: parseConfig({
        style: any(STYLES).name,
        iconLibrary: any(ICON_LIBRARIES).name,
        baseColor,
        theme,
        chartColor: Math.random() < 0.5 ? theme : any(themesFor(baseColor)).name,
        font: any(FONTS).name,
        fontHeading: Math.random() < 0.7 ? "inherit" : any(FONTS).name,
        radius: any(RADII).name,
        menuColor: any(MENU_COLORS).value,
        menuAccent: any(MENU_ACCENTS).value
      })
    })
  }))

// The configuration in the address, so a link shares it.
const WriteUrl = Command.make("WriteUrl", { args: { search: Schema.String } }, ({ search }) =>
  Effect.sync(() => history.replaceState(history.state, "", search === "" ? location.pathname : `?${search}`)))

const ReadUrl = Mount.make("ReadUrl", {}, () =>
  Effect.sync(() => {
    const search = new URLSearchParams(location.search)
    return [...search.keys()].length === 0 ? null : parseConfig(Object.fromEntries(search))
  }))

const ChangeDesign = (config: DesignConfig) => WriteUrl.make({ search: configSearch(config) }).pipe(Command.asNoop)

const sectionTitle = "text-muted-foreground px-1 text-xs font-medium"

const chip = (selected: boolean) =>
  cn(
    "hover:bg-accent flex min-h-9 w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-sm transition-colors",
    selected && "border-primary ring-primary bg-accent/50 ring-1"
  )

export const CreatePage = Html.component({
  name: "CreatePage",
  model: Schema.Struct({}),
  message: CreatePageMessage,
  reads: { design: DesignProvider }
}).make({
  init: () => ({}),
  update: {
    PickedOption: ($, { option, value }) => {
      const config = parseConfig({ ...asStrings($.reads.design), [option]: value })
      return $.send(DesignProvider, requestDesign(config)).run(ChangeDesign(config))
    },
    PickedPreset: ($, { preset }) => {
      const config = PRESETS.find((item) => item.name === preset)?.config ?? DEFAULT_CONFIG
      return $.send(DesignProvider, requestDesign(config)).run(ChangeDesign(config))
    },
    ClickedRandomize: ($) => $.run(RollDesign.make()),
    RolledDesign: ($, { config }) => $.send(DesignProvider, requestDesign(config)).run(ChangeDesign(config)),
    ClickedReset: ($) => $.send(DesignProvider, requestDesign(DEFAULT_CONFIG)).run(ChangeDesign(DEFAULT_CONFIG)),
    CompletedReadUrl: ($, { config }) => (config === null ? $.model : $.send(DesignProvider, requestDesign(config)))
  },
  head: () => [Head.title("Create")],
  view: (h) => {
    const config = h.reads.design
    const pick = (option: Option, value: string) => CreatePageMessage.PickedOption({ option, value })
    const section = <C extends ReadonlyArray<unknown>>(title: string, columns: string, children: C) =>
      h.section.class("flex flex-col gap-2").children(
        h.h3.class(sectionTitle).children(title),
        h.div.class(cn("grid gap-1.5", columns)).children(children as never)
      )
    const themeSwatch = (name: string) => {
      const theme = themesFor(config.baseColor).find((item) => item.name === name)
      return theme?.cssVars.light?.["primary"] ?? theme?.cssVars.light?.["foreground"] ?? "currentColor"
    }
    const preset = PRESETS.find((item) => configSearch(item.config) === configSearch(config))
    const initUrl = preset !== undefined ? `${SITE_URL}/r/init/${preset.name}.json` : `${SITE_URL}/init?${configSearch(config)}`
    return h.main
      .class("mx-auto flex w-full max-w-screen-2xl flex-1 flex-col gap-6 px-4 py-8 md:px-6 lg:flex-row")
      .onMount(ReadUrl().pipe(Mount.map((config) => CreatePageMessage.CompletedReadUrl({ config }))))
      .children(
        h.aside
          .class("flex w-full shrink-0 flex-col gap-6 lg:sticky lg:top-20 lg:h-[calc(100svh-6rem)] lg:w-80 lg:overflow-y-auto lg:pr-2")
          .attr("aria-label", "Design system")
          .children(
            h.div.class("flex flex-col gap-1").children(
              h.h1.class("text-2xl font-semibold tracking-tight").children("Create"),
              h.p.class("text-muted-foreground text-sm").children(
                "Pick a style, colors, fonts and icons. Every component on this site follows, and the command below installs the same."
              )
            ),
            h.div.class("flex gap-2").children(
              h.button
                .class("bg-primary text-primary-foreground hover:bg-primary/90 h-8 flex-1 rounded-md px-3 text-sm font-medium")
                .attr("type", "button")
                .on("click", CreatePageMessage.ClickedRandomize())
                .children("Randomize"),
              h.button
                .class("hover:bg-accent h-8 flex-1 rounded-md border px-3 text-sm font-medium")
                .attr("type", "button")
                .on("click", CreatePageMessage.ClickedReset())
                .children("Reset")
            ),
            section(
              "Preset",
              "grid-cols-2",
              PRESETS.map((item) =>
                h.button
                  .key(item.name)
                  .class(chip(preset?.name === item.name))
                  .attrs({ type: "button", "aria-pressed": preset?.name === item.name ? "true" : "false" })
                  .on("click", CreatePageMessage.PickedPreset({ preset: item.name }))
                  .children(
                    h.span.class("flex flex-col").children(
                      h.span.class("font-medium").children(item.title),
                      h.span.class("text-muted-foreground text-xs").children(item.description)
                    )
                  )
              )
            ),
            section(
              "Style",
              "grid-cols-2",
              STYLES.map((style) =>
                h.button
                  .key(style.name)
                  .class(chip(config.style === style.name))
                  .attrs({ type: "button", "aria-pressed": config.style === style.name ? "true" : "false" })
                  .on("click", pick("style", style.name))
                  .children(
                    h.span.class("flex flex-col").children(
                      h.span.class("font-medium").children(style.title),
                      h.span.class("text-muted-foreground text-xs").children(style.description)
                    )
                  )
              )
            ),
            section(
              "Base Color",
              "grid-cols-2",
              BASE_COLORS.map((color) =>
                h.button
                  .key(color.name)
                  .class(chip(config.baseColor === color.name))
                  .attrs({ type: "button", "aria-pressed": config.baseColor === color.name ? "true" : "false" })
                  .on("click", pick("baseColor", color.name))
                  .children(
                    h.span
                      .class("size-4 shrink-0 rounded-full border")
                      .style({ background: color.cssVars.light?.["muted-foreground"] ?? "gray" }),
                    color.title
                  )
              )
            ),
            section(
              "Theme",
              "grid-cols-2",
              themesFor(config.baseColor).map((theme) =>
                h.button
                  .key(theme.name)
                  .class(chip(config.theme === theme.name))
                  .attrs({ type: "button", "aria-pressed": config.theme === theme.name ? "true" : "false" })
                  .on("click", pick("theme", theme.name))
                  .children(h.span.class("size-4 shrink-0 rounded-full").style({ background: themeSwatch(theme.name) }), theme.title)
              )
            ),
            section(
              "Chart Color",
              "grid-cols-2",
              themesFor(config.baseColor).map((theme) =>
                h.button
                  .key(theme.name)
                  .class(chip(config.chartColor === theme.name))
                  .attrs({ type: "button", "aria-pressed": config.chartColor === theme.name ? "true" : "false" })
                  .on("click", pick("chartColor", theme.name))
                  .children(
                    h.span.class("flex shrink-0 -space-x-1").children(
                      [1, 2, 3].map((index) =>
                        h.span
                          .key(String(index))
                          .class("size-3 rounded-full ring-1 ring-background")
                          .style({ background: theme.cssVars.light?.[`chart-${index}`] ?? themeSwatch(theme.name) })
                      )
                    ),
                    theme.title
                  )
              )
            ),
            section(
              "Icon Library",
              "grid-cols-1",
              ICON_LIBRARIES.map((library) =>
                h.button
                  .key(library.name)
                  .class(chip(config.iconLibrary === library.name))
                  .attrs({ type: "button", "aria-pressed": config.iconLibrary === library.name ? "true" : "false" })
                  .on("click", pick("iconLibrary", library.name))
                  .children(
                    h.span.class("flex-1").children(library.title),
                    h.span.class("text-muted-foreground flex gap-1.5 [&_svg]:size-4").children(
                      [SearchIcon, BellIcon, SettingsIcon, StarIcon, ArrowRightIcon].map((icon, index) =>
                        h.span.key(String(index)).children(Icon(h, icon[library.name as IconLibraryName]))
                      )
                    )
                  )
              )
            ),
            section(
              "Font",
              "grid-cols-2",
              FONTS.map((font) =>
                h.button
                  .key(font.name)
                  .class(chip(config.font === font.name))
                  .attrs({ type: "button", "aria-pressed": config.font === font.name ? "true" : "false" })
                  .on("click", pick("font", font.name))
                  .children(h.span.style({ fontFamily: font.family }).children(font.title))
              )
            ),
            section("Heading Font", "grid-cols-2", [
              h.button
                .key("inherit")
                .class(chip(config.fontHeading === "inherit"))
                .attrs({ type: "button", "aria-pressed": config.fontHeading === "inherit" ? "true" : "false" })
                .on("click", pick("fontHeading", "inherit"))
                .children("Same as body"),
              ...FONTS.map((font) =>
                h.button
                  .key(font.name)
                  .class(chip(config.fontHeading === font.name))
                  .attrs({ type: "button", "aria-pressed": config.fontHeading === font.name ? "true" : "false" })
                  .on("click", pick("fontHeading", font.name))
                  .children(h.span.style({ fontFamily: font.family }).children(font.title))
              )
            ]),
            section(
              "Radius",
              "grid-cols-3",
              RADII.map((radius) =>
                h.button
                  .key(radius.name)
                  .class(chip(config.radius === radius.name))
                  .attrs({ type: "button", "aria-pressed": config.radius === radius.name ? "true" : "false" })
                  .on("click", pick("radius", radius.name))
                  .children(
                    h.span
                      .class("size-4 shrink-0 border-t-2 border-l-2 border-current")
                      .style({ borderTopLeftRadius: radius.value === "" ? "0.625rem" : radius.value }),
                    radius.label
                  )
              )
            ),
            section(
              "Menu Color",
              "grid-cols-2",
              MENU_COLORS.map((color) =>
                h.button
                  .key(color.value)
                  .class(chip(config.menuColor === color.value))
                  .attrs({ type: "button", "aria-pressed": config.menuColor === color.value ? "true" : "false" })
                  .on("click", pick("menuColor", color.value))
                  .children(color.label)
              )
            ),
            section(
              "Menu Accent",
              "grid-cols-2",
              MENU_ACCENTS.map((accent) =>
                h.button
                  .key(accent.value)
                  .class(chip(config.menuAccent === accent.value))
                  .attrs({ type: "button", "aria-pressed": config.menuAccent === accent.value ? "true" : "false" })
                  .on("click", pick("menuAccent", accent.value))
                  .children(accent.label)
              )
            ),
            section("Direction", "grid-cols-2", [
              h.button
                .key("ltr")
                .class(chip(!config.rtl))
                .attrs({ type: "button", "aria-pressed": !config.rtl ? "true" : "false" })
                .on("click", pick("rtl", "false"))
                .children("Left to right"),
              h.button
                .key("rtl")
                .class(chip(config.rtl))
                .attrs({ type: "button", "aria-pressed": config.rtl ? "true" : "false" })
                .on("click", pick("rtl", "true"))
                .children("Right to left")
            ])
          ),
        h.div.class("flex min-w-0 flex-1 flex-col gap-6").children(
          h.section.class("bg-muted/30 flex flex-col gap-2 rounded-xl border p-4").children(
            h.div.class("flex flex-wrap items-center gap-2 text-sm").children(
              h.span.class("font-medium").children("Create a project with this design system"),
              h.span.class("text-muted-foreground flex items-center gap-1 text-xs").children(
                Icon(h, CheckIcon, { class: "size-3.5" }),
                `${STYLES.find((style) => style.name === config.style)?.title} · ${ICON_LIBRARIES.find((library) => library.name === config.iconLibrary)?.title} · ${FONTS.find((font) => font.name === config.font)?.title ?? config.font}`
              )
            ),
            CommandLine(h, { key: "init", props: { args: `shadcn@latest init "${initUrl}"`, class: "bg-background" } }),
            h.p.class("text-muted-foreground text-xs").children(
              "Then add components with ",
              h.code.class("bg-muted rounded px-1 font-mono").children("shadcn add @shadcn-effect/button"),
              ". The address of this page shares the configuration."
            )
          ),
          h.div.class("columns-1 gap-4 md:columns-2 2xl:columns-3").children(
            previews.flatMap((name) => {
              const demo = renderable(name)
              return demo === undefined
                ? []
                : [
                  h.div
                    .key(name)
                    .class("bg-background mb-4 flex min-h-40 break-inside-avoid items-center justify-center rounded-xl border p-6")
                    .attr("data-demo", name)
                    .children(demo(h, {}))
                ]
            })
          )
        )
      )
  }
})
