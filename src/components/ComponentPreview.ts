import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { cn } from "@/registry/new-york/lib/utils"
import { blocks, renderable } from "#site/registry"
import { SourceCode } from "#site/components/SourceCode"

const ComponentPreviewMessage = UiSchema.TaggedEnum({
  ClickedPreviewTab: {},
  ClickedCodeTab: {}
})

const tab = (selected: boolean) =>
  cn(
    "relative h-9 px-1 text-sm font-medium transition-colors",
    selected
      ? "text-foreground after:bg-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5"
      : "text-muted-foreground hover:text-foreground"
  )

/**
 * An example from `registry/new-york/examples`, live, with a tab for its code.
 * The frame is marked `data-demo`, so `main.ts` loads the example before it hydrates.
 */
export const ComponentPreview = Html.component({
  name: "ComponentPreview",
  props: Schema.Struct({ name: Schema.String, class: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({ tab: Schema.Literals(["preview", "code"]) }),
  message: ComponentPreviewMessage
}).make({
  init: () => ({ tab: "preview" as const }),
  update: {
    ClickedPreviewTab: ($) => $.evolve({ tab: "preview" }),
    ClickedCodeTab: ($) => $.evolve({ tab: "code" })
  },
  view: (h, model) => {
    const demo = renderable(h.props.name)
    return h.div.class("group relative my-4 flex flex-col gap-2").attrs({ "data-demo": h.props.name, "data-slot": "component-preview" }).children(
      h.div.class("flex items-center gap-4 border-b").attr("role", "tablist").children(
        h.button
          .class(tab(model.tab === "preview"))
          .attrs({ type: "button", role: "tab", "aria-selected": model.tab === "preview" ? "true" : "false" })
          .on("click", ComponentPreviewMessage.ClickedPreviewTab())
          .children("Preview"),
        h.button
          .class(tab(model.tab === "code"))
          .attrs({ type: "button", role: "tab", "aria-selected": model.tab === "code" ? "true" : "false" })
          .on("click", ComponentPreviewMessage.ClickedCodeTab())
          .children("Code")
      ),
      // Both panels render, so the code is highlighted on the server and the
      // example keeps its state while the code shows.
      h.div
        .class(
          cn(
            "bg-background flex min-h-[350px] w-full items-center justify-center rounded-lg border p-10",
            model.tab !== "preview" && "hidden",
            h.props.class
          )
        )
        .attrs({ role: "tabpanel", "data-design-scope": "" })
        .children(
          demo === undefined
            ? h.p.class("text-muted-foreground text-sm").children(`No example named ${h.props.name}.`)
            : demo(h, {})
        ),
      h.div.class(cn(model.tab !== "code" && "hidden")).attr("role", "tabpanel").children(
        SourceCode(h, { props: { file: `${blocks.has(h.props.name) ? "blocks" : "examples"}/${h.props.name}.ts`, class: "max-h-[450px]" } })
      )
    )
  }
})
