---
title: Dropdown Menu
description: Displays a menu to the user — such as a set of actions or functions — triggered by a button.
kit: Menu
---

::ComponentPreview{name="dropdown-menu-demo"}

## Installation

::InstallCommand{name="dropdown-menu"}

Or copy the source into `components/ui/dropdown-menu.ts`:

::ComponentSource{name="dropdown-menu"}

## Usage

```ts
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
```

Whether the menu is open lives in your Model: the menu asks with `RequestedOpen` and `RequestedClose`. `items` lists every item with its label, in the order you draw them, for the arrow keys and typeahead. `Picked` reports the item the user chose.

```ts
const items = [
  { value: "profile", label: "Profile" },
  { value: "billing", label: "Billing" },
  { value: "team", label: "Team" }
]

DropdownMenu(h, {
  props: { open: model.open, items, sideOffset: 4 },
  onEmit: {
    RequestedOpen: () => Message.RequestedOpenAccountMenu(),
    RequestedClose: () => Message.RequestedCloseAccountMenu(),
    Picked: ({ value }) => Message.PickedAccountAction({ value }),
    Highlighted: () => undefined,
    RequestedQuery: () => undefined,
    Settled: () => undefined
  },
  view: (menu) =>
    h.div(
      Button(h, { variant: "outline", element: DropdownMenuTrigger(h, menu) }).children("Open"),
      DropdownMenuContent(h, menu).children(
        DropdownMenuLabel(h, menu).children("My Account"),
        DropdownMenuSeparator(h, menu),
        items.map(({ label, value }) => DropdownMenuItem(h, menu, { value }).children(label))
      )
    )
})
```

The content sits in the browser's top layer, so there's no `DropdownMenuPortal`. Placement is the root's: `side`, `align`, `sideOffset` and `alignOffset` are props of `DropdownMenu`, not of `DropdownMenuContent`. Pass `sideOffset: 4` for shadcn/ui's gap.

### Checkbox and radio items

A checkbox or radio item is checked while its entry in `items` has `checked: true`, so build `items` from your Model. Picking a checkbox item emits `Picked` with the new `checked`; picking a radio item emits its `value`.

```ts
items: [
  { value: "status-bar", label: "Status Bar", checked: model.statusBar },
  { value: "panel", label: "Panel", checked: model.panel }
]
```

### Submenus

A submenu is a second `DropdownMenuSub` (the same kit `Menu`) drawn inside the content, with the parent item's value as `parentItem`. Own its `open` as you own the root's, and list the trigger's value in the parent's `items`.

```ts
DropdownMenuSub(h, {
  props: { open: model.invite, items: inviteItems, parentItem: "invite" },
  onEmit: { /* as the root's */ },
  view: (submenu) =>
    h.div(
      DropdownMenuSubTrigger(h, menu, submenu, { value: "invite" }).children("Invite users"),
      DropdownMenuSubContent(h, submenu).children(
        DropdownMenuItem(h, submenu, { value: "email" }).children("Email")
      )
    )
})
```

## Examples

### Checkboxes

::ComponentPreview{name="dropdown-menu-checkboxes"}

### Radio Group

::ComponentPreview{name="dropdown-menu-radio-group"}

## API Reference

`DropdownMenu` and `DropdownMenuSub` are the kit's `Menu`.

| Prop | Type | |
| --- | --- | --- |
| `open` | `boolean` | Whether the content shows. |
| `items` | `{ value, label, disabled?, checked? }[]` | Every item, in drawing order. |
| `parentItem` | `string` | In a submenu, the parent's item that opens it. |
| `side`, `align` | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"`, `"start" \| "center" \| "end"` | Placement. |
| `sideOffset`, `alignOffset` | `number` | Gap from the trigger. |
| `modal` | `boolean` | Locks scrolling and outside presses while open. `true` by default. |
| `openOnHover`, `delay`, `closeDelay` | `boolean`, `number` | Open by resting the pointer on the trigger. |
| `loopFocus` | `boolean` | Arrow keys wrap around. `true` by default. |
| `disabled` | `boolean` | |

| Event | Payload |
| --- | --- |
| `RequestedOpen` | `{ reason, triggerId }` |
| `RequestedClose` | `{ reason }` |
| `Picked` | `{ value, checked? }` |
| `Highlighted` | `{ value, reason }` |
| `RequestedQuery` | `{ query, reason }` |
| `Settled` | `{ open }` |

| Part | Options |
| --- | --- |
| `DropdownMenuTrigger(h, menu)` | `class`, `disabled`, `openOnHover`, `delay`, `closeDelay` |
| `DropdownMenuContent(h, menu)` | `class` |
| `DropdownMenuItem(h, menu)` | `value`, `inset`, `variant: "default" \| "destructive"`, `closeOnClick`, `class` |
| `DropdownMenuLinkItem(h, menu)` | as `DropdownMenuItem`, on an `<a>` |
| `DropdownMenuCheckboxItem(h, menu)`, `DropdownMenuRadioItem(h, menu)` | `value`, `inset`, `closeOnClick`, `class` |
| `DropdownMenuRadioGroup(h, menu)` | `class` |
| `DropdownMenuGroup(h, menu)` | `group`, `class` |
| `DropdownMenuLabel(h, menu)` | `group` (names that group), `inset`, `class` |
| `DropdownMenuSeparator(h, menu)` | `class` |
| `DropdownMenuShortcut(h)` | `class` |
| `DropdownMenuSubTrigger(h, menu, submenu)` | `value`, `inset`, `class` |
| `DropdownMenuSubContent(h, submenu)` | `class` |
