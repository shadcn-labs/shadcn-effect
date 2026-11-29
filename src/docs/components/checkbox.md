---
title: Checkbox
description: A control that allows the user to toggle between checked and not checked.
kit: Checkbox
---

::ComponentPreview{name="checkbox-demo"}

## Installation

::InstallCommand{name="checkbox"}

Or copy the source into `components/ui/checkbox.ts`:

::ComponentSource{name="checkbox"}

## Usage

```ts
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
```

The checkbox is controlled: you keep `checked` in your Model and store what `Toggled` asks for.

```ts
h.div.class("flex items-center gap-3").children(
  Checkbox(h, {
    props: { checked: model.terms, id: "terms" },
    onEmit: { Toggled: ({ checked }) => Message.ToggledTerms({ checked }) }
  }),
  Label(h).attr("for", "terms").children("Accept terms and conditions")
)
```

## Custom layouts

For markup of your own, such as a whole card that toggles the checkbox, draw `CheckboxRoot` and `CheckboxIndicator` inside the kit's `Checkbox`:

```ts
import { Checkbox as CheckboxPrimitive } from "@effect/ui-kit"
import { CheckboxIndicator, CheckboxRoot } from "@/components/ui/checkbox"

CheckboxPrimitive(h, {
  props: { checked: model.backups },
  onEmit: { Toggled: ({ checked }) => Message.ToggledBackups({ checked }) },
  view: (checkbox) =>
    h.label.class("flex items-start gap-3 rounded-lg border p-3 has-[[data-checked]]:bg-accent").children(
      CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)),
      "Daily backups"
    )
})
```

## API Reference

| Prop | Type | |
| --- | --- | --- |
| `checked` | `boolean` | Ticked or not. |
| `indeterminate` | `boolean` | Shows a dash instead. |
| `disabled`, `readOnly`, `required` | `boolean` | |
| `name`, `value` | `string` | The form field. |

| Event | Payload |
| --- | --- |
| `Toggled` | `{ checked: boolean }` |
