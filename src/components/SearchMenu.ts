import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { Effect, Queue, Schema, Stream } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowRightIcon, CircleDashedIcon, CornerDownLeftIcon, SearchIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { guides } from "#site/docs/guides"
import { items } from "#site/registry"
import { AppRoute } from "#site/routes"

interface Link {
  readonly title: string
  readonly href: string
}

const dedupe = (links: ReadonlyArray<Link>) => links.filter((link, index) => links.findIndex((other) => other.href === link.href) === index)

/** The header's pages, then every guide. */
const pages: ReadonlyArray<Link> = dedupe([
  { title: "Docs", href: AppRoute.print(AppRoute.Doc({ params: { slug: "introduction" } })) },
  { title: "Components", href: AppRoute.print(AppRoute.Components()) },
  { title: "Sponsors", href: AppRoute.print(AppRoute.Sponsors()) },
  ...guides.map((guide) => ({ title: guide.frontmatter.title, href: AppRoute.print(AppRoute.Doc({ params: { slug: guide.slug } })) })),
  { title: "llms.txt", href: "/llms.txt" }
])

const components: ReadonlyArray<Link> = items.map((item) => ({
  title: item.title,
  href: AppRoute.print(AppRoute.Component({ params: { name: item.name } }))
}))

const groupsFor = (query: string) => {
  const needle = query.trim().toLowerCase()
  const match = (link: Link) => link.title.toLowerCase().includes(needle)
  return [
    { heading: "Pages", icon: ArrowRightIcon, items: pages.filter(match) },
    { heading: "Components", icon: CircleDashedIcon, items: components.filter(match) }
  ].filter((group) => group.items.length > 0)
}

const kbd =
  "bg-muted text-muted-foreground pointer-events-none inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-sm px-1 font-sans text-xs font-medium select-none [&_svg]:size-3"

const SearchMenuMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  PressedShortcut: {},
  UpdatedQuery: { value: Schema.String },
  PressedKey: { key: Schema.String },
  HoveredItem: { index: Schema.Number },
  ClickedItem: { href: Schema.String },
  DetectedPlatform: { mac: Schema.Boolean }
})

type Watched = { readonly _tag: "Shortcut" } | { readonly _tag: "Platform"; readonly mac: boolean }

/** ⌘K or Ctrl+K anywhere, and `/` outside a text field, toggle the menu. */
const WatchShortcut = Mount.makeStream("WatchSearchShortcut", {}, (_node: HTMLElement) =>
  Stream.callback<Watched>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        Queue.offerUnsafe(queue, { _tag: "Platform", mac: /Mac|iPhone|iPad/.test(navigator.platform) })
        const onKeyDown = (event: KeyboardEvent) => {
          const target = event.target
          const typing =
            target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
          if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
            event.preventDefault()
            Queue.offerUnsafe(queue, { _tag: "Shortcut" })
          }
        }
        document.addEventListener("keydown", onKeyDown)
        return () => document.removeEventListener("keydown", onKeyDown)
      }),
      (detach) => Effect.sync(detach)
    )
  ))

/** Every link loads a prerendered page. */
const Go = Command.make("GoToSearchResult", { args: { href: Schema.String } }, ({ href }) =>
  Effect.sync(() => window.location.assign(href)))

const ScrollSelected = Command.make("ScrollSearchSelection", {}, () =>
  Effect.sync(() => document.querySelector('[data-slot="search-menu"] [data-selected="true"]')?.scrollIntoView({ block: "nearest" })))

