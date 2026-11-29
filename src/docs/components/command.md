---
title: Command
description: Fast, composable command menu with filtering and keyboard navigation.
kit: Autocomplete
---

::ComponentPreview{name="command-demo"}

## Installation

::InstallCommand{name="command"}

Or copy the source into `components/ui/command.ts`:

::ComponentSource{name="command"}

## Usage

shadcn/ui's command menu is built on cmdk. This one is the kit's `Autocomplete`, drawn inline: the query lives in your Model, the list filters as you type, and the arrow keys and Enter pick a command.

```ts
Command(h, {
  props: { open: true, inline: true, value: model.query, items: commands },
  onEmit: {
    Updated: ({ value }) => Message.UpdatedQuery({ value }),
    RequestedOpen: () => undefined,
    RequestedClose: () => undefined,
    Highlighted: () => undefined,
    Settled: () => undefined
  },
  view: (command) =>
    CommandRoot(h, command).children(
      CommandInput(h, command).attr("placeholder", "Type a command or search..."),
      CommandList(h, command).children(
        CommandEmpty(h, command).children(command.listEmpty ? "No results found." : ""),
        command.groups.map((group) =>
          CommandGroup(h, command, { group: group.key ?? "", heading: "Suggestions" }).children(
            group.items.map((item) => CommandItem(h, command, { value: item.value }).children(item.label))
          )
        )
      )
    )
})
```

Draw it in a `Dialog`'s view with `CommandDialog` for a command palette.
