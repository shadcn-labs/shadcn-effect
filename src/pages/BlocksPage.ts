import { Head, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { cn } from "@/registry/new-york/lib/utils"
import { InstallCommand } from "#site/components/InstallCommand"
import { SourceCode } from "#site/components/SourceCode"
import { blockItems } from "#site/registry"

/** A block alone on a page, for the iframe. The site has no blocks route for now; `ViewPage` renders it once one is added back. */
const viewHref = (name: string) => `/view/${encodeURIComponent(name)}`

const categories = ["featured", "dashboard", "sidebar", "login", "signup"] as const

const BlockMessage = UiSchema.TaggedEnum({
  PickedTab: { tab: Schema.Literals(["preview", "code"]) },
  PickedWidth: { width: Schema.Literals(["desktop", "tablet", "mobile"]) }
})

const widths = { desktop: "100%", tablet: "768px", mobile: "390px" } as const

/** One block: a preview in an iframe at a width, its code, and its install command. */
const BlockViewer = Html.component({
  name: "BlockViewer",
  props: Schema.Struct({ name: Schema.String, title: Schema.String, description: Schema.String }),
  model: Schema.Struct({ tab: Schema.Literals(["preview", "code"]), width: Schema.Literals(["desktop", "tablet", "mobile"]) }),
  message: BlockMessage
}).make({
  init: () => ({ tab: "preview" as const, width: "desktop" as const }),
  update: {
    PickedTab: ($, { tab }) => $.evolve({ tab }),
    PickedWidth: ($, { width }) => $.evolve({ width })
  },
  view: (h, model) => {
    const toggle = (selected: boolean) =>
      cn("rounded-md px-2.5 py-1 text-xs font-medium", selected ? "bg-background shadow-xs" : "text-muted-foreground")
    return h.section.class("flex flex-col gap-3").attr("id", h.props.name).children(
      h.div.class("flex flex-wrap items-center gap-3").children(
        h.div.class("bg-muted flex rounded-lg p-0.5").children(
          (["preview", "code"] as const).map((tab) =>
            h.button
              .key(tab)
              .class(toggle(model.tab === tab))
              .attrs({ type: "button", "aria-pressed": model.tab === tab ? "true" : "false" })
              .on("click", BlockMessage.PickedTab({ tab }))
              .children(tab === "preview" ? "Preview" : "Code")
          )
        ),
        h.a.class("text-sm font-medium hover:underline").attr("href", `#${h.props.name}`).children(h.props.title),
        h.span.class("text-muted-foreground hidden text-sm md:inline").children(h.props.description),
        h.div.class("bg-muted ml-auto hidden rounded-lg p-0.5 md:flex").children(
          (["desktop", "tablet", "mobile"] as const).map((width) =>
            h.button
              .key(width)
              .class(toggle(model.width === width))
              .attrs({ type: "button", "aria-pressed": model.width === width ? "true" : "false" })
              .on("click", BlockMessage.PickedWidth({ width }))
              .children(width)
          )
        ),
        h.a
          .class("hover:bg-accent rounded-md border px-2.5 py-1 text-xs font-medium")
          .attrs({ href: viewHref(h.props.name), target: "_blank" })
          .children("Open")
      ),
      model.tab === "preview"
        ? h.div.class("bg-muted/30 overflow-hidden rounded-xl border").children(
          h.iframe
            .class("bg-background mx-auto block h-[720px] border-x transition-[width] duration-300")
            .attrs({
              src: viewHref(h.props.name),
              title: h.props.title,
              loading: "lazy"
            })
            .style({ width: widths[model.width] })
        )
        : h.div.class("flex flex-col gap-3").children(
          InstallCommand(h, { props: { name: h.props.name } }),
          SourceCode(h, { props: { file: `blocks/${h.props.name}.ts`, title: `components/blocks/${h.props.name}.ts`, class: "max-h-[640px]" } })
        )
    )
  }
})

/** Every block, by category, as ui.shadcn.com/blocks shows them. */
export const BlocksPage = Html.component({
  name: "BlocksPage",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.title("Blocks")],
  view: (h) =>
    h.main.class("mx-auto w-full max-w-screen-2xl px-4 py-12 md:px-6").children(
      h.div.class("mb-10 flex flex-col gap-2").children(
        h.h1.class("text-3xl font-semibold tracking-tight md:text-4xl").children("Building Blocks for the Web"),
        h.p.class("text-muted-foreground max-w-2xl").children(
          "Clean, modern building blocks. Copy and paste into your apps. Works with every style, theme and icon library."
        )
      ),
      blockItems.length === 0
        ? h.p.class("text-muted-foreground").children("No blocks yet.")
        : h.div.class("flex flex-col gap-16").children(
          categories.flatMap((category) => {
            const inCategory = blockItems.filter((item) => (item.category ?? "featured") === category)
            return inCategory.length === 0
              ? []
              : [
                h.div.key(category).class("flex flex-col gap-10").children(
                  h.h2.class("text-xl font-semibold tracking-tight capitalize").children(category),
                  inCategory.map((item) =>
                    BlockViewer(h, { key: item.name, props: { name: item.name, title: item.title, description: item.description } })
                  )
                )
              ]
          })
        )
    )
})
