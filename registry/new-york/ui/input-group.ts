import type { ButtonElement, InputElement, InputProps } from "@effect/ui-kit"
import type { Html } from "@effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { Button, type ButtonOptions } from "@/registry/new-york/ui/button"
import { Input } from "@/registry/new-york/ui/input"
import { Textarea, type TextareaElement } from "@/registry/new-york/ui/textarea"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A box that holds an `InputGroupInput` or `InputGroupTextarea` with addons
 * around it, and draws the focus ring and the error state for all of them.
 *
 * `InputGroup(h).children(InputGroupInput(h, { props, onUpdate }), InputGroupAddon(h).children(Icon(h, Search)))`
 */
export const InputGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "group/input-group cn-input-group relative flex w-full min-w-0 items-center outline-none has-[>textarea]:h-auto",
        "has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot=input-group-control]:focus-visible]:ring-[3px]",
        "has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40",
        options.class
      )
    )
    .attrs({ role: "group", "data-slot": "input-group" })

export const inputGroupAddonVariants = cva(
  "cn-input-group-addon flex cursor-text items-center justify-center select-none",
  {
    variants: {
      align: {
        "inline-start": "cn-input-group-addon-align-inline-start order-first",
        "inline-end": "cn-input-group-addon-align-inline-end order-last",
        "block-start": "cn-input-group-addon-align-block-start order-first w-full justify-start",
        "block-end": "cn-input-group-addon-align-block-end order-last w-full justify-start"
      }
    },
    defaultVariants: { align: "inline-start" }
  }
)

/**
 * Text, icons or buttons beside or above the control. `align` places it:
 * `"inline-start"` (default), `"inline-end"`, `"block-start"` or `"block-end"`.
 * Order in the markup doesn't matter: the addon is moved by CSS `order`.
 */
export const InputGroupAddon = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & VariantProps<typeof inputGroupAddonVariants> = {}
) => {
  const align = options.align ?? "inline-start"
  return h.div
    .class(cn(inputGroupAddonVariants({ align }), options.class))
    .attrs({ role: "group", "data-slot": "input-group-addon", "data-align": align })
}

export const inputGroupButtonVariants = cva("cn-input-group-button flex items-center shadow-none", {
  variants: {
    size: {
      xs: "cn-input-group-button-size-xs",
      sm: "cn-input-group-button-size-sm",
      "icon-xs": "cn-input-group-button-size-icon-xs",
      "icon-sm": "cn-input-group-button-size-icon-sm"
    }
  },
  defaultVariants: { size: "xs" }
})

/**
 * A compact `Button` for an addon, `ghost` by default:
 * `InputGroupButton(h, { size: "icon-xs", onPress: Message.ClickedCopy() }).children(Icon(h, Copy))`.
 */
export const InputGroupButton = <Msg, R = never>(
  h: { readonly button: ButtonElement<Msg> },
  options: Omit<ButtonOptions<Msg, R>, "size"> & VariantProps<typeof inputGroupButtonVariants> = {}
): ButtonElement<Msg, R> => {
  const size = options.size ?? "xs"
  return Button(h, {
    element: options.element,
    props: options.props,
    onPress: options.onPress,
    variant: options.variant ?? "ghost",
    class: cn(inputGroupButtonVariants({ size }), options.class)
  }).attr("data-size", size)
}

/** Muted text or an icon inside an addon, such as `https://` or `USD`. */
export const InputGroupText = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(
    cn(
      "cn-input-group-text flex items-center [&_svg]:pointer-events-none",
      options.class
    )
  )

/** The group's text input: an `Input` without its own border and ring. */
export const InputGroupInput = <Msg, R = never>(
  h: { readonly input: InputElement<Msg> },
  options: {
    readonly class?: string | undefined
    readonly element?: InputElement<Msg, R> | undefined
    readonly props: InputProps
    readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
  }
): InputElement<Msg, R> =>
  Input(h, {
    ...options,
    class: cn(
      "cn-input-group-input flex-1",
      options.class
    )
  }).attr("data-slot", "input-group-control")

/** The group's textarea: a `Textarea` without its own border and ring. */
export const InputGroupTextarea = <Msg, R = never>(
  h: { readonly textarea: TextareaElement<Msg> },
  options: {
    readonly class?: string | undefined
    readonly element?: TextareaElement<Msg, R> | undefined
    readonly props: { readonly value: string; readonly disabled?: boolean | undefined }
    readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
  }
): TextareaElement<Msg, R> =>
  Textarea(h, {
    ...options,
    class: cn(
      "cn-input-group-textarea flex-1 resize-none",
      options.class
    )
  }).attr("data-slot", "input-group-control")
