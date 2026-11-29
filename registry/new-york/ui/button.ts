import { Button as ButtonPrimitive, type ButtonElement, type ButtonProps } from "@effect/ui-kit"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

export const buttonVariants = cva(
  // `data-disabled` too: a button disabled with `focusableWhenDisabled` has `aria-disabled` instead of `disabled`.
  "cn-button group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-button-variant-default",
        outline: "cn-button-variant-outline",
        secondary: "cn-button-variant-secondary",
        ghost: "cn-button-variant-ghost",
        destructive: "cn-button-variant-destructive",
        link: "cn-button-variant-link"
      },
      size: {
        default: "cn-button-size-default",
        xs: "cn-button-size-xs",
        sm: "cn-button-size-sm",
        lg: "cn-button-size-lg",
        icon: "cn-button-size-icon",
        "icon-xs": "cn-button-size-icon-xs",
        "icon-sm": "cn-button-size-icon-sm",
        "icon-lg": "cn-button-size-icon-lg"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
)

export type ButtonVariants = VariantProps<typeof buttonVariants>

export interface ButtonOptions<Msg, R> extends ButtonVariants {
  /** Extra classes, merged with the variant's by `cn`. */
  readonly class?: string | undefined
  /** A `<button>` builder to style, such as a part: `dialog.trigger(h.button)`. */
  readonly element?: ButtonElement<Msg, R> | undefined
  readonly props?: ButtonProps | undefined
  /** The message a press sends. */
  readonly onPress?: NoInfer<Msg> | undefined
}

/**
 * A button with shadcn/ui's variants and sizes, on the kit's `Button`.
 *
 * `Button(h, { variant: "outline", onPress: Message.ClickedSave() }).children("Save")`
 * Style a part as a button by passing it as `element`:
 * `Button(h, { variant: "outline", element: dialog.trigger(h.button) })`.
 * The part keeps its own `data-slot`.
 */
export const Button = <Msg, R = never>(
  h: { readonly button: ButtonElement<Msg> },
  options: ButtonOptions<Msg, R> = {}
): ButtonElement<Msg, R> => {
  const button = ButtonPrimitive(h, {
    element: options.element,
    props: options.props,
    onPress: options.onPress
  }).class(cn(buttonVariants({ variant: options.variant, size: options.size }), options.class))
  return options.element === undefined ? button.attr("data-slot", "button") : button
}
