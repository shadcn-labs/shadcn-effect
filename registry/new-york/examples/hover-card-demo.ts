import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Avatar } from "@/registry/new-york/ui/avatar"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/new-york/ui/hover-card"

const HoverCardDemoMessage = UiSchema.TaggedEnum({ RequestedOpenCard: {}, RequestedCloseCard: {} })

export const HoverCardDemo = Html.component({
  name: "HoverCardDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: HoverCardDemoMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenCard: ($) => $.evolve({ open: true }),
    RequestedCloseCard: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    HoverCard(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => HoverCardDemoMessage.RequestedOpenCard(),
        RequestedClose: () => HoverCardDemoMessage.RequestedCloseCard(),
        Settled: () => undefined
      },
      view: (hoverCard) =>
        h.div(
          HoverCardTrigger(h, hoverCard, { class: buttonVariants({ variant: "link" }) })
            .attr("href", "https://github.com/nextjs")
            .children("@nextjs"),
          HoverCardContent(h, hoverCard, { class: "w-80" })?.children(
            h.div.class("flex justify-between gap-4").children(
              Avatar(h, { props: { src: "https://github.com/vercel.png" }, alt: "Vercel", fallback: "VC" }),
              h.div.class("space-y-1").children(
                h.h4.class("text-sm font-semibold").children("@nextjs"),
                h.p.class("text-sm").children("The React Framework – created and maintained by @vercel."),
                h.div.class("text-muted-foreground text-xs").children("Joined December 2021")
              )
            )
          )
        )
    })
})
