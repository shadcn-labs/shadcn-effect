---
title: Introduction
description: shadcn/ui's components, ported to Effect UI. Copy them into your project and make them yours.
---

This is not a component library. It is how you build your own, on [Effect UI](https://ui.effect.website).

Every component is a file of Tailwind CSS classes over a headless component from `@effect/ui-kit`. The kit owns the behaviour: state, keyboard handling, focus, ARIA and data attributes. The file owns the look, and the look is shadcn/ui's new-york style.

You add a component with the shadcn CLI, and it lands in your project as source:

```bash
pnpm dlx shadcn@latest add https://shadcn-effect.dev/r/dialog.json
```

## How it differs from shadcn/ui

shadcn/ui is written for React. Effect UI has no hooks and no JSX: a component is a Model, messages, a pure `update` and a `view`, all described with `Schema`. The port follows from that.

- **Every value lives in your Model.** A dialog doesn't open itself. It asks with `RequestedOpen`, your `update` stores `open: true`, and you pass it back as a prop. You can refuse: an editor with unsaved changes can keep its dialog open.
- **Views are builders.** You write `Button(h, { variant: "outline" }).children("Save")` where React writes `<Button variant="outline">Save</Button>`.
- **Compound components take their parts.** A `Dialog` hands its `view` a `dialog` object, and each styled part takes it: `DialogContent(h, dialog)`, `DialogTitle(h, dialog)`.
- **Behaviour comes from the kit.** Positioning, typeahead, roving focus, dismissal and the top layer are `@effect/ui-kit`'s, so the files here are only classes and markup.

## FAQ

### Why copy the code instead of installing a package?

For the reason shadcn/ui gives: you own it. When a component doesn't fit, you change its classes or its markup in your own file, without a wrapper or an override.

### Is Effect UI stable?

No. It is in public preview and not on npm yet, so the components are written against a snapshot build. See [Installation](/docs/installation).

### Does it render on the server?

Yes. Every component renders on the server and hydrates in the browser. This site is an Effect UI app, prerendered to static HTML.
