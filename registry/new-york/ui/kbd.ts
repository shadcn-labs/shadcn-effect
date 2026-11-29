import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/** A keyboard key: `Kbd(h).children("⌘")`. */
export const Kbd = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.kbd
    .class(cn("cn-kbd pointer-events-none inline-flex items-center justify-center select-none", options.class))
    .attr("data-slot", "kbd")

/** Keys pressed together: `KbdGroup(h).children(Kbd(h).children("Ctrl"), Kbd(h).children("B"))`. */
export const KbdGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.kbd.class(cn("cn-kbd-group inline-flex items-center", options.class)).attr("data-slot", "kbd-group")
