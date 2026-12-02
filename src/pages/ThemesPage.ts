import { Head, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { BASE_COLORS, type DesignConfig, parseConfig, RADII, themesFor, themeVars } from "@/registry/design/config"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { CodeBlock } from "#site/components/Code"
import { DesignProvider, requestDesign } from "#site/design/DesignProvider"
import { renderable } from "#site/registry"

/** The examples the page previews in the picked theme, where they exist. */
const previews = [
  "card-demo",
  "chart-bar-demo",
  "tabs-demo",
  "calendar-demo",
  "field-demo",
  "select-demo",
  "switch-demo",
  "slider-demo",
  "checkbox-demo",
  "radio-group-demo",
  "toggle-group-demo",
  "progress-demo",
  "button-demo",
  "badge-demo",
  "input-otp-demo"
]

const ThemesPageMessage = UiSchema.TaggedEnum({
  PickedOption: { option: Schema.Literals(["baseColor", "theme", "chartColor", "radius"]), value: Schema.String }
})

const cssFor = (config: DesignConfig) => {
  const { light, dark } = themeVars(config)
  const vars = (values: Readonly<Record<string, string>>) =>
    Object.entries(values).map(([name, value]) => `  --${name}: ${value};`).join("\n")
  return `:root {\n${vars(light)}\n}\n\n.dark {\n${vars(dark)}\n}`
}

/** Base colors, accent themes, chart colors and radius, live on every component, with the CSS to copy. */
export const ThemesPage = Html.component({
  name: "ThemesPage",
  model: Schema.Struct({}),
  message: ThemesPageMessage,
  reads: { design: DesignProvider }
}).make({
  init: () => ({}),
  update: {
    PickedOption: ($, { option, value }) =>
      $.send(
        DesignProvider,
        requestDesign(
          parseConfig({
            ...Object.fromEntries(Object.entries($.reads.design).map(([key, item]) => [key, String(item)])),
            [option]: value
          })
        )
      )
  },
  head: () => [Head.title("Themes")],
  view: (h) => {
    const config = h.reads.design
    const chip = (selected: boolean) =>
      cn(
        "hover:bg-accent inline-flex h-8 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors",
        selected && "border-primary ring-primary ring-1"
      )
    const swatch = (color: string | undefined, selected: boolean) =>
      h.span
        .class("flex size-4 shrink-0 items-center justify-center rounded-full text-white")
        .style({ background: color ?? "gray" })
        .children(selected && Icon(h, CheckIcon, { class: "size-3" }))
    const picker = <C extends ReadonlyArray<unknown>>(label: string, children: C) =>
      h.div.class("flex flex-col gap-2").children(
        h.p.class("text-muted-foreground text-xs font-medium").children(label),
        h.div.class("flex flex-wrap gap-2").children(children as never)
      )
    const pick = (option: "baseColor" | "theme" | "chartColor" | "radius", value: string) =>
      ThemesPageMessage.PickedOption({ option, value })
    return h.main.class("mx-auto w-full max-w-screen-2xl px-4 py-12 md:px-6").children(
      h.div.class("mb-8 flex flex-col gap-2").children(
        h.h1.class("text-3xl font-semibold tracking-tight md:text-4xl").children("Add colors. Make it yours."),
        h.p.class("text-muted-foreground max-w-2xl").children(
          "shadcn/ui's base colors and themes, on every component. Pick one, then copy the CSS variables, or open Create for styles, fonts and icons too."
        )
      ),
      h.div.class("mb-8 flex flex-col gap-6 rounded-xl border p-5").children(
        picker(
          "Base color",
          BASE_COLORS.map((color) =>
            h.button
              .key(color.name)
              .class(chip(config.baseColor === color.name))
              .attrs({ type: "button", "aria-pressed": config.baseColor === color.name ? "true" : "false" })
              .on("click", pick("baseColor", color.name))
              .children(swatch(color.cssVars.light?.["muted-foreground"], config.baseColor === color.name), color.title)
          )
        ),
        picker(
          "Theme",
          themesFor(config.baseColor).map((theme) =>
            h.button
              .key(theme.name)
              .class(chip(config.theme === theme.name))
              .attrs({ type: "button", "aria-pressed": config.theme === theme.name ? "true" : "false" })
              .on("click", pick("theme", theme.name))
              .children(swatch(theme.cssVars.light?.["primary"], config.theme === theme.name), theme.title)
          )
        ),
        picker(
          "Chart color",
          themesFor(config.baseColor).map((theme) =>
            h.button
              .key(theme.name)
              .class(chip(config.chartColor === theme.name))
              .attrs({ type: "button", "aria-pressed": config.chartColor === theme.name ? "true" : "false" })
              .on("click", pick("chartColor", theme.name))
              .children(swatch(theme.cssVars.light?.["chart-2"], config.chartColor === theme.name), theme.title)
          )
        ),
        picker(
          "Radius",
          RADII.map((radius) =>
            h.button
              .key(radius.name)
              .class(chip(config.radius === radius.name))
              .attrs({ type: "button", "aria-pressed": config.radius === radius.name ? "true" : "false" })
              .on("click", pick("radius", radius.name))
              .children(radius.label)
          )
        )
      ),
      h.div.class("columns-1 gap-4 md:columns-2 xl:columns-3").children(
        previews.flatMap((name) => {
          const demo = renderable(name)
          return demo === undefined
            ? []
            : [
              h.div
                .key(name)
                .class("bg-background mb-4 flex min-h-48 break-inside-avoid items-center justify-center rounded-xl border p-6")
                .attr("data-demo", name)
                .children(demo(h, {}))
            ]
        })
      ),
      h.section.class("mt-12 flex flex-col gap-3").children(
        h.h2.class("text-xl font-semibold tracking-tight").children("Copy the theme"),
        h.p.class("text-muted-foreground text-sm").children("Replace the :root and .dark blocks in your stylesheet with these."),
        CodeBlock(h, {
          key: `${config.baseColor}-${config.theme}-${config.chartColor}-${config.radius}-${config.menuAccent}`,
          props: { code: cssFor(config), lang: "css", class: "max-h-[480px]" }
        })
      )
    )
  }
})
