import { Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { cn } from "@/registry/new-york/lib/utils"
import { CommandLine, InstallCommand } from "#site/components/InstallCommand"
import { SourceCode } from "#site/components/SourceCode"
import { ItemPackages } from "#site/queries/HighlightCode"
import { itemByName } from "#site/registry"

const InstallationTab = Schema.Literals(["cli", "manual"])
type InstallationTab = typeof InstallationTab.Type

const tabs: ReadonlyArray<{ readonly value: InstallationTab; readonly label: string }> = [
  { value: "cli", label: "Command" },
  { value: "manual", label: "Manual" }
]

/** Where the CLI puts a registry file, with the default aliases. */
const targetOf = (file: string) =>
  file.startsWith("ui/") || file.startsWith("blocks/") || file.startsWith("examples/") ? `components/${file}` : file

/** A numbered step, its number in a circle on the steps' rule from `md` up. */
const Step = <Msg>(h: Html.H<Msg>, text: string) =>
  h.h3
    .class(
      "mt-8 scroll-mt-32 text-lg font-medium tracking-tight [counter-increment:step] first:mt-0 before:me-2 before:inline-flex before:size-6 before:items-center before:justify-center before:rounded-full before:border-background before:bg-muted before:text-center before:-indent-px before:font-mono before:text-sm before:font-medium before:content-[counter(step)] md:before:absolute md:before:-mt-1 md:before:-ms-[50px] md:before:size-9 md:before:border-4"
    )
    .children(text)

const InstallationMessage = UiSchema.TaggedEnum({ SelectedTab: { tab: InstallationTab } })

/**
 * An item's install steps, as on every Shadcn Labs site: the `shadcn add`
 * command, or by hand, its packages and its files in the reader's style.
 * `::Installation{name="button"}` in a docs page.
 */
export const Installation = Html.component({
  name: "Installation",
  props: Schema.Struct({ name: Schema.String }),
  model: Schema.Struct({ tab: InstallationTab }),
  message: InstallationMessage,
  queries: {
    packages: {
      query: ItemPackages,
      args: ({ props }) => ({ files: itemByName.get(props.name)?.files ?? [] })
    }
  }
}).make({
  init: () => ({ tab: "cli" as const }),
  update: { SelectedTab: ($, { tab }) => $.evolve({ tab }) },
  view: (h, model) => {
    const item = itemByName.get(h.props.name)
    const packages = AsyncResult.isSuccess(h.queries.packages) ? h.queries.packages.value : ["effect@^4.2.0"]
    return h.div.class("relative mt-6 w-full").attr("data-slot", "installation").children(
      h.div.class("flex justify-start gap-4").attr("role", "tablist").children(
        tabs.map((tab) =>
          h.button
            .key(tab.value)
            .class(
              "text-muted-foreground hover:text-primary aria-selected:border-primary aria-selected:text-foreground border-b-2 border-transparent pb-3 text-base font-medium transition-colors"
            )
            .attrs({ type: "button", role: "tab", "aria-selected": model.tab === tab.value ? "true" : "false" })
            .on("click", InstallationMessage.SelectedTab({ tab: tab.value }))
            .children(tab.label)
        )
      ),
      h.div.class("relative mt-6").attrs({ role: "tabpanel", hidden: model.tab === "cli" ? undefined : "" }).children(
        InstallCommand(h, { key: "add", props: { name: h.props.name } })
      ),
      h.div.class("relative mt-6").attrs({ role: "tabpanel", hidden: model.tab === "manual" ? undefined : "" }).children(
        h.div.class("[counter-reset:step] md:ms-4 md:border-s md:ps-8").attr("data-slot", "steps").children(
          Step(h, "Install the following dependencies:"),
          h.div.class("mt-6").children(CommandLine(h, { key: "packages", props: { args: packages.join(" "), mode: "install" } })),
          Step(h, "Copy and paste the following code into your project."),
          h.div.class(cn("mt-6 flex flex-col gap-4")).children(
            (item?.files ?? []).map((file) =>
              SourceCode(h, { key: file, props: { file, title: targetOf(file), class: "max-h-[600px]" } })
            )
          ),
          Step(h, "Update the import paths to match your project setup.")
        )
      )
    )
  }
}).pipe(Component.provide([ItemPackages.layer]))
