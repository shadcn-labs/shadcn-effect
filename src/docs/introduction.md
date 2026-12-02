---
title: Introduction
description: shadcn/ui's components, ported to Effect UI. Copy them into your project and make them yours.
---

This is not a component library. It is how you build your own, on [Effect UI](https://ui.effect.website).

Every component is a file of Tailwind CSS classes over a headless component from `effect/ui/kit`. The kit owns the behaviour: state, keyboard handling, focus, ARIA and data attributes. The file owns the look, and the look is shadcn/ui's.

You add a component with the shadcn CLI, and it lands in your project as source:

::Command{args="shadcn@latest add https://shadcn-effect.com/r/dialog.json"}

## How it differs from shadcn/ui

shadcn/ui is written for React. Effect UI has no hooks and no JSX: a component is a Model, messages, a pure `update` and a `view`, all described with `Schema`. The port follows from that.

- **Every value lives in your Model.** A dialog doesn't open itself. It asks with `RequestedOpen`, your `update` stores `open: true`, and you pass it back as a prop. You can refuse: an editor with unsaved changes can keep its dialog open.
- **Views are builders.** You write `Button(h, { variant: "outline" }).children("Save")` where React writes `<Button variant="outline">Save</Button>`.
- **Compound components take their parts.** A `Dialog` hands its `view` a `dialog` object, and each styled part takes it: `DialogContent(h, dialog)`, `DialogTitle(h, dialog)`.
- **Behaviour comes from the kit.** Positioning, typeahead, roving focus, dismissal and the top layer are `effect/ui/kit`'s, so the files here are only classes and markup.

## A component

An Effect UI component is described by Schemas and pure functions. This one counts presses of a `Button`:

```ts
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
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

Two children of one component in one view, such as two `Checkbox`es, each need a `key`, so Effect UI can tell them apart: `Checkbox(h, { key: "terms", ... })`.

## From shadcn/ui to Effect UI

| shadcn/ui (React) | shadcn-effect |
| --- | --- |
| `<Button variant="outline">Save</Button>` | `Button(h, { variant: "outline" }).children("Save")` |
| `className="w-40"` | `class: "w-40"`, or `.class("w-40")` on an element |
| `<Button asChild><a href="/" /></Button>` | `h.a.class(buttonVariants()).attr("href", "/")` |
| `<DialogTrigger asChild><Button /></DialogTrigger>` | `Button(h, { element: DialogTrigger(h, dialog) })` |
| `useState` + `onCheckedChange` | a Model field + `onEmit: { Toggled }` |
| `lucide-react` | `@/lib/icons` (same icon names) |

## FAQ

### Why copy the code instead of installing a package?

For the reason shadcn/ui gives: you own it. When a component doesn't fit, you change its classes or its markup in your own file, without a wrapper or an override.

### Which Effect UI does it use?

Effect UI ships in the `effect` package from version 4.2: the core in `effect/ui`, the HTML renderer in `effect/ui/html` and the headless kit in `effect/ui/kit`. The components need `effect@^4.2.0` and nothing else from Effect. Its APIs are still marked experimental. See [Installation](/docs/installation).

### Does it render on the server?

Yes. Every component renders on the server and hydrates in the browser. This site is an Effect UI app, prerendered to static HTML.

### Where do I learn more about Effect UI?

Effect UI's own guide ships with the package as `node_modules/effect/ui/AGENTS.md`, and lives at [ui.effect.website](https://ui.effect.website).
