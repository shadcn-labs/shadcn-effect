import { Input as InputPrimitive, type InputElement, type InputProps } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

export const inputClass =
  "cn-input w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"

/**
 * A text input, styled as shadcn/ui's, whose value lives in your Model.
 *
 * `Input(h, { props: { value: model.email }, onUpdate: ({ value }) => Message.UpdatedEmail({ value }) }).attrs({ type: "email", id: "email" })`
 */
export const Input = <Msg, R = never>(
  h: { readonly input: InputElement<Msg> },
  options: {
    readonly class?: string | undefined
    readonly element?: InputElement<Msg, R> | undefined
    readonly props: InputProps
    readonly onUpdate?: ((event: { readonly value: string }) => NoInfer<Msg> | undefined) | undefined
  }
): InputElement<Msg, R> =>
  InputPrimitive(h, { element: options.element, props: options.props, onUpdate: options.onUpdate })
    .class(cn(inputClass, options.class))
    .attr("data-slot", "input")
