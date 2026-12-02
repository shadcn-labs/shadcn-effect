---
title: Installation
description: Start an Effect UI app with Tailwind CSS, then add components with the shadcn CLI.
---

## Create the app

Effect UI is part of `effect` from 4.2: its core, its HTML renderer and its headless kit all come with the one package. A Vite `vanilla-ts` app is enough.

```bash
pnpm create vite my-app --template vanilla-ts --no-interactive
cd my-app
```

Install Effect, which includes Effect UI, its HTML renderer and its headless kit:

::Install{packages="effect@^4.2.0"}

And Tailwind CSS:

::Install{packages="-D tailwindcss @tailwindcss/vite"}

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

Start from a preset, or pick a style, an icon library, a theme and a font as URL parameters ([Registry](/docs/registry#initializing-a-project)). `shadcn init` with the item it gives you writes `components.json`, installs `effect@^4.2.0`, adds the theme's CSS variables, the font and the style's menu CSS to `src/style.css`, and adds the `cn` helper:

::Command{args="shadcn@latest init https://shadcn-effect.com/r/init/nova.json"}

There is a preset for each style: `vega`, `nova`, `maia`, `lyra`, `mira`, `luma`, `sera` and `rhea`. Any other mix is a URL with its options as parameters:

::Command{args='shadcn@latest init "https://shadcn-effect.com/init?style=maia&iconLibrary=hugeicons&baseColor=stone&theme=blue&font=figtree"'}

The `components.json` it writes names the `@shadcn-effect` registry for your style and icon library, so components come in matching both.

## Add components

::Command{args="shadcn@latest add @shadcn-effect/button @shadcn-effect/dialog"}

Each example and block is an item too, and installs its components with it:

::Command{args="shadcn@latest add @shadcn-effect/dialog-demo"}

## Mount it

Overwrite `src/main.ts`:

```ts
import "./style.css"
import { BrowserHost } from "effect/ui/html"
import { Effect, Layer } from "effect"
import { DialogDemo } from "@/components/examples/dialog-demo"

const Main = BrowserHost.mount(DialogDemo, {}, document.getElementById("app")!)

Layer.launch(Main).pipe(Effect.runFork)
```

Run `pnpm dev`, and see the [Introduction](/docs/introduction#a-component) to write your own components.
