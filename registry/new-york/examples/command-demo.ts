import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CalculatorIcon, CalendarIcon, CreditCardIcon, SettingsIcon, SmileIcon, UserIcon } from "@/registry/new-york/lib/icons"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandRoot,
  CommandSeparator,
  CommandShortcut
} from "@/registry/new-york/ui/command"

const commands = [
  { value: "calendar", label: "Calendar", group: "suggestions", icon: CalendarIcon },
  { value: "emoji", label: "Search Emoji", group: "suggestions", icon: SmileIcon },
  { value: "calculator", label: "Calculator", group: "suggestions", icon: CalculatorIcon, disabled: true },
  { value: "profile", label: "Profile", group: "settings", icon: UserIcon, shortcut: "⌘P" },
  { value: "billing", label: "Billing", group: "settings", icon: CreditCardIcon, shortcut: "⌘B" },
  { value: "settings", label: "Settings", group: "settings", icon: SettingsIcon, shortcut: "⌘S" }
]

const headings: Readonly<Record<string, string>> = { suggestions: "Suggestions", settings: "Settings" }

const CommandDemoMessage = UiSchema.TaggedEnum({ UpdatedQuery: { value: Schema.String } })

export const CommandDemo = Html.component({
  name: "CommandDemo",
  model: Schema.Struct({ query: Schema.String }),
  message: CommandDemoMessage
}).make({
  init: () => ({ query: "" }),
  update: {
    UpdatedQuery: ($, { value }) => $.evolve({ query: value })
  },
  view: (h, model) =>
    Command(h, {
      props: {
        open: true,
        inline: true,
        value: model.query,
        items: commands.map(({ value, label, group, disabled }) => ({ value, label, group, disabled: disabled === true }))
      },
      onEmit: {
        Updated: ({ value }) => CommandDemoMessage.UpdatedQuery({ value }),
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (command) =>
        CommandRoot(h, command, { class: "max-w-[450px] rounded-lg border shadow-md" }).children(
          CommandInput(h, command).attrs({ placeholder: "Type a command or search...", "aria-label": "Command" }),
          CommandList(h, command).children(
            CommandEmpty(h, command).children(command.listEmpty ? "No results found." : ""),
            command.groups.map((group, index) =>
              h.div.key(group.key ?? String(index)).children(
                index > 0 ? CommandSeparator(h, command) : null,
                CommandGroup(h, command, { group: group.key ?? "", heading: headings[group.key ?? ""] }).children(
                  group.items.map((item) => {
                    const entry = commands.find((candidate) => candidate.value === item.value)!
                    return CommandItem(h, command, { value: item.value }).children(
                      Icon(h, entry.icon),
                      h.span(item.label),
                      entry.shortcut !== undefined && CommandShortcut(h).children(entry.shortcut)
                    )
                  })
                )
              )
            )
          )
        )
    })
})
