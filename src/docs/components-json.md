---
title: components.json
description: The file that tells the shadcn CLI where your components, utilities and styles go.
---

The CLI reads `components.json` at the root of your project. It is shadcn/ui's file, unchanged; `shadcn init` writes it for you.

## style

One of shadcn/ui's styles: `vega`, `nova`, `maia`, `lyra`, `mira`, `luma`, `sera` or `rhea`. The components are added in the style of the registry tree that `registries` names, so keep the two in step.

## iconLibrary

`lucide`, `tabler`, `hugeicons`, `phosphor` or `remixicon`. The components import their icons from `lib/icons.ts`, which the tree draws from this library; there is no icon package to install.

## aliases

Where each kind of file lands. The components import each other through these aliases, and the CLI rewrites their imports to match yours.

| Alias | Gets | Default |
| --- | --- | --- |
| `ui` | `components/ui/*.ts` | `@/components/ui` |
| `lib` | `lib/icon.ts`, `lib/icons.ts` | `@/lib` |
| `utils` | the `cn` helper | `@/lib/utils` |
| `components` | `components/examples/*.ts`, `components/blocks/*.ts` | `@/components` |

Each alias needs a matching `paths` entry in `tsconfig.json`, and Vite needs `resolve.tsconfigPaths: true` to follow it.

## tailwind.css

The stylesheet `init` writes the theme's CSS variables, the font and the menu CSS into, such as `src/style.css`.

## tsx

The components are `.ts` files with no JSX. The CLI copies them whatever `tsx` says.

## registries

`init` names the tree for your style and icon library:

```json
{
  "registries": {
    "@shadcn-effect": "https://shadcn-effect.dev/r/nova/lucide/{name}.json"
  }
}
```

```bash
pnpm dlx shadcn@latest add @shadcn-effect/button
```
