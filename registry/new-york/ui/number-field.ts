import type { Component, View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { type InputElement, NumberField as NumberFieldPrimitive } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { MinusIcon, MoveHorizontalIcon, PlusIcon } from "@/registry/new-york/lib/icons"

type NumberFieldParts = Component.Headless.Parts<typeof NumberFieldPrimitive>

interface ClassOption {
  readonly class?: string | undefined
}

/** Holds every other part, and the hidden input the form submits. */
export const NumberFieldRoot = <Msg>(h: Html.H<Msg>, numberField: NumberFieldParts, options: ClassOption = {}) =>
  numberField.root(h.div.class(cn("flex flex-col gap-2", options.class))).attr("data-slot", "number-field")

export const numberFieldGroupClass =
  "group/input-group cn-input-group relative flex w-full min-w-0 items-stretch overflow-hidden outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"

/** The bordered box around the input and its buttons. */
export const NumberFieldGroup = <Msg>(h: Html.H<Msg>, numberField: NumberFieldParts, options: ClassOption = {}) =>
  numberField.group(h.div.class(cn(numberFieldGroupClass, options.class))).attr("data-slot", "number-field-group")

/**
 * The text input. Pass `element` to stack a field's control on it:
 * `NumberFieldInput(h, numberField, { element: field.control(h.input) })`.
 */
export const NumberFieldInput = <Msg, R = never>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption & { readonly element?: InputElement<Msg, R> | undefined } = {}
) =>
  numberField
    .input(
      (options.element ?? h.input).class(
        cn(
          "cn-input cn-input-group-input w-full min-w-0 flex-1 text-center tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
          options.class
        )
      )
    )
    .attr("data-slot", "number-field-input")

const stepperClass =
  "cn-input-group-button cn-input-group-button-size-icon-sm inline-flex shrink-0 items-center justify-center self-center outline-none select-none hover:bg-muted disabled:pointer-events-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none"

/** The button that takes a step away. Its children default to a minus icon. */
export const NumberFieldDecrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption & { readonly disabled?: boolean | undefined } = {}
) =>
  numberField
    .decrement({
      element: h.button.class(cn(stepperClass, "ml-1", options.class)),
      disabled: options.disabled
    })
    .attr("data-slot", "number-field-decrement")

/** The button that adds a step. */
export const NumberFieldIncrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption & { readonly disabled?: boolean | undefined } = {}
) =>
  numberField
    .increment({
      element: h.button.class(cn(stepperClass, "mr-1", options.class)),
      disabled: options.disabled
    })
    .attr("data-slot", "number-field-increment")

/**
 * An area, usually around the label, that changes the value when dragged across.
 * Draw `NumberFieldScrubAreaCursor` inside it.
 */
export const NumberFieldScrubArea = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption & {
    readonly direction?: "horizontal" | "vertical" | undefined
    readonly pixelSensitivity?: number | undefined
  } = {}
) =>
  numberField
    .scrubArea({
      element: h.span.class(
        cn(
          "flex w-fit cursor-ew-resize items-center gap-2 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          options.direction === "vertical" && "cursor-ns-resize",
          options.class
        )
      ),
      direction: options.direction,
      pixelSensitivity: options.pixelSensitivity
    })
    .attr("data-slot", "number-field-scrub-area")

/** Stands in for the pointer while a drag holds the pointer lock. Renders nothing otherwise. */
export const NumberFieldScrubAreaCursor = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: ClassOption = {}
) =>
  numberField
    .scrubAreaCursor(
      h.span.class(cn("text-foreground m-0 overflow-visible border-0 bg-transparent p-0 drop-shadow-sm", options.class))
    )
    ?.attr("data-slot", "number-field-scrub-area-cursor")
    .children(Icon(h, MoveHorizontalIcon, { class: "size-5" }))

/**
 * A number input with minus and plus buttons, on the kit's `NumberField`:
 * the arrow keys step, Shift and Alt step by more or less, and the value is
 * formatted for a locale. `attrs` go on the input: name it with `id` and a
 * `Label`, or `aria-label`.
 *
 * ```ts
 * NumberField(h, {
 *   props: { value: model.quantity, min: 0, max: 99 },
 *   attrs: { id: "quantity" },
 *   onEmit: {
 *     Updated: ({ value }) => Message.UpdatedQuantity({ value }),
 *     Committed: () => undefined
 *   }
 * })
 * ```
 */
export const NumberField = <Msg>(
  h: Html.H<Msg>,
  options: View.Child.Options<
    typeof NumberFieldPrimitive.props.Type,
    typeof NumberFieldPrimitive.events.Type,
    NoInfer<Msg>
  > & {
    readonly class?: string | undefined
    readonly inputClass?: string | undefined
    readonly attrs?: Readonly<Record<string, string | undefined>> | undefined
  }
) =>
  NumberFieldPrimitive(h, {
    ...options,
    view: (numberField) =>
      numberField.root(NumberFieldGroup(h, numberField, { class: options.class })).children(
        NumberFieldDecrement(h, numberField).children(Icon(h, MinusIcon)),
        NumberFieldInput(h, numberField, { class: options.inputClass, element: h.input.attrs(options.attrs ?? {}) }),
        NumberFieldIncrement(h, numberField).children(Icon(h, PlusIcon))
      )
  })
