import type { Html } from "@effect/ui/html"
import { Switch as SwitchPrimitive, type SwitchButton, type SwitchParts, type SwitchProps } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

export type SwitchSize = "sm" | "default"

export const switchClass =
  "cn-switch peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50"

export const switchThumbClass =
  "cn-switch-thumb pointer-events-none block ring-0 transition-transform"

/** The track, from the kit's parts. Use it inside `SwitchPrimitive`'s `view` for custom layouts. */
export const SwitchRoot = <Msg>(
  h: Html.H<Msg>,
  parts: SwitchParts<Msg>,
  options: { readonly size?: SwitchSize | undefined; readonly class?: string | undefined } = {}
): SwitchButton<Msg> =>
  parts
    .root(h.button.class(cn(switchClass, options.class)))
    .attrs({ "data-slot": "switch", "data-size": options.size ?? "default" })

/** The knob that slides across the track. */
export const SwitchThumb = <Msg>(
  h: Html.H<Msg>,
  parts: SwitchParts<Msg>,
  options: { readonly class?: string | undefined } = {}
) => parts.thumb(h.span.class(cn(switchThumbClass, options.class))).attr("data-slot", "switch-thumb")

/**
 * A switch, styled as shadcn/ui's. It returns the `<button>`, so chain an `id`
 * for a `Label` to point at, or an `aria-label`.
 *
 * ```ts
 * Switch(h, {
 *   props: { checked: model.airplaneMode },
 *   onToggle: ({ checked }) => Message.ToggledAirplaneMode({ checked })
 * }).attr("id", "airplane-mode")
 * ```
 */
export const Switch = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly props: SwitchProps
    /** The message a click sends, from the value the user asked for. */
    readonly onToggle?: ((event: { readonly checked: boolean }) => NoInfer<Msg> | undefined) | undefined
    readonly size?: SwitchSize | undefined
    readonly class?: string | undefined
  }
): SwitchButton<Msg> =>
  SwitchPrimitive(h, {
    props: options.props,
    onToggle: options.onToggle,
    view: (parts) =>
      SwitchRoot(h, parts, { size: options.size, class: options.class }).children(SwitchThumb(h, parts))
  })
