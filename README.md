# shadcn-effect

[shadcn/ui](https://ui.shadcn.com)'s components, ported to [Effect UI](https://ui.effect.website).

Each component is a file of Tailwind CSS classes over a headless component of [`effect/ui/kit`](https://github.com/Effect-TS/effect/tree/main/packages/effect/src/ui/kit): the kit owns state, keyboard handling, focus, ARIA and data attributes, and the file owns the look. You copy the files into your project with the shadcn CLI and make them yours.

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
pnpm llms:build      # public/llms.txt, llms-full.txt and a .md of every docs page
pnpm build           # the registry, the docs for LLMs, then every page to dist/
```

`SITE_URL=http://localhost:4000 pnpm registry:build` builds a registry whose items point at a local server, to try `shadcn init` and `shadcn add` before deploying.

See [AGENTS.md](AGENTS.md) for the layout and the conventions for writing components.

Effect UI ships in [`effect`](https://effect.website/blog/effect-ui) from 4.2 (`effect/ui`, `effect/ui/html`, `effect/ui/kit`); the components need `effect@^4.2.0`.

The style sheets in `registry/styles` and the theme and font data in `registry/design` come from shadcn/ui, under its MIT license.

## Contributing

Please read the [contributing guide](./CONTRIBUTING.md) and [DEVELOPMENT.md](./DEVELOPMENT.md). Questions and ideas are welcome in [Discussions](https://github.com/shadcn-labs/shadcn-effect/discussions) and on [Discord](https://discord.gg/N6G36KhYK4).

## License

[MIT](./LICENSE) © [Shadcn Labs](https://shadcn-labs.com). Built by [Aniket Pawar](https://aniketpawar.com).
