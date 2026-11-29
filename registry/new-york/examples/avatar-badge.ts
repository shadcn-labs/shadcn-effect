import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  AvatarBadge as AvatarStatus,
  AvatarFallback,
  AvatarImage,
  AvatarPrimitive,
  AvatarRoot,
  type AvatarSize
} from "@/registry/new-york/ui/avatar"

// A custom layout: the kit's `Avatar` with the styled parts, and a status dot.
const online = <Msg>(h: Html.H<Msg>, size: AvatarSize) =>
  AvatarPrimitive(h, {
    key: size,
    props: { src: "https://github.com/shadcn.png" },
    view: (avatar) =>
      AvatarRoot(h, avatar, { size, class: "overflow-visible" }).children(
        AvatarImage(h, avatar, { class: "rounded-full" })?.attr("alt", "@shadcn"),
        AvatarFallback(h, avatar)?.children("CN"),
        AvatarStatus(h, { class: "bg-green-600 dark:bg-green-800" })
      )
  })

export const AvatarBadge = Html.component({
  name: "AvatarBadge",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex items-center gap-8").children(online(h, "sm"), online(h, "default"), online(h, "lg"))
})
