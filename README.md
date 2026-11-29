# shadcn/effect

[shadcn/ui](https://ui.shadcn.com)'s components, ported to [Effect UI](https://ui.effect.website).

Each component is a file of Tailwind CSS classes over a headless component of [`@effect/ui-kit`](https://github.com/Effect-TS/ui/tree/main/packages/ui-kit): the kit owns state, keyboard handling, focus, ARIA and data attributes, and the file owns the look. You copy the files into your project with the shadcn CLI and make them yours.

Everything shadcn/ui configures is here too:

- **8 styles**: Vega, Nova, Maia, Lyra, Mira, Luma, Sera and Rhea. The components carry shadcn/ui's `cn-*` tokens; the registry resolves them per style.
- **5 icon libraries**: Lucide, Tabler, Hugeicons, Phosphor and Remix Icon, drawn into `lib/icons.ts`.
- **Themes**: 7 base colors, accent themes, chart colors, radius, inverted and translucent menus, bold menu accents, 26 fonts with a heading font, and right-to-left.
- **Pages**: Create (pick everything, get an init command), Themes, Colors, Blocks (login, signup, sidebar and dashboard layouts) and Charts.

```sh
pnpm dlx shadcn@latest init https://shadcn-effect.dev/r/init/nova.json
pnpm dlx shadcn@latest add @shadcn-effect/dialog
```

The website is an Effect UI app too: every page is server-rendered and prerendered to static HTML, then hydrated.

## Development

```sh
pnpm install
pnpm dev             # the site, server-rendered, at http://localhost:5173
pnpm check           # type-check
pnpm icons           # regenerate registry/new-york/lib/icons.ts after using a new icon
pnpm registry:build  # public/r: 40 trees (style × icon library), fonts and init presets
pnpm build           # the registry, then every page to dist/
```

`SITE_URL=http://localhost:4000 pnpm registry:build` builds a registry whose items point at a local server, to try `shadcn init` and `shadcn add` before deploying.

See [AGENTS.md](AGENTS.md) for the layout and the conventions for writing components.

Effect UI is in public preview and not on npm yet: the components are written against the snapshot in `registry/meta.ts`.

The style sheets in `registry/styles` and the theme and font data in `registry/design` come from shadcn/ui, under its MIT license.
