import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import { ChevronsUpDownIcon } from "@/registry/new-york/lib/icons"

const CollapsibleDemoMessage = UiSchema.TaggedEnum({
  ToggledRepositories: { open: Schema.Boolean }
})

const repository = <Msg>(h: Html.H<Msg>, name: string) =>
  h.div.key(name).class("rounded-md border px-4 py-2 font-mono text-sm").children(name)

export const CollapsibleDemo = Html.component({
  name: "CollapsibleDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: CollapsibleDemoMessage
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledRepositories: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Collapsible(h, {
      props: { open: model.open },
      onEmit: {
        Toggled: ({ open }) => CollapsibleDemoMessage.ToggledRepositories({ open }),
        Settled: () => undefined
      },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible, { class: "flex w-[350px] flex-col gap-2" }).children(
          h.div.class("flex items-center justify-between gap-4 px-4").children(
            h.h4.class("text-sm font-semibold").children("@peduarte starred 3 repositories"),
            Button(h, { variant: "ghost", size: "icon", class: "size-8", element: CollapsibleTrigger(h, collapsible) })
              .children(Icon(h, ChevronsUpDownIcon), h.span.class("sr-only").children("Toggle"))
          ),
          repository(h, "@radix-ui/primitives"),
          CollapsibleContent(h, collapsible, { class: "flex flex-col gap-2" })?.children(
            repository(h, "@radix-ui/colors"),
            repository(h, "@stitches/react")
          )
        )
    })
})
