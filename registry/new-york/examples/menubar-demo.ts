import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarRoot,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger
} from "@/registry/new-york/ui/menubar"

const profiles = [
  { value: "andy", label: "Andy" },
  { value: "benoit", label: "Benoit" },
  { value: "luis", label: "Luis" }
]

const MenubarDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: { menu: Schema.String },
  RequestedCloseMenu: { menu: Schema.String },
  PickedAction: { value: Schema.String, checked: Schema.Boolean }
})

export const MenubarDemo = Html.component({
  name: "MenubarDemo",
  model: Schema.Struct({
    open: Schema.NullOr(Schema.String),
    bookmarksBar: Schema.Boolean,
    fullUrls: Schema.Boolean,
    profile: Schema.String
  }),
  message: MenubarDemoMessage
}).make({
  init: () => ({ open: null, bookmarksBar: false, fullUrls: true, profile: "benoit" }),
  update: {
    RequestedOpenMenu: ($, { menu }) => $.evolve({ open: menu }),
    // A menu that closes because another opened reports after it.
    RequestedCloseMenu: ($, { menu }) => ($.model.open === menu ? $.evolve({ open: null }) : $.model),
    PickedAction: ($, { value, checked }) =>
      value === "bookmarks-bar"
        ? $.evolve({ bookmarksBar: checked })
        : value === "full-urls"
        ? $.evolve({ fullUrls: checked })
        : profiles.some((profile) => profile.value === value)
        ? $.evolve({ profile: value })
        : $.model
  },
  view: (h, model) => {
    type Entry =
      | { readonly kind: "item"; readonly value: string; readonly label: string; readonly shortcut?: string; readonly disabled?: boolean; readonly inset?: boolean }
      | { readonly kind: "checkbox"; readonly value: string; readonly label: string; readonly checked: boolean }
      | { readonly kind: "radio"; readonly value: string; readonly label: string; readonly checked: boolean }
      | { readonly kind: "separator"; readonly value: string }
    const menus: ReadonlyArray<{ readonly name: string; readonly entries: ReadonlyArray<Entry> }> = [
      {
        name: "File",
        entries: [
          { kind: "item", value: "new-tab", label: "New Tab", shortcut: "⌘T" },
          { kind: "item", value: "new-window", label: "New Window", shortcut: "⌘N" },
          { kind: "item", value: "incognito", label: "New Incognito Window", disabled: true },
          { kind: "separator", value: "file-1" },
          { kind: "item", value: "print", label: "Print...", shortcut: "⌘P" }
        ]
      },
      {
        name: "Edit",
        entries: [
          { kind: "item", value: "undo", label: "Undo", shortcut: "⌘Z" },
          { kind: "item", value: "redo", label: "Redo", shortcut: "⇧⌘Z" },
          { kind: "separator", value: "edit-1" },
          { kind: "item", value: "cut", label: "Cut" },
          { kind: "item", value: "copy", label: "Copy" },
          { kind: "item", value: "paste", label: "Paste" }
        ]
      },
      {
        name: "View",
        entries: [
          { kind: "checkbox", value: "bookmarks-bar", label: "Always Show Bookmarks Bar", checked: model.bookmarksBar },
          { kind: "checkbox", value: "full-urls", label: "Always Show Full URLs", checked: model.fullUrls },
          { kind: "separator", value: "view-1" },
          { kind: "item", value: "reload", label: "Reload", shortcut: "⌘R", inset: true }
        ]
      },
      {
        name: "Profiles",
        entries: profiles.map((profile) => ({ kind: "radio", ...profile, checked: model.profile === profile.value }))
      }
    ]
    return Menubar(h, {
      props: {},
      view: (menubar) =>
        MenubarRoot(h, menubar).attr("aria-label", "Browser").children(
          menus.map(({ name, entries }) =>
            MenubarMenu(h, {
              key: name,
              props: {
                open: model.open === name,
                sideOffset: 8,
                alignOffset: -4,
                align: "start",
                items: entries.flatMap((entry) =>
                  entry.kind === "separator"
                    ? []
                    : [{
                      value: entry.value,
                      label: entry.label,
                      ...(entry.kind === "item" ? { disabled: entry.disabled === true } : { checked: entry.checked })
                    }]
                )
              },
              onEmit: {
                RequestedOpen: () => MenubarDemoMessage.RequestedOpenMenu({ menu: name }),
                RequestedClose: () => MenubarDemoMessage.RequestedCloseMenu({ menu: name }),
                Picked: ({ value, checked }) => MenubarDemoMessage.PickedAction({ value, checked: checked === true }),
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (menu) => {
                const radios = entries.filter((entry) => entry.kind === "radio")
                return h.div(
                  MenubarTrigger(h, menu).children(name),
                  MenubarContent(h, menu, { class: "min-w-[12rem]" }).children(
                    radios.length > 0
                      ? MenubarRadioGroup(h, menu).children(
                        radios.map((entry) => MenubarRadioItem(h, menu, { value: entry.value }).key(entry.value).children(entry.label))
                      )
                      : entries.map((entry) =>
                        entry.kind === "separator"
                          ? MenubarSeparator(h, menu).key(entry.value)
                          : entry.kind === "checkbox"
                          ? MenubarCheckboxItem(h, menu, { value: entry.value }).key(entry.value).children(entry.label)
                          : MenubarItem(h, menu, { value: entry.value, inset: entry.kind === "item" && entry.inset === true })
                            .key(entry.value)
                            .children(
                              entry.label,
                              entry.kind === "item" && entry.shortcut !== undefined && MenubarShortcut(h).children(entry.shortcut)
                            )
                      )
                  )
                )
              }
            })
          )
        )
    })
  }
})
