import type { Html } from "@effect/ui/html"
import { ContextMenu, type ContextMenuParts } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"
import { menuContent } from "@/registry/new-york/ui/dropdown-menu"

/**
 * The root: a `Menu` that opens at the pointer on a right click, or after a
 * long press on a touch screen. Draw `ContextMenuTrigger` and
 * `ContextMenuContent` in its `view`, and list every item in `items`.
 */
export { ContextMenu }

export type { ContextMenuParts }

/** A submenu: a `Menu` drawn inside the content, as with a dropdown menu. */
export { Menu as ContextMenuSub } from "@effect/ui-kit"

const look = menuContent({
  slot: "context-menu",
  content:
    "cn-context-menu-content cn-context-menu-content-logical cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
  subContent:
    "cn-context-menu-content cn-context-menu-subcontent cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
  label: "cn-context-menu-label",
  item: "cn-context-menu-item group/context-menu-item relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  checkboxItem:
    "cn-context-menu-checkbox-item relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  radioItem:
    "cn-context-menu-radio-item relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  checkboxIndicator: "cn-context-menu-item-indicator pointer-events-none",
  radioIndicator: "cn-context-menu-item-indicator pointer-events-none",
  separator: "cn-context-menu-separator",
  shortcut: "cn-context-menu-shortcut",
  subTrigger:
    "cn-context-menu-sub-trigger flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0"
})

/** The menu's box, at the pointer. Chain the items on it. */
export const ContextMenuContent = look.Content
export const ContextMenuGroup = look.Group
export const ContextMenuLabel = look.Label
export const ContextMenuItem = look.Item
export const ContextMenuCheckboxItem = look.CheckboxItem
export const ContextMenuRadioGroup = look.RadioGroup
export const ContextMenuRadioItem = look.RadioItem
export const ContextMenuSeparator = look.Separator
export const ContextMenuShortcut = look.Shortcut
export const ContextMenuSubTrigger = look.SubTrigger
export const ContextMenuSubContent = look.SubContent

/**
 * The area a right click opens the menu over. The Menu key and Shift+F10
 * open it from the keyboard, so it takes focus.
 * `ContextMenuTrigger(h, contextMenu, { class: "h-36 w-72 rounded-md border border-dashed" }).children("Right click here")`
 */
export const ContextMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  contextMenu: ContextMenuParts,
  options: { readonly class?: string | undefined } = {}
) =>
  contextMenu
    .trigger(
      h.div.class(
        cn("cn-context-menu-trigger select-none outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", options.class)
      )
    )
    .attr("data-slot", "context-menu-trigger")
