import { Schema } from "effect"

/**
 * The components the docs' Markdown can place, with `::Name{attr="value"}`.
 * The Vite config checks every `.md` file against them, and the pages decode
 * their attributes with them.
 */
export const DocIslands = {
  /** A live example with its code: `::ComponentPreview{name="button-demo"}`. */
  ComponentPreview: Schema.Struct({ name: Schema.String }),
  /** A registry file, highlighted: `::ComponentSource{name="button"}`. */
  ComponentSource: Schema.Struct({ name: Schema.String }),
  /** An item's install steps: the `shadcn add` command, or its packages and files by hand. */
  Installation: Schema.Struct({ name: Schema.String }),
  /** The `shadcn add` command for an item, per package manager. */
  InstallCommand: Schema.Struct({ name: Schema.String }),
  /** A command per package manager: `::Command{args="shadcn@latest add @shadcn-effect/button"}` runs `pnpm dlx …`, `npx …`. */
  Command: Schema.Struct({ args: Schema.String }),
  /** An install per package manager: `::Install{packages="effect@^4.2.0"}` runs `pnpm add …`, `npm install …`. */
  Install: Schema.Struct({ packages: Schema.String }),
  /** A callout box around Markdown. */
  Callout: Schema.Struct({ title: Schema.optionalKey(Schema.String) })
}

export const DocFrontmatter = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  /** The `effect/ui/kit` primitive a component builds on. */
  kit: Schema.optionalKey(Schema.String)
})
