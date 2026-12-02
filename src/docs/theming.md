---
title: Theming
description: CSS variables for colors and radius, the same names as shadcn/ui.
---

The components use shadcn/ui's semantic color names, such as `bg-primary` and `text-muted-foreground`. Each is a CSS variable, so a theme is a set of variables.

## The variables

`shadcn init` writes these into your stylesheet, for `:root` and `.dark`:

```css
:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
}
```

There are also `card`, `popover`, `secondary`, `chart-1` to `chart-5` and the `sidebar` colors, each with its `-foreground`.

## How Tailwind sees them

An `@theme inline` block maps each variable to a Tailwind color, so `bg-primary` reads `--primary`:

```css
@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --radius-md: calc(var(--radius) - 2px);
}
```

## Adding a color

Define it for both modes, then map it:

```css
:root {
  --warning: oklch(0.84 0.16 84);
  --warning-foreground: oklch(0.28 0.07 46);
}

.dark {
  --warning: oklch(0.41 0.11 46);
  --warning-foreground: oklch(0.99 0.02 95);
}

@theme inline {
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
}
```

Then `bg-warning text-warning-foreground` works anywhere.

## Dark mode

The `.dark` variables apply when `<html>` has the `dark` class, through the custom variant `shadcn/tailwind.css` adds:

```css
@custom-variant dark (&:is(.dark *));
```

### Set it before the first paint

A script in `index.html`'s `<head>` sets the class before the page draws, so a dark page never flashes white. It follows the saved choice, or the system's.

```html
<script>
  try {
    const mode = localStorage.getItem("theme")
    if (mode === "dark" || (mode === null && matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark")
    }
  } catch {}
</script>
```

### A toggle

Changing the class is a side effect, so it is a Command. It has nothing to report, so `update` pipes it through `Command.asNoop`. The icons follow the class with `dark:` variants, so the view needs no state.

```ts
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { MoonIcon, SunIcon } from "@/lib/icons"
import { Icon } from "@/lib/icon"
import { Button } from "@/components/ui/button"

const ModeToggleMessage = UiSchema.TaggedEnum({ ClickedModeToggle: {} })

const ToggleMode = Command.make("ToggleMode", {}, () =>
  Effect.sync(() => {
    const dark = document.documentElement.classList.toggle("dark")
    localStorage.setItem("theme", dark ? "dark" : "light")
  }))

export const ModeToggle = Html.component({
  name: "ModeToggle",
  model: Schema.Struct({}),
  message: ModeToggleMessage
}).make({
  init: () => ({}),
  update: {
    ClickedModeToggle: ($) => $.run(ToggleMode.make().pipe(Command.asNoop))
  },
  view: (h) =>
    Button(h, { variant: "ghost", size: "icon", onPress: ModeToggleMessage.ClickedModeToggle() })
      .attr("aria-label", "Toggle dark mode")
      .children(Icon(h, SunIcon, { class: "hidden dark:block" }), Icon(h, MoonIcon, { class: "dark:hidden" }))
})
```
