import type { Html } from "@effect/ui/html"
import { Separator } from "@effect/ui-kit"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

export const buttonGroupVariants = cva(
  "cn-button-group flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "cn-button-group-orientation-horizontal *:data-slot:rounded-r-none [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0",
        vertical:
          "cn-button-group-orientation-vertical flex-col *:data-slot:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0"
      }
    },
    defaultVariants: {
      orientation: "horizontal"
    }
  }
)

export type ButtonGroupVariants = VariantProps<typeof buttonGroupVariants>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Buttons joined into one control: `ButtonGroup(h).children(Button(h, { variant: "outline" }).children("Archive"), ...)`.
 * Nest groups to space them apart.
 */
export const ButtonGroup = <Msg>(h: Html.H<Msg>, options: ButtonGroupVariants & ClassOption = {}) =>
  h.div
    .class(cn(buttonGroupVariants({ orientation: options.orientation }), options.class))
    .attrs({
      role: "group",
      "data-slot": "button-group",
      "data-orientation": options.orientation ?? undefined
    })

/** A label or icon inside the group: `ButtonGroupText(h).children("https://")`. */
export const ButtonGroupText = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "cn-button-group-text flex items-center [&_svg]:pointer-events-none",
      options.class
    )
  )

/** A divider between two buttons of a group, for buttons without a border. Vertical by default. */
export const ButtonGroupSeparator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly orientation?: "horizontal" | "vertical" | undefined } = {}
) =>
  Separator(h, { props: { orientation: options.orientation ?? "vertical" } })
    .class(
      cn(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        "cn-button-group-separator relative self-stretch data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        options.class
      )
    )
    .attrs({ role: "none", "data-slot": "button-group-separator" })
