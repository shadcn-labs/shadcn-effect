import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/registry/new-york/ui/empty"
import { CloudIcon } from "@/registry/new-york/lib/icons"

export const EmptyOutline = Html.component({
  name: "EmptyOutline",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Empty(h, { class: "border border-dashed" }).children(
      EmptyHeader(h).children(
        EmptyMedia(h, { variant: "icon" }).children(Icon(h, CloudIcon)),
        EmptyTitle(h).children("Cloud Storage Empty"),
        EmptyDescription(h).children("Upload files to your cloud storage to access them anywhere.")
      ),
      EmptyContent(h).children(Button(h, { variant: "outline", size: "sm" }).children("Upload Files"))
    )
})
