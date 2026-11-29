import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/new-york/ui/resizable"

const Sizes = Schema.Array(Schema.Number)

const ResizableDemoMessage = UiSchema.TaggedEnum({
  ResizedOuter: { sizes: Sizes },
  ResizedInner: { sizes: Sizes }
})

/** A horizontal group whose second panel holds a vertical group. */
export const ResizableDemo = Html.component({
  name: "ResizableDemo",
  model: Schema.Struct({ outer: Sizes, inner: Sizes }),
  message: ResizableDemoMessage
}).make({
  init: () => ({ outer: [50, 50], inner: [25, 75] }),
  update: {
    ResizedOuter: ($, { sizes }) => $.evolve({ outer: sizes }),
    ResizedInner: ($, { sizes }) => $.evolve({ inner: sizes })
  },
  view: (h, model) =>
    ResizablePanelGroup(h, {
      orientation: "horizontal",
      class: "max-w-sm rounded-lg border",
      onResize: (sizes) => ResizableDemoMessage.ResizedOuter({ sizes })
    }).children(
      ResizablePanel(h, { size: model.outer[0] ?? 50, minSize: 15 }).children(
        h.div.class("flex h-[200px] items-center justify-center p-6").children(h.span.class("font-semibold").children("One"))
      ),
      ResizableHandle(h, { index: 0, size: model.outer[0] }),
      ResizablePanel(h, { size: model.outer[1] ?? 50, minSize: 15 }).children(
        ResizablePanelGroup(h, {
          orientation: "vertical",
          onResize: (sizes) => ResizableDemoMessage.ResizedInner({ sizes })
        }).children(
          ResizablePanel(h, { size: model.inner[0] ?? 25, minSize: 10 }).children(
            h.div.class("flex h-full items-center justify-center p-6").children(h.span.class("font-semibold").children("Two"))
          ),
          ResizableHandle(h, { index: 0, orientation: "vertical", withHandle: true, size: model.inner[0] }),
          ResizablePanel(h, { size: model.inner[1] ?? 75, minSize: 10 }).children(
            h.div.class("flex h-full items-center justify-center p-6").children(h.span.class("font-semibold").children("Three"))
          )
        )
      )
    )
})
