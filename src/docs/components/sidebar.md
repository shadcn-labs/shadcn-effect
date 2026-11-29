---
title: Sidebar
description: A composable, themeable and customizable sidebar component.
---

::ComponentPreview{name="sidebar-demo"}

## Installation

::InstallCommand{name="sidebar"}

Or copy the source into `components/ui/sidebar.ts`:

::ComponentSource{name="sidebar"}

## Usage

```ts
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  SidebarWrapper
} from "@/components/ui/sidebar"
```

`SidebarProvider` owns whether the sidebar is open, so it is a component with a `view`, where shadcn/ui's is a React context. Draw the whole layout in its `view`, and pass the parts to the pieces that need them:

```ts
SidebarProvider(h, {
  props: {},
  onEmit: { Changed: () => undefined },
  view: (sidebar) =>
    SidebarWrapper(h, sidebar).children(
      Sidebar(h, sidebar, { collapsible: "icon" }).children(
        SidebarHeader(h).children(...),
        SidebarContent(h).children(SidebarGroup(h).children(...)),
        SidebarFooter(h).children(...)
      ),
      SidebarInset(h).children(
        h.header.children(SidebarTrigger(h, sidebar)),
        ...
      )
    )
})
```

- **`SidebarWrapper`** is shadcn/ui's provider `<div>`: the flex box that sets `--sidebar-width` and `--sidebar-width-icon`. Override them with `.style({ "--sidebar-width": "20rem" })`.
- **`Sidebar`** takes `side` (`left`, `right`), `variant` (`sidebar`, `floating`, `inset`) and `collapsible` (`offcanvas`, `icon`, `none`).
- **`SidebarTrigger`** and **`SidebarRail`** toggle it. So does Cmd/Ctrl+B.
- **`SidebarMenuButton`** takes `isActive`, `variant`, `size` and `tooltip`. Pass `element` to render it as a link or as another part's trigger: `SidebarMenuButton(h, { element: DropdownMenuTrigger(h, menu) })`.

## Controlled

Pass `open` to own the desktop state in your Model, and update it from `Changed`:

```ts
SidebarProvider(h, {
  props: { open: model.sidebarOpen },
  onEmit: { Changed: ({ open }) => Message.ToggledSidebar({ open }) },
  view: (sidebar) => ...
})
```

The provider also writes a `sidebar_state` cookie on each change, as shadcn/ui's does: read it on the server to pass `defaultOpen`.

## Mobile

Below the `md` breakpoint the sidebar opens as a sheet over the page, with a backdrop. Escape or a press on the backdrop closes it.

## Blocks

The [sidebar blocks](/blocks#sidebar) build sixteen layouts with it: collapsible groups, submenus, floating and inset variants, nested sidebars, a file tree, a calendar and a sidebar in a dialog.
