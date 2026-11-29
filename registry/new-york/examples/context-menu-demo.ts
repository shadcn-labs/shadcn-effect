import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger
} from "@/registry/new-york/ui/context-menu"

const people = [
  { value: "pedro", label: "Pedro Duarte" },
  { value: "colm", label: "Colm Tuite" }
]

const ContextMenuDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  PickedAction: { value: Schema.String, checked: Schema.Boolean }
})

export const ContextMenuDemo = Html.component({
  name: "ContextMenuDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    bookmarks: Schema.Boolean,
    fullUrls: Schema.Boolean,
    person: Schema.String,
    last: Schema.NullOr(Schema.String)
  }),
  message: ContextMenuDemoMessage
}).make({
  init: () => ({ open: false, bookmarks: true, fullUrls: false, person: "pedro", last: null }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    PickedAction: ($, { value, checked }) =>
      value === "bookmarks"
        ? $.evolve({ bookmarks: checked })
        : value === "full-urls"
        ? $.evolve({ fullUrls: checked })
        : people.some((person) => person.value === value)
        ? $.evolve({ person: value })
        : $.evolve({ last: value })
  },
  view: (h, model) =>
    ContextMenu(h, {
      props: {
        open: model.open,
        items: [
          { value: "back", label: "Back" },
          { value: "forward", label: "Forward", disabled: true },
          { value: "reload", label: "Reload" },
          { value: "bookmarks", label: "Show Bookmarks", checked: model.bookmarks },
          { value: "full-urls", label: "Show Full URLs", checked: model.fullUrls },
          ...people.map((person) => ({ ...person, checked: model.person === person.value }))
        ]
      },
      onEmit: {
        RequestedOpen: () => ContextMenuDemoMessage.RequestedOpenMenu(),
        RequestedClose: () => ContextMenuDemoMessage.RequestedCloseMenu(),
        Picked: ({ value, checked }) => ContextMenuDemoMessage.PickedAction({ value, checked: checked === true }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (contextMenu) =>
        h.div.class("flex flex-col items-center gap-3").children(
          ContextMenuTrigger(h, contextMenu, {
            class: "flex h-[150px] w-[300px] items-center justify-center rounded-md border border-dashed text-sm"
          }).children("Right click here"),
          h.p.class("text-muted-foreground text-sm").children(model.last === null ? "Nothing picked yet" : `Picked ${model.last}`),
          ContextMenuContent(h, contextMenu, { class: "w-52" }).children(
            ContextMenuItem(h, contextMenu, { value: "back", inset: true }).children("Back", ContextMenuShortcut(h).children("⌘[")),
            ContextMenuItem(h, contextMenu, { value: "forward", inset: true }).children("Forward", ContextMenuShortcut(h).children("⌘]")),
            ContextMenuItem(h, contextMenu, { value: "reload", inset: true }).children("Reload", ContextMenuShortcut(h).children("⌘R")),
            ContextMenuSeparator(h, contextMenu),
            ContextMenuCheckboxItem(h, contextMenu, { value: "bookmarks" }).children("Show Bookmarks"),
            ContextMenuCheckboxItem(h, contextMenu, { value: "full-urls" }).children("Show Full URLs"),
            ContextMenuSeparator(h, contextMenu),
            ContextMenuRadioGroup(h, contextMenu).children(
              ContextMenuLabel(h, contextMenu, { inset: true }).children("People"),
              people.map((person) =>
                ContextMenuRadioItem(h, contextMenu, { value: person.value }).key(person.value).children(person.label)
              )
            )
          )
        )
    })
})
