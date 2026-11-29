---
title: CLI
description: Initialize a project and add components with the shadcn CLI.
---

This registry works with the shadcn CLI as it is.

## init

```bash
pnpm dlx shadcn@latest init https://shadcn-effect.dev/r/init/nova.json
```

The init item is a `registry:base`: it writes `components.json` with your style, icon library and base color, installs `effect`, Effect UI and the kit, adds the theme's CSS variables, the font and the style's menu CSS, and adds `utils`. Presets live at `/r/init/<style>.json`; any other mix at `/init?…`, with the options the [Create](/create) page sets as parameters:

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

## add

```bash
pnpm dlx shadcn@latest add @shadcn-effect/select @shadcn-effect/tabs
```

The CLI installs the npm packages the item needs, then the items it depends on, such as `utils`, `icons` and `button`, then the item's files, with their imports rewritten to your aliases.

## One tree per style and icon library

The components carry shadcn/ui's `cn-*` style tokens. The registry resolves them into Tailwind classes for each style, and draws `lib/icons.ts` from each icon library, so there are 40 trees:

```
https://shadcn-effect.dev/r/<style>/<iconLibrary>/<name>.json
```

`init` points `@shadcn-effect` at yours. To switch later, change the URL in `components.json` and add the components again:

```json
{
  "registries": {
    "@shadcn-effect": "https://shadcn-effect.dev/r/maia/hugeicons/{name}.json"
  }
}
```

`https://shadcn-effect.dev/r/<name>.json` is the default tree, Nova with Lucide.

## The index

Each tree has a `registry.json` that lists every item, for tools that browse a registry.
