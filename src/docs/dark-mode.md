---
title: Dark Mode
description: A dark class on the html element, set before the first paint.
---

The `.dark` variables apply when `<html>` has the `dark` class, through the custom variant the `style` item adds:

```css
@custom-variant dark (&:is(.dark *));
```

## Set it before the first paint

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

## A toggle

Changing the class is a side effect, so it is a Command. It has nothing to report, so `update` pipes it through `Command.asNoop`. The icons follow the class with `dark:` variants, so the view needs no state.

```ts
import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { Moon, Sun } from "lucide"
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
      .children(Icon(h, Sun, { class: "hidden dark:block" }), Icon(h, Moon, { class: "dark:hidden" }))
})
```
