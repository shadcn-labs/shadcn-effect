---
title: Installation
description: Start an Effect UI app with Tailwind CSS, then add components with the shadcn CLI.
---

## Create the app

Effect UI is in public preview and isn't on npm yet: its packages install from snapshot builds. A Vite `vanilla-ts` app is enough.

```bash
pnpm create vite my-app --template vanilla-ts --no-interactive
cd my-app
pnpm add -D tailwindcss @tailwindcss/vite
```

## Turn on the compiler options

Effect UI needs `strict` and `exactOptionalPropertyTypes`. The `@/*` path is where the CLI puts the components. Edit `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "paths": { "@/*": ["./src/*"] }
  }
}
```

## Configure Vite

`resolve.tsconfigPaths` makes Vite read the `@/*` path from `tsconfig.json`.

```ts
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss()]
})
```

Replace `src/style.css` with Tailwind:

```css
@import "tailwindcss";
```

## Initialize

Pick a style, an icon library, a theme and a font on the [Create](/create) page, or start from a preset. `shadcn init` with the item it gives you writes `components.json`, installs Effect UI and the kit from the snapshot, adds the theme's CSS variables, the font and the style's menu CSS to `src/style.css`, and adds the `cn` helper:

```bash
pnpm dlx shadcn@latest init https://shadcn-effect.dev/r/init/nova.json
```

There is a preset for each style: `vega`, `nova`, `maia`, `lyra`, `mira`, `luma`, `sera` and `rhea`. Any other mix is a URL with its options as parameters, which the Create page builds for you:

```bash
pnpm dlx shadcn@latest init "https://shadcn-effect.dev/init?style=maia&iconLibrary=hugeicons&baseColor=stone&theme=blue&font=figtree"
```

The `components.json` it writes names the `@shadcn-effect` registry for your style and icon library, so components come in matching both.

## Add components

```bash
pnpm dlx shadcn@latest add @shadcn-effect/button @shadcn-effect/dialog
```

Each example and block is an item too, and installs its components with it:

```bash
pnpm dlx shadcn@latest add @shadcn-effect/dialog-demo @shadcn-effect/sidebar-07
```

## Mount it

Overwrite `src/main.ts`:

```ts
import "./style.css"
import { BrowserHost } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { DialogDemo } from "@/components/examples/dialog-demo"

const Main = BrowserHost.mount(DialogDemo, {}, document.getElementById("app")!)

Layer.launch(Main).pipe(Effect.runFork)
```

Run `pnpm dev`, and see [Effect UI for shadcn/ui users](/docs/effect-ui) to write your own components.
