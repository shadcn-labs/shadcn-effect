import type { Html } from "@effect/ui/html"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { ChevronDownIcon } from "@/registry/new-york/lib/icons"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The browser's own `<select>`, styled as shadcn/ui's. The value lives in your
 * Model: pass it as `value` and store what `onChange` reports. Chain the
 * options, and `id`, `name` or `aria-label`, on the result.
 *
 * ```ts
 * NativeSelect(h, { value: model.status, onChange: ({ value }) => Message.PickedStatus({ value }) })
 *   .attr("aria-label", "Status")
 *   .children(NativeSelectOption(h).attr("value", "todo").children("Todo"), ...)
 * ```
 */
export const NativeSelect = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly value: string
    readonly onChange?: ((event: { readonly value: string }) => Msg) | undefined
    readonly size?: "sm" | "default" | undefined
    readonly disabled?: boolean | undefined
  }
) => {
  const select = h.select
    .class(
      cn(
        "cn-native-select outline-none disabled:pointer-events-none disabled:cursor-not-allowed",
        options.class
      )
    )
    .attrs({ "data-slot": "native-select", "data-size": options.size ?? "default" })
    .value(options.value)
    .disabled(options.disabled === true)
  const { onChange } = options
  return (onChange === undefined ? select : select.on("change", ({ value }) => onChange({ value }))).forward((node) =>
    h.div
      .class("cn-native-select-wrapper group/native-select relative w-fit has-[select:disabled]:opacity-50")
      .attr("data-slot", "native-select-wrapper")
      .children(
        node,
        Icon(h, ChevronDownIcon, {
          class: "cn-native-select-icon pointer-events-none absolute select-none"
        })
      )
  )
}

/** An `<option>`: `NativeSelectOption(h).attr("value", "todo").children("Todo")`. */
export const NativeSelectOption = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.option.class(cn("bg-[Canvas] text-[CanvasText]", options.class)).attr("data-slot", "native-select-option")

/** An `<optgroup>`: `NativeSelectOptGroup(h).attr("label", "Fruits").children(...)`. */
export const NativeSelectOptGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.optgroup.class(cn("bg-[Canvas] text-[CanvasText]", options.class)).attr("data-slot", "native-select-optgroup")
