import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { treeUrl } from "@/registry/design/config"
import { Icon } from "#site/components/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { SITE_URL } from "@/registry/meta"
import { packageManagerIcons } from "#site/components/PackageManagerIcons"
import { DesignProvider } from "#site/design/DesignProvider"

export const PackageManager = Schema.Literals(["pnpm", "npm", "yarn", "bun"])
export type PackageManager = typeof PackageManager.Type

/** The tabs' order, as on every Shadcn Labs site; pnpm is picked by default. */
const TAB_ORDER: ReadonlyArray<PackageManager> = ["bun", "npm", "pnpm", "yarn"]

/** What a command block runs: a package's binary (`shadcn@latest add …`), or an install of packages. */
export const CommandMode = Schema.Literals(["dlx", "install"])
export type CommandMode = typeof CommandMode.Type

const commandFor = (manager: PackageManager, mode: CommandMode, args: string) =>
  mode === "install"
    ? { pnpm: `pnpm add ${args}`, npm: `npm install ${args}`, yarn: `yarn add ${args}`, bun: `bun add ${args}` }[manager]
    : { pnpm: `pnpm dlx ${args}`, npm: `npx ${args}`, yarn: `yarn dlx ${args}`, bun: `bunx --bun ${args}` }[manager]

const STORAGE_KEY = "package-manager"
/** Announces a new choice to every command block on the page. */
const SYNC_EVENT = "site:package-manager"

const CommandLineMessage = UiSchema.TaggedEnum({
  PickedPackageManager: { manager: PackageManager },
  ChangedPackageManager: { manager: PackageManager },
  ClickedCopy: {},
  SucceededCopyCommand: {},
  ClearedCopyFeedback: {}
})

const isManager = (value: unknown): value is PackageManager =>
  typeof value === "string" && (PackageManager.literals as ReadonlyArray<string>).includes(value)

/** Reads the remembered choice once mounted, then follows every other block's choice. */
const FollowPackageManager = Mount.makeStream("FollowPackageManager", {}, (_node: HTMLElement) =>
  Stream.callback<PackageManager>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (isManager(stored)) Queue.offerUnsafe(queue, stored)
        const onSync = (event: Event) => {
          const manager = event instanceof CustomEvent ? event.detail : undefined
          if (isManager(manager)) Queue.offerUnsafe(queue, manager)
        }
        window.addEventListener(SYNC_EVENT, onSync)
        return () => window.removeEventListener(SYNC_EVENT, onSync)
      }),
      (detach) => Effect.sync(detach)
    )
  ))

const SavePackageManager = Command.make("SavePackageManager", { args: { manager: PackageManager } }, ({ manager }) =>
  Effect.sync(() => {
    localStorage.setItem(STORAGE_KEY, manager)
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: manager }))
  }))

const CopyCommand = Command.make("CopyCommand", { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.as(CommandLineMessage.SucceededCopyCommand()),
    Effect.orElseSucceed(() => CommandLineMessage.ClearedCopyFeedback())
  ))

const ClearCopyFeedback = Command.make("ClearCopyFeedback", {}, () =>
  Effect.sleep("2 seconds").pipe(Effect.as(CommandLineMessage.ClearedCopyFeedback())))

/**
 * A command per package manager, with a tab for each and a copy button. The
 * choice is remembered, and every block on the page follows it.
 * `CommandLine(h, { props: { args: "shadcn@latest add button" } })`
 */
export const CommandLine = Html.component({
  name: "CommandLine",
  props: Schema.Struct({
    args: Schema.String,
    mode: Schema.optionalKey(CommandMode),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ manager: PackageManager, copied: Schema.Boolean }),
  message: CommandLineMessage
}).make({
  init: () => ({ manager: "pnpm" as const, copied: false }),
  update: {
    PickedPackageManager: ($, { manager }) => $.evolve({ manager }).run(SavePackageManager.make({ manager }).pipe(Command.asNoop)),
    ChangedPackageManager: ($, { manager }) => $.evolve({ manager }),
    ClickedCopy: ($) => $.run(CopyCommand.make({ text: commandFor($.model.manager, $.props.mode ?? "dlx", $.props.args) })),
    SucceededCopyCommand: ($) => $.evolve({ copied: true }).run(ClearCopyFeedback.make()),
    ClearedCopyFeedback: ($) => $.evolve({ copied: false })
  },
  view: (h, model) =>
    h.div
      .class(cn("bg-muted/40 dark:bg-muted/20 relative overflow-hidden rounded-lg border text-sm", h.props.class))
      .attr("data-slot", "command-block")
      .onMount(FollowPackageManager().pipe(Mount.map((manager) => CommandLineMessage.ChangedPackageManager({ manager }))))
      .children(
        h.div.class("border-border/50 flex items-center gap-2 border-b px-3 py-1").children(
          h.div.class("flex items-center gap-1").attr("role", "tablist").children(
            packageManagerIcons[model.manager](h, { class: "text-muted-foreground mr-1 size-4" }),
            TAB_ORDER.map((manager) =>
              h.button
                .key(manager)
                .class(
                  "text-foreground dark:text-muted-foreground aria-selected:border-input aria-selected:bg-background dark:aria-selected:bg-input/30 dark:aria-selected:text-foreground inline-flex h-7 items-center justify-center gap-1.5 rounded-[calc(var(--radius)-2px)] border border-transparent px-2 pt-0.5 pb-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow]"
                )
                .attrs({ type: "button", role: "tab", "aria-selected": model.manager === manager ? "true" : "false" })
                .on("click", CommandLineMessage.PickedPackageManager({ manager }))
                .children(manager)
            )
          )
        ),
        h.div.class("overflow-x-auto px-4 py-3.5").children(
          h.pre.children(
            h.code.class("font-mono text-sm leading-none").children(
              h.span.class("select-none").children("$ "),
              commandFor(model.manager, h.props.mode ?? "dlx", h.props.args)
            )
          )
        ),
        h.button
          .class(
            "text-muted-foreground hover:bg-accent hover:text-foreground absolute top-1 right-2 z-10 grid size-7 place-items-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
          )
          .attrs({ type: "button", "aria-label": model.copied ? "Copied" : "Copy command" })
          .on("click", CommandLineMessage.ClickedCopy())
          .children(Icon(h, model.copied ? CheckIcon : CopyIcon, { class: "size-3.5" }))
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
  view: (h) =>
    CommandLine(h, { props: { args: `shadcn@latest add ${treeUrl(SITE_URL, h.reads.design)}/${h.props.name}.json` } })
})
