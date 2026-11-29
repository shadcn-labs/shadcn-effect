import type { Component, View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { OTPField as OTPFieldPrimitive } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { MinusIcon } from "@/registry/new-york/lib/icons"

type InputOTPParts = Component.Headless.Parts<typeof OTPFieldPrimitive>

interface ClassOption {
  readonly class?: string | undefined
}

/** The row around the groups and separators. Use it inside `OTPFieldPrimitive`'s `view` for custom layouts. */
export const InputOTPRoot = <Msg>(h: Html.H<Msg>, inputOTP: InputOTPParts, options: ClassOption = {}) =>
  inputOTP
    .root(h.div.class(cn("cn-input-otp flex items-center has-disabled:opacity-50", options.class)))
    .attr("data-slot", "input-otp")

/** Joins its slots into one bordered box. Put every slot in a group: the root adds hidden elements after its children. */
export const InputOTPGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-input-otp-group flex items-center", options.class)).attr("data-slot", "input-otp-group")

/** One character's box: the kit's slot `<input>` at `index`, from 0. */
export const InputOTPSlot = <Msg>(
  h: Html.H<Msg>,
  inputOTP: InputOTPParts,
  options: ClassOption & { readonly index: number }
) =>
  inputOTP
    .input({
      element: h.input.class(
        cn(
          "cn-input-otp-slot relative flex min-w-0 items-center justify-center p-0 text-center outline-none disabled:cursor-not-allowed",
          "caret-foreground selection:bg-transparent focus:z-10 focus:border-ring focus:ring-[3px] focus:ring-ring/50",
          "aria-invalid:border-destructive focus:aria-invalid:border-destructive focus:aria-invalid:ring-destructive/20 dark:focus:aria-invalid:ring-destructive/40",
          options.class
        )
      ),
      index: options.index
    })
    .attr("data-slot", "input-otp-slot")

/** A dash between two groups. */
export const InputOTPSeparator = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-input-otp-separator flex items-center", options.class))
    .attrs({ "data-slot": "input-otp-separator", role: "separator" })
    .children(Icon(h, MinusIcon))

/**
 * A one-time code input, styled as shadcn/ui's: one box per character, which
 * moves focus as the user types and takes a pasted code whole. `groups` splits
 * the slots into boxes with a separator between them, `[3, 3]` for 123-456.
 * Name it with `aria-label` in `attrs`, or a `Label` pointing at `props.id`.
 *
 * ```ts
 * InputOTP(h, {
 *   props: { value: model.code, length: 6 },
 *   groups: [3, 3],
 *   attrs: { "aria-label": "Verification code" },
 *   onEmit: {
 *     Updated: ({ value }) => Message.UpdatedCode({ value }),
 *     Completed: ({ value }) => Message.CompletedCode({ value }),
 *     Rejected: () => undefined
 *   }
 * })
 * ```
 */
export const InputOTP = <Msg>(
  h: Html.H<Msg>,
  options: View.Child.Options<
    typeof OTPFieldPrimitive.props.Type,
    typeof OTPFieldPrimitive.events.Type,
    NoInfer<Msg>
  > & {
    readonly class?: string | undefined
    /** Slots per group, in order; they add up to `props.length`. One group of every slot by default. */
    readonly groups?: ReadonlyArray<number> | undefined
    readonly slotClass?: string | undefined
    readonly attrs?: Readonly<Record<string, string | undefined>> | undefined
  }
) =>
  OTPFieldPrimitive(h, {
    ...options,
    view: (inputOTP) => {
      const sizes = options.groups ?? [inputOTP.length]
      const starts = sizes.map((_, group) => sizes.slice(0, group).reduce((sum, size) => sum + size, 0))
      return InputOTPRoot(h, inputOTP, { class: options.class })
        .attrs(options.attrs ?? {})
        .children(
          sizes.flatMap((size, group) => [
            group === 0 ? null : InputOTPSeparator(h).key(`separator-${group}`),
            InputOTPGroup(h).key(`group-${group}`).children(
              Array.from({ length: size }, (_, offset) =>
                InputOTPSlot(h, inputOTP, { index: starts[group]! + offset, class: options.slotClass }))
            )
          ])
        )
    }
  })
