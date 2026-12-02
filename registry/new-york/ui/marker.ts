import type { Html } from "effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

export const markerVariants = cva("gap-2 text-sm text-muted-foreground [a]:hover:text-foreground [a]:underline-offset-3 [a]:underline [&_svg:not([class*='size-'])]:size-4 min-h-4 text-left group/marker relative flex w-full items-center", {
  variants: {
    variant: {
      default: "",
      separator: "before:h-px before:min-w-0 before:flex-1 before:bg-border after:h-px after:min-w-0 after:flex-1 after:bg-border before:mr-1 after:ml-1",
      border: "border-b border-border pb-2"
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
  h.span.class(cn("size-4 [&_svg:not([class*='size-'])]:size-4 shrink-0", options.class)).attrs({ "data-slot": "marker-icon", "aria-hidden": "true" })

export const MarkerContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center *:[a]:hover:text-foreground *:[a]:underline *:[a]:underline-offset-3 min-w-0 wrap-break-word", options.class)).attr("data-slot", "marker-content")
