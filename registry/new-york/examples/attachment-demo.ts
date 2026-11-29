import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { FileTextIcon, RotateCcwIcon, XIcon } from "@/registry/new-york/lib/icons"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle
} from "@/registry/new-york/ui/attachment"

const files = [
  { name: "report-q3.pdf", detail: "2.4 MB", state: "done" as const },
  { name: "screenshot.png", detail: "Uploading… 64%", state: "uploading" as const },
  { name: "data.csv", detail: "Upload failed", state: "error" as const }
]

/** Files in each state, in a row that scrolls sideways. */
export const AttachmentDemo = Html.component({
  name: "AttachmentDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    AttachmentGroup(h, { class: "w-full max-w-lg gap-2" }).children(
      files.map((file) =>
        Attachment(h, { state: file.state }).key(file.name).children(
          AttachmentMedia(h).children(Icon(h, FileTextIcon)),
          AttachmentContent(h).children(AttachmentTitle(h).children(file.name), AttachmentDescription(h).children(file.detail)),
          AttachmentActions(h).children(
            file.state === "error"
              ? AttachmentAction(h).attr("aria-label", "Retry").children(Icon(h, RotateCcwIcon))
              : AttachmentAction(h).attr("aria-label", "Remove").children(Icon(h, XIcon))
          )
        )
      )
    )
})
