import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { cn } from "@/registry/new-york/lib/utils"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button, buttonVariants } from "@/registry/new-york/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/registry/new-york/ui/empty"
import { ArrowUpRightIcon, FolderCodeIcon } from "@/registry/new-york/lib/icons"

export const EmptyDemo = Html.component({
  name: "EmptyDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Empty(h).children(
      EmptyHeader(h).children(
        EmptyMedia(h, { variant: "icon" }).children(Icon(h, FolderCodeIcon)),
        EmptyTitle(h).children("No Projects Yet"),
        EmptyDescription(h).children(
          "You haven't created any projects yet. Get started by creating your first project."
        )
      ),
      EmptyContent(h).children(
        h.div.class("flex gap-2").children(
          Button(h).children("Create Project"),
          Button(h, { variant: "outline" }).children("Import Project")
        )
      ),
      h.a
        .class(cn(buttonVariants({ variant: "link", size: "sm" }), "text-muted-foreground"))
        .attr("href", "#")
        .children("Learn More ", Icon(h, ArrowUpRightIcon))
    )
})
