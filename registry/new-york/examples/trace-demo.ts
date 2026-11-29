import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { FileTextIcon, GlobeIcon, LoaderIcon, TerminalIcon } from "@/registry/new-york/lib/icons"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleChevron,
  TraceCollapsibleContent,
  TraceCollapsibleRoot,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle
} from "@/registry/new-york/ui/trace"

const TraceDemoMessage = UiSchema.TaggedEnum({ ToggledFiles: { open: Schema.Boolean } })

/** An agent's steps: finished, with details, failed and running. */
export const TraceDemo = Html.component({
  name: "TraceDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: TraceDemoMessage
}).make({
  init: () => ({ open: false }),
  update: { ToggledFiles: ($, { open }) => $.evolve({ open }) },
  view: (h, model) =>
    Trace(h, { class: "w-full max-w-md" }).children(
      TraceLine(h).children(TraceIcon(h).children(Icon(h, GlobeIcon)), TraceTitle(h).children("Searched the web"), TraceDescription(h).children("4 results")),
      TraceCollapsible(h, {
        props: { open: model.open },
        onEmit: { Toggled: ({ open }) => TraceDemoMessage.ToggledFiles({ open }), Settled: () => undefined },
        view: (collapsible) =>
          TraceCollapsibleRoot(h, collapsible).children(
            TraceCollapsibleTrigger(h, collapsible).children(
              TraceLine(h).children(TraceIcon(h).children(Icon(h, FileTextIcon)), TraceTitle(h).children("Read 3 files")),
              TraceCollapsibleChevron(h)
            ),
            TraceCollapsibleContent(h, collapsible, { class: "ps-6 text-sm" })?.children(
              h.ul.children(["src/main.ts", "src/App.ts", "package.json"].map((file) => h.li.key(file).children(file)))
            )
          )
      }),
      TraceLine(h, { status: "error" }).children(TraceIcon(h).children(Icon(h, TerminalIcon)), TraceTitle(h).children("pnpm test failed")),
      TraceLine(h, { status: "running" }).children(TraceIcon(h).children(Icon(h, LoaderIcon, { class: "animate-spin" })), TraceTitle(h).children("Fixing the test"))
    )
})
