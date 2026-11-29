import type { Html } from "@effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

export const markerVariants = cva("cn-marker group/marker relative flex w-full items-center", {
  variants: {
    variant: {
      default: "cn-marker-variant-default",
      separator: "cn-marker-variant-separator",
      border: "cn-marker-variant-border"
    }
  }
})

export type MarkerVariants = VariantProps<typeof markerVariants>

/**
 * A line in a conversation that isn't a message, such as "Today" or
 * "Alex joined". Pass `element` to draw it as another tag.
 */
export const Marker = <Msg, E extends Html.Element<Msg, never, any, any, any> = Html.Element<Msg, never, any, HTMLDivElement, "div">>(
  h: Html.H<Msg>,
  options: ClassOption & MarkerVariants & { readonly element?: E | undefined } = {}
) =>
  ((options.element ?? h.div) as E)
    .class(markerVariants({ variant: options.variant ?? "default", className: options.class }))
    .attrs({ "data-slot": "marker", "data-variant": options.variant ?? "default" }) as E

export const MarkerIcon = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("cn-marker-icon shrink-0", options.class)).attrs({ "data-slot": "marker-icon", "aria-hidden": "true" })

export const MarkerContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("cn-marker-content min-w-0 wrap-break-word", options.class)).attr("data-slot", "marker-content")
