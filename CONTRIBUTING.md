# Contributing to shadcn-effect

Thanks for your interest in contributing! For local setup, development commands, and project structure, see [DEVELOPMENT.md](./DEVELOPMENT.md).

## Before opening a pull request

Every pull request must be tied to an issue. Before opening a PR, search the existing issues, discussions, and pull requests so you do not duplicate active work. If there is no existing issue, open one with the relevant template and describe the problem, use case, or bug reproduction.

For non-trivial changes, wait for discussion on the issue before investing in the implementation. The goal is to agree that the problem is real and that the proposed direction fits shadcn-effect before review shifts to code.

To avoid PRs that are unlikely to be reviewed or merged:

- Do not send broad rewrites, style-only churn, or formatting-only changes unless a maintainer asked for them.
- Do not bundle unrelated fixes or refactors into one PR. Split them so each PR has one reviewable purpose.
- Do not change public behavior based only on a hypothetical use case. Include a concrete user story, reproduction, or example that shows the need.
- Do not claim an issue silently. Comment before starting work, and check the thread first in case someone else is already working on it.

## Adding a new component

1. Port shadcn/ui's Base UI source to `registry/new-york/ui/<component-name>.ts`: same exported names, variants and `data-slot` attributes, with every `className` string copied verbatim, `cn-*` style classes included.
2. Build behavior on the headless kit in `effect/ui/kit` where a component exists; otherwise own the state in an `Html.component` (see "Writing a component" in [AGENTS.md](./AGENTS.md)).
3. Import icons from `@/registry/new-york/lib/icons` and run `pnpm icons` after using a new one.
4. Port the shadcn examples to `registry/new-york/examples/<example-name>.ts`, one per file.
5. Register the component in `registry/items/<component-name>.json`, and write its page in `src/docs/components/<component-name>.md` using an existing page as a template.
6. Compare each example on its component's docs page (`/docs/components/<name>`) with shadcn/ui's, in light and dark mode.

## Code style

- Use TypeScript with `strict` and `exactOptionalPropertyTypes`, as Effect UI requires
- Follow the existing patterns in the codebase (see [AGENTS.md](./AGENTS.md))
- Name Messages as past-tense facts (`ClickedSave`, `CompletedFetch`) and list every child event in `onEmit`
- Keep `cn-*` classes in plain string literals so the registry build can resolve them per style
- Reference CSS custom properties (`--background`, `--primary`, etc.) for theming

## Submitting a pull request

1. Fork the repo and create a branch from `main`.
2. Link the issue where the change was discussed and agreed on.
3. Make your change, including examples and docs where relevant.
4. Sign off every commit with `git commit -s`.
5. Make sure `pnpm check` and `pnpm registry:build` pass.
6. Open the PR with a clear description of the problem and solution.

## Developer Certificate of Origin (DCO)

All contributions are made under the [Developer Certificate of Origin](https://developercertificate.org/). Every commit must include a `Signed-off-by` line matching the commit author's name and email:

```text
Signed-off-by: Jane Doe <jane.doe@example.com>
```

Add it automatically with:

```bash
git commit -s -m "your commit message"
```

If you forget, amend the last commit:

```bash
git commit --amend -s --no-edit
```

To sign off a series of commits, rebase with `--signoff`:

```bash
git rebase --signoff main
```

## Reporting bugs and requesting features

Please use the [issue templates](https://github.com/shadcn-labs/shadcn-effect/issues/new/choose).

## Code of conduct

This project follows the [Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## Questions?

Join the [Discord](https://discord.com/invite/N6G36KhYK4) or open an [issue](https://github.com/shadcn-labs/shadcn-effect/issues).
