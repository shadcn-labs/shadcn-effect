---
title: Registry
description: How the shadcn-effect registry is structured and how to use it with the shadcn CLI.
---

shadcn-effect is a [shadcn registry](https://ui.shadcn.com/docs/registry): components distributed as source code over HTTP. The shadcn CLI reads a JSON descriptor for each item and copies its files into your project. It works with the CLI as it is.

## Initializing a project

::Command{args="shadcn@latest init https://shadcn-effect.dev/r/init/nova.json"}

The init item is a `registry:base`. It writes `components.json` with your style, icon library and base color, installs `effect@^4.2.0` (Effect UI and its kit are part of it), adds the theme's CSS variables, the font and the style's menu CSS, and adds `utils`.

There is a preset for each style at `/r/init/<style>.json`. Any other mix is `/init?…`, with these options as parameters:

| Parameter | Values |
| --- | --- |
| `style` | `vega`, `nova`, `maia`, `lyra`, `mira`, `luma`, `sera`, `rhea` |
| `iconLibrary` | `lucide`, `tabler`, `hugeicons`, `phosphor`, `remixicon` |
| `baseColor` | `neutral`, `stone`, `zinc`, `mauve`, `olive`, `mist`, `taupe` |
| `theme`, `chartColor` | a base color, or an accent such as `blue`, `rose`, `emerald` |
| `font`, `fontHeading` | a font such as `inter`, `geist`, `figtree`; `fontHeading` also takes `inherit` |
| `radius` | `default`, `none`, `small`, `medium`, `large` |
| `menuColor` | `default`, `inverted`, `default-translucent`, `inverted-translucent` |
| `menuAccent` | `subtle`, `bold` |
| `rtl` | `true` for right-to-left |

::Command{args='shadcn@latest init "https://shadcn-effect.dev/init?style=maia&iconLibrary=hugeicons&baseColor=stone&theme=blue&font=figtree"'}

## Installing an item

Point the CLI at any item's JSON URL:

::Command{args="shadcn@latest add https://shadcn-effect.dev/r/button.json"}

The CLI installs the npm packages the item needs, then the items it depends on, such as `utils`, `icons` and `button`, then the item's files, with their imports rewritten to your aliases. You own the code from that point on.

## Namespaced registry

`init` adds the registry to `components.json` under `registries`, so you can install items by name:

```json
{
  "registries": {
    "@shadcn-effect": "https://shadcn-effect.dev/r/nova/lucide/{name}.json"
  }
}
```

::Command{args="shadcn@latest add @shadcn-effect/select @shadcn-effect/tabs"}

## One tree per style and icon library

The components carry shadcn/ui's `cn-*` style tokens. The registry resolves them into Tailwind classes for each style, and draws `lib/icons.ts` from each icon library, so there are 40 trees:

```
https://shadcn-effect.dev/r/<style>/<iconLibrary>/<name>.json
```

To switch later, change the URL in `components.json` and add the components again. `https://shadcn-effect.dev/r/<name>.json` is the default tree, Nova with Lucide.

## Registry structure

Each tree's `registry.json` lists every item, for tools that browse a registry, and `<name>.json` serves one item with its file contents. A component item looks like this:

```json
{
  "name": "dialog",
  "type": "registry:ui",
  "dependencies": ["effect@^4.2.0"],
  "registryDependencies": [
    "https://shadcn-effect.dev/r/nova/lucide/utils.json",
    "https://shadcn-effect.dev/r/nova/lucide/icon.json",
    "https://shadcn-effect.dev/r/nova/lucide/button.json",
    "https://shadcn-effect.dev/r/nova/lucide/icons.json"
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
- `registryDependencies`: other items of the same tree, installed with it.
- `files`: each component is one `.ts` file with no JSX. The CLI writes it to your `ui` alias.

Each example is an item too, and installs its components with it:

::Command{args="shadcn@latest add @shadcn-effect/dialog-demo"}

## components.json

The CLI reads `components.json` at the root of your project. It is shadcn/ui's file, unchanged; `shadcn init` writes it for you.

| Field | Meaning |
| --- | --- |
| `style` | One of the eight styles. Keep it in step with the tree `registries` names. |
| `iconLibrary` | `lucide`, `tabler`, `hugeicons`, `phosphor` or `remixicon`. The components import their icons from `lib/icons.ts`; there is no icon package to install. |
| `tailwind.css` | The stylesheet `init` writes the theme's CSS variables, the font and the menu CSS into, such as `src/style.css`. |
| `tsx` | Ignored: the components are `.ts` files. |
| `registries` | The `@shadcn-effect` tree for your style and icon library. |

The `aliases` say where each kind of file lands. The components import each other through them, and the CLI rewrites their imports to match yours.

| Alias | Gets | Default |
| --- | --- | --- |
| `ui` | `components/ui/*.ts` | `@/components/ui` |
| `lib` | `lib/icon.ts`, `lib/icons.ts` | `@/lib` |
| `utils` | the `cn` helper | `@/lib/utils` |
| `components` | `components/examples/*.ts` | `@/components` |

Each alias needs a matching `paths` entry in `tsconfig.json`, and Vite needs `resolve.tsconfigPaths: true` to follow it.

:::Callout
Want to publish your own registry? Follow the official [registry guide](https://ui.shadcn.com/docs/registry/getting-started).
:::
