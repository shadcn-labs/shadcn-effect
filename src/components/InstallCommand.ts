import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { treeUrl } from "@/registry/design/config"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { SITE_URL } from "@/registry/meta"
import { DesignProvider } from "#site/design/DesignProvider"

export const managers = {
  pnpm: "pnpm dlx shadcn@latest",
  npm: "npx shadcn@latest",
  yarn: "yarn dlx shadcn@latest",
  bun: "bunx --bun shadcn@latest"
} as const

export const PackageManager = Schema.Literals(["pnpm", "npm", "yarn", "bun"])
export type PackageManager = typeof PackageManager.Type

const CommandLineMessage = UiSchema.TaggedEnum({
  PickedPackageManager: { manager: PackageManager },
  ClickedCopy: {},
  SucceededCopyCommand: {},
  ClearedCopyFeedback: {}
})

const CopyCommand = Command.make("CopyCommand", { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.as(CommandLineMessage.SucceededCopyCommand()),
    Effect.orElseSucceed(() => CommandLineMessage.ClearedCopyFeedback())
  ))

const ClearCopyFeedback = Command.make("ClearCopyFeedback", {}, () =>
  Effect.sleep("2 seconds").pipe(Effect.as(CommandLineMessage.ClearedCopyFeedback())))

/**
 * A shadcn CLI command, `<manager> <args>`, with a tab per package manager
 * and a copy button.
 */
export const CommandLine = Html.component({
  name: "CommandLine",
  props: Schema.Struct({ args: Schema.String, class: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({ manager: PackageManager, copied: Schema.Boolean }),
  message: CommandLineMessage
}).make({
  init: () => ({ manager: "pnpm" as const, copied: false }),
  update: {
    PickedPackageManager: ($, { manager }) => $.evolve({ manager }),
    ClickedCopy: ($) => $.run(CopyCommand.make({ text: `${managers[$.model.manager]} ${$.props.args}` })),
    SucceededCopyCommand: ($) => $.evolve({ copied: true }).run(ClearCopyFeedback.make()),
    ClearedCopyFeedback: ($) => $.evolve({ copied: false })
  },
  view: (h, model) =>
    h.div.class(cn("my-4 overflow-hidden rounded-lg border", h.props.class)).children(
      h.div.class("bg-muted/40 dark:bg-muted/20 flex items-center gap-1 border-b px-2 py-1.5").children(
        PackageManager.literals.map((manager) =>
          h.button
            .key(manager)
            .class(
              cn(
                "rounded-md px-2 py-0.5 font-mono text-xs transition-colors",
                model.manager === manager ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              )
            )
            .attrs({ type: "button", "aria-pressed": String(model.manager === manager) })
            .on("click", CommandLineMessage.PickedPackageManager({ manager }))
            .children(manager)
        ),
        h.button
          .class("text-muted-foreground hover:bg-accent hover:text-foreground ml-auto grid size-7 place-items-center rounded-md")
          .attrs({ type: "button", "aria-label": model.copied ? "Copied" : "Copy command" })
          .on("click", CommandLineMessage.ClickedCopy())
          .children(Icon(h, model.copied ? CheckIcon : CopyIcon, { class: "size-3.5" }))
      ),
      h.pre.class("bg-muted/40 dark:bg-muted/20 overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-6 whitespace-pre-wrap break-all").children(
        h.code.children(
          h.span.class("text-[light-dark(#953800,#FFA657)]").children(managers[model.manager].split(" ")[0]!),
          ` ${managers[model.manager].split(" ").slice(1).join(" ")} ${h.props.args}`
        )
      )
    )
})

/** The `shadcn add` command for one registry item, in the reader's style and icon library. */
export const InstallCommand = Html.component({
  name: "InstallCommand",
  props: Schema.Struct({ name: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never,
  reads: { design: DesignProvider }
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => CommandLine(h, { props: { args: `add ${treeUrl(SITE_URL, h.reads.design)}/${h.props.name}.json` } })
})
