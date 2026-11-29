import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Toolbar, type ToggleProps } from "@effect/ui-kit"
import { Button, type ButtonVariants } from "@/registry/new-york/ui/button"
import { Toggle, type ToggleVariants } from "@/registry/new-york/ui/toggle"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: owns the one tab stop and moves focus between the items with the
 * arrow keys. List every item in `props.items` and draw the parts below in its `view`.
 */
export { Toolbar }

export type ToolbarParts = Component.Headless.Parts<typeof Toolbar>

interface ClassOption {
  readonly class?: string | undefined
}

/** The bar around the items, `role="toolbar"`. */
export const ToolbarRoot = <Msg>(h: Html.H<Msg>, toolbar: ToolbarParts, options: ClassOption = {}) =>
  toolbar
    .root(
      h.div.class(
        cn(
          "flex w-fit items-center gap-1 rounded-lg border bg-background p-1 shadow-xs data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          options.class
        )
      )
    )
    .attr("data-slot", "toolbar")

/** A group of items, from an entry in `props.groups`. A disabled group disables its items. */
export const ToolbarGroup = <Msg>(
  h: Html.H<Msg>,
  toolbar: ToolbarParts,
  options: ClassOption & { readonly value: string }
) =>
  toolbar.group({
    element: h.div
      .class(cn("flex items-center gap-1 data-[orientation=vertical]:flex-col", options.class))
      .attr("data-slot", "toolbar-group"),
    value: options.value
  })

/** A line between items, across the toolbar. */
export const ToolbarSeparator = <Msg>(h: Html.H<Msg>, toolbar: ToolbarParts, options: ClassOption = {}) =>
  toolbar
    .separator(
      h.div.class(
        cn(
          "shrink-0 bg-border data-[orientation=vertical]:mx-1 data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px",
          options.class
        )
      )
    )
    .attr("data-slot", "toolbar-separator")

/**
 * A button item, with the button's variants: `ghost` and `sm` by default.
 *
 * `ToolbarButton(h, toolbar, { value: "share", onPress: Message.ClickedShare() }).children("Share")`
 */
export const ToolbarButton = <Msg>(
  h: Html.H<Msg>,
  toolbar: ToolbarParts,
  options: ButtonVariants & ClassOption & {
    readonly value: string
    /** The message a press sends. */
    readonly onPress?: NoInfer<Msg> | undefined
  }
) =>
  Button(h, {
    element: toolbar.button({ element: h.button, value: options.value }),
    variant: options.variant ?? "ghost",
    size: options.size ?? "sm",
    onPress: options.onPress,
    class: options.class
  }).attr("data-slot", "toolbar-button")

/**
 * A toggle item, with the toggle's variants: `sm` by default.
 *
 * `ToolbarToggle(h, toolbar, { value: "bold", props: { pressed: model.bold }, onToggle: ({ pressed }) => Message.ToggledBold({ pressed }) })`
 */
export const ToolbarToggle = <Msg>(
  h: Html.H<Msg>,
  toolbar: ToolbarParts,
  options: ToggleVariants & ClassOption & {
    readonly value: string
    readonly props: ToggleProps
    /** The message a click sends, from the value the user asked for. */
    readonly onToggle?: ((event: { readonly pressed: boolean }) => NoInfer<Msg> | undefined) | undefined
  }
) =>
  Toggle(h, {
    element: toolbar.button({ element: h.button, value: options.value }),
    // The toggle writes `disabled` last, so it carries the toolbar's too.
    props: { ...options.props, disabled: options.props.disabled === true || toolbar.isDisabled(options.value) },
    onToggle: options.onToggle,
    variant: options.variant,
    size: options.size ?? "sm",
    class: options.class
  }).attr("data-slot", "toolbar-toggle")

/**
 * A link item. Chain its `href` and text.
 *
 * `ToolbarLink(h, toolbar, { value: "edited" }).attr("href", "#history").children("Edited 51m ago")`
 */
export const ToolbarLink = <Msg>(
  h: Html.H<Msg>,
  toolbar: ToolbarParts,
  options: ClassOption & { readonly value: string }
) =>
  toolbar
    .link({
      element: h.a.class(
        cn(
          "inline-flex h-8 shrink-0 items-center rounded-md px-2 text-sm whitespace-nowrap text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50",
          options.class
        )
      ),
      value: options.value
    })
    .attr("data-slot", "toolbar-link")
