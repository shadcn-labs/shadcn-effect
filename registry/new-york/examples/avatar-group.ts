import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Avatar,
  AvatarGroup as AvatarStack,
  AvatarGroupCount,
  type AvatarSize
} from "@/registry/new-york/ui/avatar"

const people = [
  { username: "shadcn", initials: "CN" },
  { username: "maxleiter", initials: "LR" },
  { username: "evilrabbit", initials: "ER" }
]

const group = <Msg>(h: Html.H<Msg>, size: AvatarSize) =>
  AvatarStack(h).children(
    ...people.map((person) =>
      Avatar(h, {
        key: `${size}-${person.username}`,
        props: { src: `https://github.com/${person.username}.png` },
        alt: `@${person.username}`,
        fallback: person.initials,
        size,
        imageClass: "grayscale"
      })
    ),
    AvatarGroupCount(h).children("+3")
  )

export const AvatarGroup = Html.component({
  name: "AvatarGroup",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-center gap-8").children(group(h, "sm"), group(h, "default"), group(h, "lg"))
})
