import type { Html } from "effect/ui/html"
import { ContextMenu, type ContextMenuParts } from "effect/ui/kit"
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
export { Menu as ContextMenuSub } from "effect/ui/kit"

const look = menuContent({
  slot: "context-menu",
  content:
    "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-36 rounded-lg p-1 shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-right-2 data-[side=inline-end]:slide-in-from-left-2 z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
  subContent:
    "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-36 rounded-lg p-1 shadow-md ring-1 duration-100 shadow-lg z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
  label: "text-muted-foreground px-1.5 py-1 text-xs font-medium data-inset:pl-7",
  item: "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:text-destructive focus:*:[svg]:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 group/context-menu-item relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  checkboxItem:
    "focus:bg-accent focus:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  radioItem:
    "focus:bg-accent focus:text-accent-foreground gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  checkboxIndicator: "absolute right-2 pointer-events-none",
  radioIndicator: "absolute right-2 pointer-events-none",
  separator: "bg-border -mx-1 my-1 h-px",
  shortcut: "text-muted-foreground group-focus/context-menu-item:text-accent-foreground ml-auto text-xs tracking-widest",
  subTrigger:
    "focus:bg-accent focus:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground gap-1.5 rounded-md px-1.5 py-1 text-sm data-inset:pl-7 [&_svg:not([class*='size-'])]:size-4 flex cursor-default items-center outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0"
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
        cn("select-none outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", options.class)
      )
    )
    .attr("data-slot", "context-menu-trigger")
