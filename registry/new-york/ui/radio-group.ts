import type { Component, View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { RadioGroup as RadioGroupPrimitive } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { CircleIcon } from "@/registry/new-york/lib/icons"

export type RadioGroupParts = Component.Headless.Parts<typeof RadioGroupPrimitive>

interface ClassOption {
  readonly class?: string | undefined
}

/** The group, a grid of radios. Name it with `aria-label` or `aria-labelledby`. */
export const RadioGroupRoot = <Msg>(h: Html.H<Msg>, radioGroup: RadioGroupParts, options: ClassOption = {}) =>
  radioGroup.root(h.div.class(cn("cn-radio-group w-full", options.class))).attr("data-slot", "radio-group")

/**
 * One radio, with its dot, for an entry of the `items` prop. Name it with a
 * `Label` pointing at its `id`, or wrap both in a label.
 *
 * `RadioGroupItem(h, radioGroup, { value: "comfortable" }).attr("id", "r2")`
 */
export const RadioGroupItem = <Msg>(
  h: Html.H<Msg>,
  radioGroup: RadioGroupParts,
  options: ClassOption & { readonly value: string }
) =>
  radioGroup
    .radio({
      element: h.button.class(
        cn(
          "cn-radio-group-item group/radio-group-item peer relative aspect-square shrink-0 border outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50",
          options.class
        )
      ),
      value: options.value
    })
    .attr("data-slot", "radio-group-item")
    .children(
      radioGroup
        .indicator({ element: h.span.class("cn-radio-group-indicator"), value: options.value })
        ?.attr("data-slot", "radio-group-indicator")
        .children(
          Icon(h, CircleIcon, { class: "cn-radio-group-indicator-icon" })
        )
    )

/**
 * A radio group, styled as shadcn/ui's: a radio and a label for each option.
 *
 * ```ts
 * RadioGroup(h, {
 *   props: { value: model.density, items: [{ value: "default" }, { value: "compact" }] },
 *   labels: { default: "Default", compact: "Compact" },
 *   attrs: { "aria-label": "Density" },
 *   onEmit: { Picked: ({ value }) => Message.PickedDensity({ value }) }
 * })
 * ```
 */
export const RadioGroup = <Msg>(
  h: Html.H<Msg>,
  options: View.Child.Options<
    typeof RadioGroupPrimitive.props.Type,
    typeof RadioGroupPrimitive.events.Type,
    NoInfer<Msg>
  > & {
    /** The text beside each radio, by value. */
    readonly labels: Readonly<Record<string, string>>
    readonly class?: string | undefined
    readonly attrs?: Readonly<Record<string, string | undefined>> | undefined
  }
) => {
  const { labels, class: className, attrs, ...child } = options
  return RadioGroupPrimitive(h, {
    ...child,
    view: (radioGroup) =>
      RadioGroupRoot(h, radioGroup, { class: className })
        .attrs(attrs ?? {})
        .children(
          child.props.items.map(({ value }) =>
            h.label.key(value).class("flex items-center gap-3 text-sm leading-none font-medium select-none").children(
              RadioGroupItem(h, radioGroup, { value }),
              labels[value] ?? value
            )
          )
        )
  })
}

export { RadioGroupPrimitive }
