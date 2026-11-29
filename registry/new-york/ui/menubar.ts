import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Menu, Menubar } from "@effect/ui-kit"
import { type DropdownMenuParts, DropdownMenuTrigger, menuContent } from "@/registry/new-york/ui/dropdown-menu"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: one Tab stop for every menu inside it, the arrow keys moving
 * between them. Draw `MenubarRoot` in its `view`, and a `MenubarMenu` per menu
 * inside it, each with its own `key`. Keep which menu is open as one value in
 * your Model.
 */
export { Menubar }

/** One menu of the bar: the kit's `Menu`. Pass `sideOffset: 8` and `alignOffset: -4` for shadcn/ui's placement. */
export { Menu as MenubarMenu }

export type MenubarParts = Component.Headless.Parts<typeof Menubar>

/** A submenu: a `Menu` drawn inside a menu's content. */
export { Menu as MenubarSub }

const look = menuContent({
  slot: "menubar",
  content:
    "cn-menubar-content cn-menubar-content-logical cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
  subContent:
    "cn-menubar-sub-content cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
  label: "cn-menubar-label",
  item: "cn-menubar-item group/menubar-item relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  checkboxItem:
    "cn-menubar-checkbox-item relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  radioItem:
    "cn-menubar-radio-item relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  checkboxIndicator: "cn-menubar-checkbox-item-indicator pointer-events-none absolute flex items-center justify-center",
  radioIndicator: "cn-menubar-radio-item-indicator pointer-events-none absolute flex items-center justify-center",
  separator: "cn-menubar-separator -mx-1 my-1 h-px",
  shortcut: "cn-menubar-shortcut ml-auto",
  subTrigger:
    "cn-menubar-sub-trigger flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0"
})

/** A menu's box, under its trigger. Chain the items on it. */
export const MenubarContent = look.Content
export const MenubarGroup = look.Group
export const MenubarLabel = look.Label
export const MenubarItem = look.Item
export const MenubarCheckboxItem = look.CheckboxItem
export const MenubarRadioGroup = look.RadioGroup
export const MenubarRadioItem = look.RadioItem
export const MenubarSeparator = look.Separator
export const MenubarShortcut = look.Shortcut
export const MenubarSubTrigger = look.SubTrigger
export const MenubarSubContent = look.SubContent

interface ClassOption {
  readonly class?: string | undefined
}

/** The bar. Name it with `aria-label`. */
export const MenubarRoot = <Msg>(h: Html.H<Msg>, menubar: MenubarParts, options: ClassOption = {}) =>
  menubar
    .root(h.div.class(cn("cn-menubar flex items-center", options.class)))
    .attr("data-slot", "menubar")

/** A menu's button in the bar: `MenubarTrigger(h, menu).children("File")`. */
export const MenubarTrigger = <Msg>(h: Html.H<Msg>, menu: DropdownMenuParts, options: ClassOption = {}) =>
  DropdownMenuTrigger(h, menu, {
    class: cn(
      "cn-menubar-trigger flex items-center outline-hidden select-none data-popup-open:bg-accent data-popup-open:text-accent-foreground",
      options.class
    )
  }).attr("data-slot", "menubar-trigger")
