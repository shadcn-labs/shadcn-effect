import { Toggle as TogglePrimitive, type ToggleElement, type ToggleProps } from "@effect/ui-kit"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

export const toggleVariants = cva(
  "cn-toggle group/toggle inline-flex items-center justify-center whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-toggle-variant-default",
        outline: "cn-toggle-variant-outline"
      },
      size: {
        default: "cn-toggle-size-default",
        sm: "cn-toggle-size-sm",
        lg: "cn-toggle-size-lg"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
)

export type ToggleVariants = VariantProps<typeof toggleVariants>

export interface ToggleOptions<Msg, R> extends ToggleVariants {
  /** Extra classes, merged with the variant's by `cn`. */
  readonly class?: string | undefined
  /** A `<button>` builder to style, such as a part: `tooltip.trigger(h.button)`. */
  readonly element?: ToggleElement<Msg, R> | undefined
  readonly props: ToggleProps
  /** The message a click sends, from the value the user asked for. */
  readonly onToggle?: ((event: { readonly pressed: boolean }) => NoInfer<Msg> | undefined) | undefined
}

/**
 * A two-state button with shadcn/ui's variants, on the kit's `Toggle`. Name it
 * with text inside or an `aria-label`.
 *
 * ```ts
 * Toggle(h, { props: { pressed: model.italic }, onToggle: ({ pressed }) => Message.ToggledItalic({ pressed }) })
 *   .attr("aria-label", "Toggle italic")
 *   .children(Icon(h, Italic))
 * ```
 */
export const Toggle = <Msg, R = never>(
  h: { readonly button: ToggleElement<Msg> },
  options: ToggleOptions<Msg, R>
): ToggleElement<Msg, R> =>
  TogglePrimitive(h, { element: options.element, props: options.props, onToggle: options.onToggle })
    .class(cn(toggleVariants({ variant: options.variant, size: options.size }), options.class))
    .attr("data-slot", "toggle")
