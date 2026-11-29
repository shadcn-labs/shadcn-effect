import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import { FileDrop, FileDropTrigger, FileDropZone } from "@/registry/new-york/ui/file-drop"
import { UploadIcon } from "@/registry/new-york/lib/icons"

const PickedFile = Schema.Struct({ name: Schema.String, size: Schema.Number })

const FileDropDemoMessage = UiSchema.TaggedEnum({
  PickedFiles: { files: Schema.Array(PickedFile) },
  RejectedFiles: { count: Schema.Number }
})

const formatSize = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`

/** Images only, several at once. The Model keeps names and sizes: a `File` can't be encoded. */
export const FileDropDemo = Html.component({
  name: "FileDropDemo",
  model: Schema.Struct({ files: Schema.Array(PickedFile), rejected: Schema.Number }),
  message: FileDropDemoMessage
}).make({
  init: () => ({ files: [], rejected: 0 }),
  update: {
    PickedFiles: ($, { files }) => $.evolve({ files: (current) => [...current, ...files], rejected: 0 }),
    RejectedFiles: ($, { count }) => $.evolve({ rejected: count })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-3").children(
      FileDrop(h, {
        props: { accept: ["image/*"], multiple: true },
        onEmit: {
          Picked: ({ files }) =>
            FileDropDemoMessage.PickedFiles({ files: files.map((file) => ({ name: file.name, size: file.size })) }),
          Rejected: ({ files }) => FileDropDemoMessage.RejectedFiles({ count: files.length })
        },
        view: (fileDrop) =>
          FileDropZone(h, fileDrop).children(
            h.div.class("bg-muted flex size-10 items-center justify-center rounded-full").children(Icon(h, UploadIcon)),
            h.p.class("text-foreground font-medium").children("Drag images here"),
            h.p.class("text-xs").children("PNG, JPG or GIF, as many as you like"),
            Button(h, { variant: "outline", size: "sm", element: FileDropTrigger(h, fileDrop), class: "mt-2" }).children(
              "Browse files"
            )
          )
      }),
      model.rejected > 0 &&
        h.p.class("text-destructive text-sm").attr("role", "alert").children(
          `${model.rejected} file${model.rejected === 1 ? " isn't an image" : "s aren't images"}.`
        ),
      model.files.length > 0 &&
        h.ul.class("divide-y rounded-md border text-sm").children(
          model.files.map((file, index) =>
            h.li.key(`${index}-${file.name}`).class("flex items-center justify-between px-3 py-2").children(
              h.span.class("truncate").children(file.name),
              h.span.class("text-muted-foreground tabular-nums").children(formatSize(file.size))
            )
          )
        )
    )
})