/** The ⌘K search dialog of the shadcn docs: pages and components, keyboard navigable. */
export const SearchMenu = Html.component({
  name: "SearchMenu",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String, selected: Schema.Number, mac: Schema.Boolean }),
  message: SearchMenuMessage
}).make({
  init: () => ({ open: false, query: "", selected: 0, mac: true }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: true, query: "", selected: 0 }),
    RequestedClose: ($) => $.evolve({ open: false }),
    PressedShortcut: ($) => $.evolve({ open: !$.model.open, query: "", selected: 0 }),
    UpdatedQuery: ($, { value }) => $.evolve({ query: value, selected: 0 }),
    PressedKey: ($, { key }) => {
      const flat = groupsFor($.model.query).flatMap((group) => group.items)
      if (key === "Enter") {
        const item = flat[$.model.selected]
        return item === undefined ? $.model : $.evolve({ open: false }).run(Go.make({ href: item.href }).pipe(Command.asNoop))
      }
      const step = key === "ArrowDown" ? 1 : -1
      const count = Math.max(flat.length, 1)
      return $.evolve({ selected: ($.model.selected + step + count) % count }).run(ScrollSelected.make().pipe(Command.asNoop))
    },
    HoveredItem: ($, { index }) => (index === $.model.selected ? $.model : $.evolve({ selected: index })),
    ClickedItem: ($, { href }) => $.evolve({ open: false }).run(Go.make({ href }).pipe(Command.asNoop)),
    DetectedPlatform: ($, { mac }) => $.evolve({ mac })
  },
  view: (h, model) => {
    const visible = groupsFor(model.query)
    const flat = visible.flatMap((group) => group.items)
    const selected = Math.min(model.selected, Math.max(flat.length - 1, 0))
    let index = -1
    return Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => SearchMenuMessage.RequestedOpen(),
        RequestedClose: () => SearchMenuMessage.RequestedClose(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.class("w-full").children(
          dialog
            .trigger(
              h.button.class(
                "bg-muted/60 text-muted-foreground hover:bg-muted dark:bg-card relative inline-flex h-8 w-full items-center justify-start rounded-md ps-2.5 text-sm font-normal whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:pe-12 md:w-40 lg:w-56 xl:w-64"
              )
            )
            .onMount(
              WatchShortcut().pipe(
                Mount.map((event) =>
                  event._tag === "Shortcut" ? SearchMenuMessage.PressedShortcut() : SearchMenuMessage.DetectedPlatform({ mac: event.mac })
                )
              )
            )
            .children(
              h.span.class("hidden lg:inline-flex").children("Search documentation..."),
              h.span.class("inline-flex lg:hidden").children("Search..."),
              h.span.class("absolute top-1.5 right-1.5 hidden gap-1 sm:flex").children(
                h.kbd.class(kbd).children(model.mac ? "⌘" : "Ctrl"),
                h.kbd.class(cn(kbd, "aspect-square")).children("K")
              )
            ),
          dialog
            .popup(
              h.div.class(
                "bg-background dark:bg-[oklch(0.205_0_0)] fixed top-1/2 left-1/2 z-50 flex w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl bg-clip-padding p-2 pb-11 shadow-2xl ring-4 ring-neutral-200/80 outline-none sm:max-w-lg dark:ring-neutral-800 data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95 data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95"
              )
            )
            .attr("data-slot", "search-menu")
            .forward((popup) => {
              const portal = dialog.portal(h.div)
              if (portal === undefined) return h.el("template")
              return portal.children(
                dialog.backdrop(h.div.class("fixed inset-0 z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs data-[open]:animate-in data-[open]:fade-in-0 data-[closed]:animate-out data-[closed]:fade-out-0")),
                popup.children(
                  dialog.title(h.h2.class("sr-only")).children("Search documentation..."),
                  dialog.description(h.p.class("sr-only")).children("Search for a page or a component."),
                  h.div.class("border-input bg-input/50 flex h-9 items-center gap-2 rounded-md border px-3 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:opacity-50").children(
                    Icon(h, SearchIcon),
                    h.input
                      .class("placeholder:text-muted-foreground flex h-9 w-full bg-transparent text-sm outline-none")
                      .attrs({
                        placeholder: "Search documentation...",
                        "aria-label": "Search documentation",
                        autofocus: "",
                        role: "combobox",
                        "aria-expanded": "true",
                        "aria-controls": "search-menu-list"
                      })
                      .value(model.query)
                      .on("input", ({ value }) => SearchMenuMessage.UpdatedQuery({ value }))
                      .on(
                        "keydown",
                        ({ key }) => (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" ? SearchMenuMessage.PressedKey({ key }) : undefined),
                        { preventDefault: true }
                      )
                  ),
                  h.div
                    .class("max-h-[300px] min-h-80 scroll-py-1.5 overflow-x-hidden overflow-y-auto [scrollbar-width:none]")
                    .attrs({ id: "search-menu-list", role: "listbox" })
                    .children(
                      flat.length === 0 ? h.div.class("text-muted-foreground py-12 text-center text-sm").children("No results found.") : null,
                      visible.map((group) =>
                        h.div.key(group.heading).attrs({ role: "group", "aria-label": group.heading }).children(
                          h.div.class("text-muted-foreground scroll-mt-16 p-3 pb-1 text-xs font-medium").children(group.heading),
                          group.items.map((item) => {
                            index += 1
                            const itemIndex = index
                            return h.a
                              .key(item.href)
                              .class(
                                "data-[selected=true]:border-input data-[selected=true]:bg-input/50 relative flex h-9 cursor-default items-center gap-2 rounded-md border border-transparent px-3 text-sm font-medium select-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
                              )
                              .attrs({
                                href: item.href,
                                role: "option",
                                "aria-selected": itemIndex === selected ? "true" : "false",
                                "data-selected": itemIndex === selected ? "true" : "false"
                              })
                              .on("pointermove", () => SearchMenuMessage.HoveredItem({ index: itemIndex }))
                              .on("click", () => SearchMenuMessage.ClickedItem({ href: item.href }), { preventDefault: true })
                              .children(Icon(h, group.icon), item.title)
                          })
                        )
                      )
                    ),
                  h.div
                    .class(
                      "text-muted-foreground absolute inset-x-0 bottom-0 z-20 flex h-10 items-center gap-2 overflow-hidden rounded-b-xl border-t border-t-neutral-100 bg-neutral-50 px-4 text-xs font-medium dark:border-t-neutral-700 dark:bg-neutral-800"
                    )
                    .children(h.kbd.class(kbd).children(Icon(h, CornerDownLeftIcon)), "Go to Page")
                )
              )
            })
        )
    })
  }
})
