import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A bordered surface: `Card(h).children(CardHeader(h).children(...), CardContent(h).children(...))`.
 * `size: "sm"` tightens its spacing.
 */
export const Card = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly size?: "default" | "sm" | undefined } = {}
) =>
  h.div
    .class(cn("cn-card group/card flex flex-col", options.class))
    .attrs({ "data-slot": "card", "data-size": options.size ?? "default" })

/** The title, description and action: `CardHeader(h).children(CardTitle(h).children("Title"), ...)`. */
export const CardHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "cn-card-header group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        options.class
      )
    )
    .attr("data-slot", "card-header")

/** The card's title: `CardTitle(h).children("Login to your account")`. */
export const CardTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-card-title cn-font-heading", options.class)).attr("data-slot", "card-title")

/** Muted text below the title: `CardDescription(h).children("...")`. */
export const CardDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-card-description", options.class)).attr("data-slot", "card-description")

/** A control in the header's top right corner: `CardAction(h).children(Button(h, ...))`. */
export const CardAction = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end", options.class))
    .attr("data-slot", "card-action")

/** The card's body: `CardContent(h).children(...)`. */
export const CardContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-card-content", options.class)).attr("data-slot", "card-content")

/** A row at the bottom of the card: `CardFooter(h).children(Button(h).children("Save"))`. */
export const CardFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-card-footer flex items-center", options.class)).attr("data-slot", "card-footer")
