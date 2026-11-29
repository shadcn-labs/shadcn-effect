---
title: Effect UI for shadcn/ui users
description: The few ideas you need to read and change the components.
---

## A component

An Effect UI component is described by Schemas and pure functions. This one counts presses of a `Button`:

```ts
import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/components/ui/button"

const CounterMessage = UiSchema.TaggedEnum({ ClickedIncrement: {} })

export const Counter = Html.component({
  name: "Counter",
  model: Schema.Struct({ count: Schema.Number }),
  message: CounterMessage
}).make({
  init: () => ({ count: 0 }),
  update: {
    ClickedIncrement: ($) => $.evolve({ count: (count) => count + 1 })
  },
  view: (h, model) =>
    Button(h, { onPress: CounterMessage.ClickedIncrement() }).children(`Pressed ${model.count} times`)
})
```

- The **Model** is the state, a `Schema.Struct`.
- A **message** is a fact about what happened, named in the past tense: `ClickedIncrement`, not `Increment`.
- **`update`** turns a message into a new Model. Side effects, such as a timer or a fetch, are Commands it returns.
- **`view`** draws the Model with `h`, a builder per HTML tag.

## Controlled components

The kit's components own no value you'd want to keep. A `Checkbox` reads `checked` from its props and emits `Toggled` when the user asks for a change; you store it:

```ts
Checkbox(h, {
  props: { checked: model.terms, id: "terms" },
  onEmit: { Toggled: ({ checked }) => Message.ToggledTerms({ checked }) }
})
```

`onEmit` maps each of the component's events to one of your messages. List every event; map one you don't need to `() => undefined`.

## Parts

A compound component, such as `Dialog`, is headless: it gives its `view` an object of parts, and the styled functions in `components/ui` apply them to elements.

```ts
Dialog(h, {
  props: { open: model.open },
  onEmit: {
    RequestedOpen: () => Message.RequestedOpenDialog(),
    RequestedClose: () => Message.RequestedCloseDialog(),
    Settled: () => undefined
  },
  view: (dialog) =>
    h.div(
      Button(h, { variant: "outline", element: DialogTrigger(h, dialog) }).children("Open"),
      DialogContent(h, dialog).children(DialogTitle(h, dialog).children("Hello"))
    )
})
```

To change how a part looks, edit its classes in `components/ui/dialog.ts`, or pass `class`, which `cn` merges: `DialogContent(h, dialog, { class: "sm:max-w-md" })`.

## Keys

Two children of one component in one view, such as two `Checkbox`es, each need a `key`, so Effect UI can tell them apart: `Checkbox(h, { key: "terms", ... })`.

## Learn more

Effect UI's own guide ships with the package as `node_modules/@effect/ui/AGENTS.md`, and lives at [ui.effect.website](https://ui.effect.website).
