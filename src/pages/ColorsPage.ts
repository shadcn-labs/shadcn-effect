import { Command, Head, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { cn } from "@/registry/new-york/lib/utils"
import tailwindTheme from "tailwindcss/theme.css?raw"

/** Tailwind CSS's palette, read from its own theme: every color and its shades. */
const palette = (() => {
  const colors = new Map<string, Array<{ readonly shade: string; readonly value: string }>>()
  for (const [, name, shade, value] of tailwindTheme.matchAll(/--color-([a-z]+)-(\d+):\s*([^;]+);/g)) {
    const shades = colors.get(name!) ?? []
    shades.push({ shade: shade!, value: value!.trim() })
    colors.set(name!, shades)
  }
  return [...colors]
})()

const Format = Schema.Literals(["class", "oklch", "var"])
type Format = typeof Format.Type

const ColorsPageMessage = UiSchema.TaggedEnum({
  PickedFormat: { format: Format },
  ClickedColor: { text: Schema.String },
  CompletedCopy: { text: Schema.String },
  ClearedCopied: {}
})

const CopyColor = Command.make("CopyColor", { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.as(ColorsPageMessage.CompletedCopy({ text })),
    Effect.orElseSucceed(() => ColorsPageMessage.ClearedCopied())
  ))

const ClearCopied = Command.make("ClearCopied", {}, () =>
  Effect.sleep("1500 millis").pipe(Effect.as(ColorsPageMessage.ClearedCopied())))

export const ColorsPage = Html.component({
  name: "ColorsPage",
  model: Schema.Struct({ format: Format, copied: Schema.NullOr(Schema.String) }),
  message: ColorsPageMessage
}).make({
  init: () => ({ format: "class" as const, copied: null }),
  update: {
    PickedFormat: ($, { format }) => $.evolve({ format }),
    ClickedColor: ($, { text }) => $.run(CopyColor.make({ text })),
    CompletedCopy: ($, { text }) => $.evolve({ copied: text }).run(ClearCopied.make()),
    ClearedCopied: ($) => $.evolve({ copied: null })
  },
  head: () => [Head.title("Colors")],
  view: (h, model) =>
    h.main.class("mx-auto w-full max-w-screen-2xl px-4 py-12 md:px-6").children(
      h.div.class("mb-8 flex flex-col gap-2").children(
        h.h1.class("text-3xl font-semibold tracking-tight md:text-4xl").children("Tailwind Colors"),
        h.p.class("text-muted-foreground max-w-2xl").children(
          "Every color of Tailwind CSS's palette, in every shade. Click one to copy it as a class name, an oklch value or a CSS variable."
        )
      ),
      h.div.class("mb-6 flex items-center gap-1 rounded-lg border p-1 w-fit").attr("role", "radiogroup").attr("aria-label", "Format").children(
        Format.literals.map((format) =>
          h.button
            .key(format)
            .class(cn("rounded-md px-3 py-1 text-sm", model.format === format ? "bg-accent font-medium" : "text-muted-foreground"))
            .attrs({ type: "button", role: "radio", "aria-checked": model.format === format ? "true" : "false" })
            .on("click", ColorsPageMessage.PickedFormat({ format }))
            .children(format === "class" ? "Class" : format === "oklch" ? "OKLCH" : "CSS variable")
        )
      ),
      h.div.class("flex flex-col gap-6").children(
        palette.map(([name, shades]) =>
          h.section.key(name).class("flex flex-col gap-2").children(
            h.h2.class("text-sm font-medium capitalize").children(name),
            h.div.class("grid grid-cols-6 gap-2 sm:grid-cols-11").children(
              shades.map(({ shade, value }) => {
                const text = model.format === "class" ? `bg-${name}-${shade}` : model.format === "oklch" ? value : `var(--color-${name}-${shade})`
                return h.button
                  .key(shade)
                  .class("group flex flex-col gap-1 text-left")
                  .attrs({ type: "button", "aria-label": `Copy ${text}` })
                  .on("click", ColorsPageMessage.ClickedColor({ text }))
                  .children(
                    h.span.class("aspect-[3/2] w-full rounded-md border border-black/5 transition-transform group-hover:scale-105 dark:border-white/10").style({ background: value }),
                    h.span.class("font-mono text-xs").children(model.copied === text ? "Copied" : shade)
                  )
              })
            )
          )
        )
      )
    )
})
