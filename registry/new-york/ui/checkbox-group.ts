import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { CheckboxGroup } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: shares the ticked values with the `Checkbox`es in its `view`.
 * A `Checkbox` with a `value` prop is a member; one with `parent: true`
 * ticks or unticks them all.
 */
export { CheckboxGroup }

export type CheckboxGroupParts = Component.Headless.Parts<typeof CheckboxGroup>

/**
 * The group's element, a column of checkboxes. Name it with `aria-labelledby`:
 * `CheckboxGroupRoot(h, checkboxGroup).attr("aria-labelledby", "fruit").children(...)`.
 */
export const CheckboxGroupRoot = <Msg>(
  h: Html.H<Msg>,
  checkboxGroup: CheckboxGroupParts,
  options: { readonly class?: string | undefined } = {}
) =>
  checkboxGroup
    .root(h.div.class(cn("flex flex-col items-start gap-3", options.class)))
    .attr("data-slot", "checkbox-group")
