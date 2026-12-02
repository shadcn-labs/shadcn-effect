---
title: Registry
description: How the shadcn-effect registry is structured and how to use it with the shadcn CLI.
---

shadcn-effect is a [shadcn registry](https://ui.shadcn.com/docs/registry): components distributed as source code over HTTP. The shadcn CLI reads a JSON descriptor for each item and copies its files into your project. It works with the CLI as it is.

## Initializing a project

::Command{args="shadcn@latest init https://shadcn-effect.com/r/init.json"}

The init item is a `registry:base`. It writes `components.json` with the `@shadcn-effect` registry, installs `effect@^4.2.0` (Effect UI and its kit are part of it) and the helpers' packages, adds shadcn/ui's neutral theme variables, and adds `utils`, `icon` and `icons`.

## Installing an item

Point the CLI at any item's JSON URL:

::Command{args="shadcn@latest add https://shadcn-effect.com/r/button.json"}

The CLI installs the npm packages the item needs, then the items it depends on, such as `utils`, `icons` and `button`, then the item's files, with their imports rewritten to your aliases. You own the code from that point on.

## Namespaced registry

`init` adds the registry to `components.json` under `registries`, so you can install items by name:

```json
{
  "registries": {
    "@shadcn-effect": "https://shadcn-effect.com/r/{name}.json"
  }
}
```

::Command{args="shadcn@latest add @shadcn-effect/select @shadcn-effect/tabs"}

## Registry structure

`/r/registry.json` lists every item, for tools that browse a registry, and `/r/<name>.json` serves one item with its file contents. A component item looks like this:

```json
{
  "name": "dialog",
  "type": "registry:ui",
  "dependencies": ["effect@^4.2.0"],
  "registryDependencies": [
    "https://shadcn-effect.com/r/utils.json",
    "https://shadcn-effect.com/r/icon.json",
    "https://shadcn-effect.com/r/button.json",
    "https://shadcn-effect.com/r/icons.json"
  ],
  "files": [
    {
      "path": "registry/new-york/ui/dialog.ts",
      "type": "registry:ui",
      "content": "…"
    }
  ]
}
```

- `dependencies`: npm packages the CLI installs for you. Every component needs `effect`.
- `registryDependencies`: other items of this registry, installed with it.
- `files`: each component is one `.ts` file with no JSX. The CLI writes it to your `ui` alias.

Each example is an item too, and installs its components with it:

::Command{args="shadcn@latest add @shadcn-effect/dialog-demo"}

## components.json

The CLI reads `components.json` at the root of your project. It is shadcn/ui's file, unchanged; `shadcn init` writes it for you.

| Field | Meaning |
| --- | --- |
| `style` | `new-york`. The components ship in shadcn/ui's Nova look, as plain Tailwind classes. |
| `iconLibrary` | `lucide`. The components import their icons from `lib/icons.ts`; there is no icon package to install. |
| `tailwind.css` | The stylesheet `init` writes the theme's CSS variables into, such as `src/style.css`. |
| `tsx` | Ignored: the components are `.ts` files. |
| `registries` | The `@shadcn-effect` registry, `https://shadcn-effect.com/r/{name}.json`. |

The `aliases` say where each kind of file lands. The components import each other through them, and the CLI rewrites their imports to match yours.

| Alias | Gets | Default |
| --- | --- | --- |
| `ui` | `components/ui/*.ts` | `@/components/ui` |
| `lib` | `lib/icon.ts`, `lib/icons.ts` | `@/lib` |
| `utils` | the `cn` helper | `@/lib/utils` |
| `components` | `components/examples/*.ts`, `components/blocks/*.ts` | `@/components` |

Each alias needs a matching `paths` entry in `tsconfig.json`, and Vite needs `resolve.tsconfigPaths: true` to follow it.

:::Callout
Want to publish your own registry? Follow the official [registry guide](https://ui.shadcn.com/docs/registry/getting-started).
:::
