import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  SortableList,
  SortableListContent,
  SortableListHandle,
  SortableListItem,
  SortableListStatus
} from "@/registry/new-york/ui/sortable-list"

const titles: Readonly<Record<string, string>> = {
  design: "Review the design",
  copy: "Write the launch copy",
  qa: "Run QA on staging",
  ship: "Ship it"
}

const SortableListDemoMessage = UiSchema.TaggedEnum({ ReorderedTasks: { from: Schema.Number, to: Schema.Number } })

/** Drag a handle, or focus it and press Space, the arrow keys, then Space again. */
export const SortableListDemo = Html.component({
  name: "SortableListDemo",
  model: Schema.Struct({ order: Schema.Array(Schema.String) }),
  message: SortableListDemoMessage
}).make({
  init: () => ({ order: ["design", "copy", "qa", "ship"] }),
  update: {
    ReorderedTasks: ($, { from, to }) =>
      $.evolve({
        order: (order) => {
          const next = [...order]
          const [moved] = next.splice(from, 1)
          next.splice(to, 0, moved!)
          return next
        }
      })
  },
  view: (h, model) =>
    SortableList(h, {
      props: { items: model.order },
      onEmit: { Reordered: ({ from, to }) => SortableListDemoMessage.ReorderedTasks({ from, to }) },
      view: (sortableList) => {
        const { announcement } = sortableList
        return h.div.class("w-full max-w-sm").children(
          SortableListContent(h, sortableList).attr("aria-label", "Launch tasks").children(
            model.order.map((id, index) =>
              SortableListItem(h, sortableList, { id }).key(id).children(
                SortableListHandle(h, sortableList, { id }).attr("aria-label", `Reorder ${titles[id]}`),
                h.span.class("text-muted-foreground w-4 tabular-nums").children(String(index + 1)),
                h.span.children(titles[id] ?? id)
              )
            )
          ),
          SortableListStatus(h, sortableList).children(
            announcement === undefined
              ? ""
              : `${titles[announcement.id]}, ${announcement._tag === "PickedUp" ? "picked up. Use the arrow keys to move it, Space to drop" : announcement._tag.toLowerCase()}, position ${announcement.position} of ${announcement.count}`
          )
        )
      }
    })
})
