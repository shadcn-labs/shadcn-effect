---
title: Button
description: Displays a button or a component that looks like a button.
kit: Button
---

::ComponentPreview{name="button-demo"}

## Installation

::InstallCommand{name="button"}

Or copy the source into `components/ui/button.ts`:

::ComponentSource{name="button"}

## Usage

```ts
import { Button } from "@/components/ui/button"
```

A press sends your message to `update`:

```ts
Button(h, { variant: "outline", onPress: Message.ClickedSave() }).children("Save")
```

## Styling another element

`buttonVariants` gives you the classes on their own, for a link that looks like a button:

```ts
h.a.class(buttonVariants({ variant: "outline" })).attr("href", "/login").children("Login")
```

To draw a part of another component as a button, such as a dialog's trigger, pass the part as `element`:

```ts
Button(h, { variant: "outline", element: dialog.trigger(h.button) }).children("Open")
```

## Examples

### Size

::ComponentPreview{name="button-size"}

### Secondary

::ComponentPreview{name="button-secondary"}

### Destructive

::ComponentPreview{name="button-destructive"}

### Outline

::ComponentPreview{name="button-outline"}

### Ghost

::ComponentPreview{name="button-ghost"}

### Link

::ComponentPreview{name="button-link"}

### Icon

::ComponentPreview{name="button-icon"}

### With Icon

The spacing between the icon and the text adjusts to the button's size.

::ComponentPreview{name="button-with-icon"}

### Loading

`focusableWhenDisabled` keeps focus on the button while it works.

::ComponentPreview{name="button-loading"}

## API Reference

| Option | Type | Default |
| --- | --- | --- |
| `variant` | `"default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "link"` | `"default"` |
| `size` | `"default" \| "sm" \| "lg" \| "icon" \| "icon-sm" \| "icon-lg"` | `"default"` |
| `onPress` | `Msg` | |
| `props` | `{ disabled?, focusableWhenDisabled?, type? }` | |
| `element` | a `<button>` builder | `h.button` |
| `class` | `string` | |
