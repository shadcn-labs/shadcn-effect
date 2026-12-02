import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import { PackageManager } from "#site/components/InstallCommand"
import { packageManagerIcons } from "#site/components/PackageManagerIcons"

/** The tabs' order, as in the docs' command blocks. */
const TAB_ORDER: ReadonlyArray<PackageManager> = ["bun", "npm", "pnpm", "yarn"]
const RUN: Readonly<Record<PackageManager, string>> = { bun: "bunx --bun", npm: "npx", pnpm: "pnpm dlx", yarn: "yarn" }

/** How long each name stays, and its exit and enter transitions. */
const FLIP_INTERVAL = "1500 millis"
const FLIP_TRANSITION = "300 millis"

const STORAGE_KEY = "package-manager"
const SYNC_EVENT = "site:package-manager"

const CommandBoxMessage = UiSchema.TaggedEnum({
  PickedPackageManager: { manager: PackageManager },
  ChangedPackageManager: { manager: PackageManager },
  CompletedFlipInterval: {},
  CompletedFlipOut: {},
  ClickedCopy: {},
  SucceededCopy: {},
  ClearedCopied: {}
})

const isManager = (value: unknown): value is PackageManager =>
  typeof value === "string" && (PackageManager.literals as ReadonlyArray<string>).includes(value)

/** The remembered package manager, then every choice made in another block. */
const FollowPackageManager = Mount.makeStream("FollowHomePackageManager", {}, (_node: HTMLElement) =>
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

const SavePackageManager = Command.make("SaveHomePackageManager", { args: { manager: PackageManager } }, ({ manager }) =>
  Effect.sync(() => {
    localStorage.setItem(STORAGE_KEY, manager)
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: manager }))
  }))

const WaitFlip = Command.make("WaitFlip", {}, () => Effect.sleep(FLIP_INTERVAL).pipe(Effect.as(CommandBoxMessage.CompletedFlipInterval())))
const WaitFlipOut = Command.make("WaitFlipOut", {}, () => Effect.sleep(FLIP_TRANSITION).pipe(Effect.as(CommandBoxMessage.CompletedFlipOut())))

/** Starts the name flipping once the box is in the browser; the server renders the first name still. */
const StartFlipping = Mount.make("StartFlipping", {}, () => Effect.void)

const CopyCommand = Command.make("CopyHomeCommand", { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.as(CommandBoxMessage.SucceededCopy()),
    Effect.orElseSucceed(() => CommandBoxMessage.ClearedCopied())
  ))

const ClearCopied = Command.make("ClearHomeCopied", {}, () => Effect.sleep("2 seconds").pipe(Effect.as(CommandBoxMessage.ClearedCopied())))

/**
 * Package-manager tabs over a `shadcn add` command whose item name flips
 * through every component of the registry, as on every Shadcn Labs site.
 * The name leaves downwards, then the next one drops in from above.
 */
export const CommandBox = Html.component({
  name: "CommandBox",
  props: Schema.Struct({ registry: Schema.String, names: Schema.Array(Schema.String) }),
  model: Schema.Struct({
    manager: PackageManager,
    index: Schema.Number,
    phase: Schema.Literals(["shown", "leaving", "entering"]),
    copied: Schema.Boolean
  }),
  message: CommandBoxMessage
}).make({
  init: () => ({ manager: "pnpm" as const, index: 0, phase: "shown" as const, copied: false }),
  update: {
    PickedPackageManager: ($, { manager }) => $.evolve({ manager }).run(SavePackageManager.make({ manager }).pipe(Command.asNoop)),
    ChangedPackageManager: ($, { manager }) => $.evolve({ manager }),
    CompletedFlipInterval: ($) =>
      $.props.names.length < 2 ? $.model : $.evolve({ phase: "leaving" }).run(WaitFlipOut.make()),
    CompletedFlipOut: ($) =>
      $.model.phase === "leaving"
        ? $.evolve({ index: ($.model.index + 1) % $.props.names.length, phase: "entering" }).run(WaitFlipOut.make())
        : $.evolve({ phase: "shown" }).run(WaitFlip.make()),
    ClickedCopy: ($) =>
      $.run(
        CopyCommand.make({
          text: `${RUN[$.model.manager]} shadcn@latest add ${$.props.registry}${$.props.names[$.model.index] ?? ""}.json`
        })
      ),
    SucceededCopy: ($) => $.evolve({ copied: true }).run(ClearCopied.make()),
    ClearedCopied: ($) => $.evolve({ copied: false })
  },
  view: (h, model) => {
    const name = h.props.names[model.index % Math.max(1, h.props.names.length)] ?? ""
    return h.div
      .class("bg-muted/40 dark:bg-muted/20 relative w-full max-w-xl overflow-hidden rounded-lg border text-sm")
      .onMount(FollowPackageManager().pipe(Mount.map((manager) => CommandBoxMessage.ChangedPackageManager({ manager }))))
      .children(
        h.div.class("border-border/50 flex items-center gap-2 border-b px-3 py-1").children(
          h.div.class("flex items-center gap-1").attr("role", "tablist").children(
            packageManagerIcons[model.manager](h, { class: "text-muted-foreground mr-1 size-4" }),
            TAB_ORDER.map((manager) =>
              h.button
                .key(manager)
                .class(
                  "text-foreground dark:text-muted-foreground aria-selected:border-input aria-selected:bg-background dark:aria-selected:bg-input/30 dark:aria-selected:text-foreground inline-flex h-7 items-center justify-center rounded-[calc(var(--radius)-2px)] border border-transparent px-2 pt-0.5 pb-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow]"
                )
                .attrs({ type: "button", role: "tab", "aria-selected": model.manager === manager ? "true" : "false" })
                .on("click", CommandBoxMessage.PickedPackageManager({ manager }))
                .children(manager)
            )
          )
        ),
        h.pre.class("-translate-y-px overflow-x-auto px-4 py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden").children(
          h.code
            .class("text-muted-foreground block text-left font-mono text-sm max-sm:leading-6")
            .onMount(StartFlipping().pipe(Mount.map(() => CommandBoxMessage.CompletedFlipOut())))
            .children(
              h.span.class("block sm:inline-block").children(
                h.span.class("select-none").children("$ "),
                `${RUN[model.manager]} shadcn add `,
                h.span.class("select-none sm:hidden").attr("aria-hidden", "true").children("\\")
              ),
              h.span(h.props.registry),
              h.span
                .class(
                  model.phase === "leaving"
                    ? "text-foreground inline-block translate-y-3 opacity-0 transition-[opacity,translate] duration-300 ease-in motion-reduce:transition-none"
                    : model.phase === "entering"
                    ? "text-foreground animate-in fade-in slide-in-from-top-3 inline-block duration-300 ease-out motion-reduce:animate-none"
                    : "text-foreground inline-block"
                )
                .attr("aria-live", "off")
                .children(name),
              h.span(".json")
            )
        ),
        h.button
          .class(
            "text-muted-foreground hover:bg-accent hover:text-foreground absolute top-1 right-2 z-10 grid size-7 place-items-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
          )
          .attrs({ type: "button", "aria-label": model.copied ? "Copied" : "Copy command" })
          .on("click", CommandBoxMessage.ClickedCopy())
          .children(Icon(h, model.copied ? CheckIcon : CopyIcon, { class: "size-3.5" }))
      )
  }
})
