import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * A box that keeps its width-to-height ratio, with CSS `aspect-ratio`. Its
 * children fill it.
 *
 * `AspectRatio(h, { ratio: 16 / 9 }).children(h.img.attrs({ src, alt }).class("size-full object-cover"))`
 */
export const AspectRatio = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Width over height. `1` by default. */
    readonly ratio?: number | undefined
    readonly class?: string | undefined
  } = {}
) =>
  h.div
    .class(cn("relative w-full", options.class))
    .attr("style", `aspect-ratio: ${options.ratio ?? 1}`)
    .attr("data-slot", "aspect-ratio")
