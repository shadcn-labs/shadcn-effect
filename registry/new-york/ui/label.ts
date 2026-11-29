import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

/** A label: `Label(h).attr("for", "email").children("Email")`. */
export const Label = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.label
    .class(
      cn(
        "cn-label flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed",
        options.class
      )
    )
    .attr("data-slot", "label")
