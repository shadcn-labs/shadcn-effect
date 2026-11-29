import type { Html } from "@effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/** Bubbles stacked together, such as one sender's run of messages. */
export const BubbleGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-bubble-group flex min-w-0 flex-col", options.class)).attr("data-slot", "bubble-group")

export const bubbleVariants = cva("cn-bubble group/bubble relative flex w-fit min-w-0 flex-col", {
  variants: {
    variant: {
      default: "cn-bubble-variant-default",
      secondary: "cn-bubble-variant-secondary",
      muted: "cn-bubble-variant-muted",
      tinted: "cn-bubble-variant-tinted",
      outline: "cn-bubble-variant-outline",
      ghost: "cn-bubble-variant-ghost",
      destructive: "cn-bubble-variant-destructive"
    }
  },
  defaultVariants: { variant: "default" }
})

export type BubbleVariants = VariantProps<typeof bubbleVariants>

/**
 * A chat bubble. `align: "end"` puts it on the right, for your own messages:
 * `Bubble(h, { align: "end" }).children(BubbleContent(h).children("Hi!"))`.
 */
export const Bubble = <Msg>(h: Html.H<Msg>, options: ClassOption & BubbleVariants & { readonly align?: "start" | "end" | undefined } = {}) =>
  h.div
    .class(cn(bubbleVariants({ variant: options.variant }), options.class))
    .attrs({ "data-slot": "bubble", "data-variant": options.variant ?? "default", "data-align": options.align ?? "start" })

/** The bubble's body. Pass `element` to make it a link or a button. */
export const BubbleContent = <Msg, E extends Html.Element<Msg, never, any, any, any> = Html.Element<Msg, never, any, HTMLDivElement, "div">>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly element?: E | undefined } = {}
) =>
  ((options.element ?? h.div) as E)
    .class(
      cn(
        "cn-bubble-content w-fit max-w-full min-w-0 overflow-hidden wrap-break-word [button]:text-left [button,a]:transition-colors",
        options.class
      )
    )
    .attr("data-slot", "bubble-content") as E

export const bubbleReactionsVariants = cva("cn-bubble-reactions absolute z-10 flex w-fit items-center justify-center", {
  variants: {
    side: { top: "cn-bubble-reactions-side-top", bottom: "cn-bubble-reactions-side-bottom" },
    align: { start: "cn-bubble-reactions-align-start", end: "cn-bubble-reactions-align-end" }
  },
  defaultVariants: { side: "bottom", align: "end" }
})

/** Emoji reactions pinned to a corner of the bubble. */
export const BubbleReactions = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly side?: "top" | "bottom" | undefined; readonly align?: "start" | "end" | undefined } = {}
) =>
  h.div
    .class(cn(bubbleReactionsVariants({ side: options.side, align: options.align }), options.class))
    .attrs({ "data-slot": "bubble-reactions", "data-side": options.side ?? "bottom", "data-align": options.align ?? "end" })
