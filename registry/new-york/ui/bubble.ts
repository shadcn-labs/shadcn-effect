import type { Html } from "effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/** Bubbles stacked together, such as one sender's run of messages. */
export const BubbleGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("gap-2 flex min-w-0 flex-col", options.class)).attr("data-slot", "bubble-group")

export const bubbleVariants = cva("gap-1 data-[align=end]:self-end max-w-[80%] data-[variant=ghost]:max-w-full group-data-[align=end]/message:self-end group/bubble relative flex w-fit min-w-0 flex-col", {
  variants: {
    variant: {
      default: "*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-primary/80",
      secondary: "*:data-[slot=bubble-content]:bg-secondary *:data-[slot=bubble-content]:text-secondary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
      muted: "*:data-[slot=bubble-content]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_5%)]",
      tinted: "*:data-[slot=bubble-content]:bg-[oklch(from_var(--primary)_0.93_calc(c*0.4)_h)] dark:*:data-[slot=bubble-content]:bg-[oklch(from_var(--primary)_0.3_calc(c*0.4)_h)] *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.88_calc(c*0.5)_h)] dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.35_calc(c*0.5)_h)]",
      outline: "*:data-[slot=bubble-content]:bg-background *:data-[slot=bubble-content]:border-border [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-input/30",
      ghost: "*:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:bg-transparent *:data-[slot=bubble-content]:p-0 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-content]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-muted/50 border-none",
      destructive: "*:data-[slot=bubble-content]:bg-destructive/10 dark:*:data-[slot=bubble-content]:bg-destructive/20 *:data-[slot=bubble-content]:text-destructive [&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/20 dark:[&>[data-slot=bubble-content]:is(button,a):hover]:bg-destructive/30"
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
        "rounded-xl border border-transparent px-3 py-2 text-sm leading-relaxed [button,a]:outline-none [button,a]:focus-visible:border-ring [button,a]:focus-visible:ring-3 [button,a]:focus-visible:ring-ring/50 group-data-[align=end]/bubble:self-end w-fit max-w-full min-w-0 overflow-hidden wrap-break-word [button]:text-left [button,a]:transition-colors",
        options.class
      )
    )
    .attr("data-slot", "bubble-content") as E

export const bubbleReactionsVariants = cva("rounded-full ring-3 ring-card bg-muted shrink-0 gap-1 px-1.5 py-0.5 has-[button]:p-0 text-sm absolute z-10 flex w-fit items-center justify-center", {
  variants: {
    side: { top: "top-0 -translate-y-3/4", bottom: "bottom-0 translate-y-3/4" },
    align: { start: "left-3", end: "right-3" }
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
