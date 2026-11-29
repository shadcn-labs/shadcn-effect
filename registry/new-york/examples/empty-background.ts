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
import { BellIcon, RefreshCcwIcon } from "@/registry/new-york/lib/icons"

export const EmptyBackground = Html.component({
  name: "EmptyBackground",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Empty(h, { class: "from-muted/50 to-background h-full bg-gradient-to-b from-30%" }).children(
      EmptyHeader(h).children(
        EmptyMedia(h, { variant: "icon" }).children(Icon(h, BellIcon)),
        EmptyTitle(h).children("No Notifications"),
        EmptyDescription(h).children("You're all caught up. New notifications will appear here.")
      ),
      EmptyContent(h).children(
        Button(h, { variant: "outline", size: "sm" }).children(Icon(h, RefreshCcwIcon), "Refresh")
      )
    )
})
