import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarRoot, ToolbarSeparator, ToolbarToggle } from "@/registry/new-york/ui/toolbar"
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ItalicIcon, UnderlineIcon } from "@/registry/new-york/lib/icons"

const marks = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon }
] as const

const alignments = [
  { value: "left", label: "Align left", icon: AlignLeftIcon },
  { value: "center", label: "Align center", icon: AlignCenterIcon },
  { value: "right", label: "Align right", icon: AlignRightIcon }
] as const

const ToolbarDemoMessage = UiSchema.TaggedEnum({
  ToggledMark: { mark: Schema.String, pressed: Schema.Boolean },
  PickedAlignment: { alignment: Schema.String },
  ClickedShare: {}
})

/** One Tab stop for the whole row; the arrow keys move between its controls. */
export const ToolbarDemo = Html.component({
  name: "ToolbarDemo",
  model: Schema.Struct({ marks: Schema.Array(Schema.String), alignment: Schema.String, shared: Schema.Boolean }),
  message: ToolbarDemoMessage
}).make({
  init: () => ({ marks: ["bold"], alignment: "left", shared: false }),
  update: {
    ToggledMark: ($, { mark, pressed }) =>
      $.evolve({ marks: (marks) => (pressed ? [...marks, mark] : marks.filter((other) => other !== mark)) }),
    PickedAlignment: ($, { alignment }) => $.evolve({ alignment }),
    ClickedShare: ($) => $.evolve({ shared: true })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-3").children(
      Toolbar(h, {
        props: {
          items: [
            ...marks.map(({ value }) => ({ value, group: "marks" })),
            ...alignments.map(({ value }) => ({ value, group: "alignment" })),
            { value: "share" }
          ],
          groups: [{ value: "marks" }, { value: "alignment" }]
        },
        view: (toolbar) =>
          ToolbarRoot(h, toolbar).attr("aria-label", "Formatting").children(
            ToolbarGroup(h, toolbar, { value: "marks" }).children(
              marks.map((mark) =>
                ToolbarToggle(h, toolbar, {
                  value: mark.value,
                  props: { pressed: model.marks.includes(mark.value) },
                  onToggle: ({ pressed }) => ToolbarDemoMessage.ToggledMark({ mark: mark.value, pressed })
                })
                  .key(mark.value)
                  .attr("aria-label", mark.label)
                  .children(Icon(h, mark.icon))
              )
            ),
            ToolbarSeparator(h, toolbar),
            ToolbarGroup(h, toolbar, { value: "alignment" }).children(
              alignments.map((alignment) =>
                ToolbarToggle(h, toolbar, {
                  value: alignment.value,
                  props: { pressed: model.alignment === alignment.value },
                  onToggle: () => ToolbarDemoMessage.PickedAlignment({ alignment: alignment.value })
                })
                  .key(alignment.value)
                  .attr("aria-label", alignment.label)
                  .children(Icon(h, alignment.icon))
              )
            ),
            ToolbarSeparator(h, toolbar),
            ToolbarButton(h, toolbar, { value: "share", onPress: ToolbarDemoMessage.ClickedShare() }).children("Share")
          )
      }),
      h.p.class("text-muted-foreground text-sm").children(model.shared ? "Link copied." : `Aligned ${model.alignment}`)
    )
})
