import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Autocomplete } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, SearchIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { type DialogParts, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/registry/new-york/ui/dialog"

/**
 * A command menu: an input that filters a list of commands as you type, with
 * the arrow keys and Enter to run one. shadcn/ui builds it on cmdk; this one
 * is the kit's `Autocomplete` drawn inline (`inline: true`), which keeps the
 * text in your Model and emits `Updated`. Draw the parts below in its `view`
 * and draw `command.items`, the filtered list.
 *
 * ```ts
 * Command(h, {
 *   props: { open: true, inline: true, value: model.query, items: commands },
 *   onEmit: { Updated: ({ value }) => Message.UpdatedQuery({ value }), ... },
 *   view: (command) =>
 *     CommandRoot(h, command).children(
 *       CommandInput(h, command).attr("placeholder", "Type a command or search..."),
 *       CommandList(h, command).children(...)
 *     )
 * })
 * ```
 */
export { Autocomplete as Command }

export type CommandParts = Component.Headless.Parts<typeof Autocomplete>

interface ClassOption {
  readonly class?: string | undefined
}

/** The box around the input and the list. */
export const CommandRoot = <Msg>(h: Html.H<Msg>, _command: CommandParts, options: ClassOption = {}) =>
  h.div.class(cn("cn-command flex size-full flex-col overflow-hidden", options.class)).attr("data-slot", "command")

/** The search input, with its icon. Name it with `aria-label` or `placeholder`. */
export const CommandInput = <Msg>(h: Html.H<Msg>, command: CommandParts, options: ClassOption = {}) =>
  command
    .input(
      h.input.class(
        cn(
          "cn-command-input cn-input-group-input w-full min-w-0 flex-1 bg-transparent outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
          options.class
        )
      )
    )
    .attr("data-slot", "command-input")
    .forward((input) =>
      h.div.class("cn-command-input-wrapper").attr("data-slot", "command-input-wrapper").children(
        command
          .inputGroup(h.div.class("group/input-group cn-input-group cn-command-input-group relative flex w-full min-w-0 items-center outline-none"))
          .attr("data-slot", "input-group")
          .children(
            input,
            h.div
              .class("cn-input-group-addon cn-input-group-addon-align-inline-start order-first flex cursor-text items-center justify-center select-none")
              .attrs({ "data-slot": "input-group-addon", "data-align": "inline-start" })
              .children(Icon(h, SearchIcon, { class: "cn-command-input-icon" }))
          )
      )
    )

/** The list of commands. Chain the items, groups and a `CommandEmpty` on it. */
export const CommandList = <Msg>(h: Html.H<Msg>, command: CommandParts, options: ClassOption = {}) =>
  command
    .list(h.div.class(cn("cn-command-list overflow-x-hidden overflow-y-auto", options.class)))
    .attr("data-slot", "command-list")

/** What the list shows while nothing matches: `CommandEmpty(h, command).children("No results found.")`. */
export const CommandEmpty = <Msg>(h: Html.H<Msg>, command: CommandParts, options: ClassOption = {}) =>
  command.empty(h.div.class(cn("cn-command-empty empty:hidden", options.class))).attr("data-slot", "command-empty")

/**
 * The items whose `group` is `group`, under a `heading`:
 * `CommandGroup(h, command, { group: "suggestions", heading: "Suggestions" }).children(...)`.
 */
export const CommandGroup = <Msg>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: ClassOption & { readonly group: string; readonly heading?: string | undefined }
) =>
  command
    .group({ element: h.div.class(cn("cn-command-group", options.class)), group: options.group })
    .attr("data-slot", "command-group")
    .forward((group) =>
      options.heading === undefined
        ? group
        : group.children(
          // The style reads cmdk's attribute for the heading.
          command.groupLabel({ element: h.div.attr("cmdk-group-heading", ""), group: options.group }).children(options.heading)
        )
    )

/** A line between groups. */
export const CommandSeparator = <Msg>(h: Html.H<Msg>, command: CommandParts, options: ClassOption = {}) =>
  command.separator(h.div.class(cn("cn-command-separator", options.class))).attr("data-slot", "command-separator")

/**
 * A command. Its value must be in the root's `items`; picking it emits
 * `Updated` with its label. `checked` draws a tick at its end.
 */
export const CommandItem = <Msg>(
  h: Html.H<Msg>,
  command: CommandParts,
  options: ClassOption & { readonly value: string; readonly checked?: boolean | undefined }
) =>
  command
    .item({
      element: h.div.class(
        cn(
          "cn-command-item group/command-item data-highlighted:bg-muted data-highlighted:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          options.class
        )
      ),
      value: options.value
    })
    .attrs({ "data-slot": "command-item", "data-checked": options.checked === true ? "true" : undefined })
    .forward((item) =>
      options.checked === undefined
        ? item
        : item.children(
          Icon(h, CheckIcon, {
            class:
              "cn-command-item-indicator ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100"
          })
        )
    )

/** A keyboard shortcut at the end of an item. Only text: the menu doesn't listen for it. */
export const CommandShortcut = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("cn-command-shortcut", options.class)).attr("data-slot", "command-shortcut")

/**
 * The command menu in a `Dialog`, as shadcn/ui's `CommandDialog`: draw it in
 * a `Dialog`'s `view` and chain a `Command` on it.
 * `CommandDialog(h, dialog).children(Command(h, { ... }))`
 */
export const CommandDialog = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: ClassOption & { readonly title?: string | undefined; readonly description?: string | undefined } = {}
) =>
  DialogContent(h, dialog, {
    class: cn("cn-command-dialog top-1/3 translate-y-0 overflow-hidden p-0", options.class),
    showCloseButton: false
  }).children(
    DialogHeader(h, { class: "sr-only" }).children(
      DialogTitle(h, dialog).children(options.title ?? "Command Palette"),
      DialogDescription(h, dialog).children(options.description ?? "Search for a command to run...")
    )
  )
