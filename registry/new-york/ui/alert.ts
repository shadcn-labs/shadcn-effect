import type { Html } from "@effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

export const alertVariants = cva("cn-alert group/alert relative w-full", {
  variants: {
    variant: {
      default: "cn-alert-variant-default",
      destructive: "cn-alert-variant-destructive"
    }
  },
  defaultVariants: {
    variant: "default"
  }
})

export type AlertVariants = VariantProps<typeof alertVariants>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A callout for the user's attention, with an optional icon first.
 *
 * `Alert(h, { variant: "destructive" }).children(Icon(h, AlertCircleIcon), AlertTitle(h).children("Error"), AlertDescription(h).children("..."))`
 */
export const Alert = <Msg>(h: Html.H<Msg>, options: AlertVariants & ClassOption = {}) =>
  h.div
    .class(cn(alertVariants({ variant: options.variant }), options.class))
    .attrs({ "data-slot": "alert", role: "alert" })

/** The alert's heading: `AlertTitle(h).children("Heads up!")`. */
export const AlertTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn("cn-alert-title [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", options.class)
    )
    .attr("data-slot", "alert-title")

/** The alert's body text: `AlertDescription(h).children("You can add components to your app.")`. */
export const AlertDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "cn-alert-description [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        options.class
      )
    )
    .attr("data-slot", "alert-description")

/** A control in the alert's top right corner: `AlertAction(h).children(Button(h, { size: "xs" }).children("Undo"))`. */
export const AlertAction = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-alert-action", options.class)).attr("data-slot", "alert-action")
