# Development

## Requirements

- Node.js 24
- pnpm 10

## Setup

```sh
pnpm install
pnpm dev
```

The site runs server-rendered at http://localhost:5173.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | The site with server rendering and hot reload. |
| `pnpm check` | Type-checks the components, every example (mounted in `.check/examples.ts`) and the site. |
| `pnpm icons` | Regenerates `registry/new-york/lib/icons.ts` from every `@/registry/new-york/lib/icons` import, drawn from Lucide. |
| `pnpm registry:build` | Writes `public/r`: `<name>.json` for every item, `init.json` and `registry.json`. |
| `pnpm llms:build` | Writes `public/llms.txt`, `public/llms-full.txt` and a `.md` of every docs page, from `src/docs` and the registry. |
| `pnpm seo:build` | Writes an Open Graph image per page (`public/og`), the favicons, `robots.txt`, `sitemap.xml` and `manifest.webmanifest`. |
| `pnpm build` | The registry, the docs for LLMs, the SEO files, then the site, prerendered to `dist/`. |
| `pnpm preview` | Serves the build. |

The site's base URL (`getBaseUrl` in `registry/meta.ts`, as on shadcn-cssinjs) is `http://localhost:5173` in development. In a production build it is Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, else `SITE_URL`, else `https://shadcn-effect.com`. The registry, the docs for LLMs, the meta tags, the sitemap and the install commands all use it.

`SITE_URL=http://localhost:4000 pnpm registry:build` builds a registry whose items point at a local server, to try `shadcn init` and `shadcn add` before deploying.

## Project structure

| Path | What |
| --- | --- |
| `registry/new-york/ui` | The components users copy. |
| `registry/new-york/examples` | One example per file, shown on the docs pages. |
| `registry/new-york/blocks` | Login, signup, sidebar and dashboard blocks. |
| `registry/new-york/lib` | `cn`, the `Icon` helper and the generated icons. |
| `registry/items` | Each item's registry entry. |
| `registry/init.ts` | The `shadcn init` item. |
| `scripts` | The registry and icon builds, and the example check. |
| `src` | The site: an Effect UI app. |

See [AGENTS.md](./AGENTS.md) for the conventions for writing components and examples.

The components' classes and the theme come from shadcn/ui (Nova, neutral), under its MIT license.

## Effect UI

Effect UI ships in `effect` from 4.2: `effect/ui` (components, commands, queries, routing), `effect/ui/html` (the HTML host, server rendering and hydration) and `effect/ui/kit` (the headless components). The [overview](https://ui.effect.website) and the [announcement](https://effect.website/blog/effect-ui) are the best introductions. Click the Effect UI button in the corner of the dev site to see every Message and Command.
