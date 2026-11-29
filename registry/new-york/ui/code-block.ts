import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { Effect, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"

interface ClassOption {
  readonly class?: string | undefined
}

export const codeBlockVariants = cva("cn-code-block group/code-block relative flex w-full min-w-0 flex-col overflow-hidden", {
  variants: {
    variant: {
      default: "cn-code-block-variant-default",
      destructive: "cn-code-block-variant-destructive"
    }
  },
  defaultVariants: { variant: "default" }
})

/**
 * A block of code with an optional header, actions and footer. It draws
 * the text you give it; highlight it yourself, line by line, with
 * `CodeBlockLine`'s `added`, `removed` and `highlighted` variants.
 */
export const CodeBlock = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & VariantProps<typeof codeBlockVariants> & { readonly size?: "default" | "sm" | undefined } = {}
) =>
  h.div.class(cn(codeBlockVariants({ variant: options.variant }), options.class)).attrs({
    "data-slot": "code-block",
    "data-variant": options.variant ?? "default",
    "data-size": options.size ?? "default"
  })

export const CodeBlockHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-code-block-header flex min-w-0 shrink-0 items-center *:has-[>[data-slot=code-block-title]]:min-w-0", options.class))
    .attr("data-slot", "code-block-header")

export const CodeBlockTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-code-block-title min-w-0 truncate [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle", options.class))
    .attr("data-slot", "code-block-title")

/** Buttons for the block. Outside a header they float in its corner and show on hover. */
export const CodeBlockActions = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "cn-code-block-actions ms-auto flex shrink-0 items-center [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100",
        options.class
      )
    )
    .attr("data-slot", "code-block-actions")

const CodeBlockCopyButtonMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  SucceededCopy: {},
  ClearedCopied: {}
})

const CopyValue = Command.make("CopyValue", { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.as(CodeBlockCopyButtonMessage.SucceededCopy()),
    Effect.orElseSucceed(() => CodeBlockCopyButtonMessage.ClearedCopied())
  ))

const ClearCopied = Command.make("ClearCopied", {}, () =>
  Effect.sleep("2 seconds").pipe(Effect.as(CodeBlockCopyButtonMessage.ClearedCopied())))

/** Copies `value` to the clipboard, and shows a tick for two seconds after. */
export const CodeBlockCopyButton = Html.component({
  name: "CodeBlockCopyButton",
  props: Schema.Struct({ value: Schema.String, class: Schema.optional(Schema.String) }),
  model: Schema.Struct({ copied: Schema.Boolean }),
  message: CodeBlockCopyButtonMessage
}).make({
  init: () => ({ copied: false }),
  update: {
    ClickedCopy: ($) => $.run(CopyValue.make({ text: $.props.value })),
    SucceededCopy: ($) => $.evolve({ copied: true }).run(ClearCopied.make()),
    ClearedCopied: ($) => $.evolve({ copied: false })
  },
  view: (h, model) =>
    h.span.class("contents").children(
      Button(h, { variant: "ghost", size: "icon-xs", class: cn("cn-code-block-copy-button", h.props.class) })
        .attrs({ "data-slot": "code-block-copy-button", "data-copied": model.copied ? "" : undefined, "aria-label": model.copied ? "Copied" : "Copy" })
        .on("click", () => CodeBlockCopyButtonMessage.ClickedCopy())
        .children(Icon(h, model.copied ? CheckIcon : CopyIcon)),
      h.span.class("sr-only").attr("aria-live", "polite").children(model.copied ? "Copied" : "")
    )
})

/**
 * The code. `lineNumbers` numbers the lines, from `startLine`; `wrap` wraps
 * long lines instead of scrolling. Give it `text` to split into lines, or
 * chain your own `CodeBlockLine`s.
 */
export const CodeBlockContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly text?: string | undefined
    readonly wrap?: boolean | undefined
    readonly lineNumbers?: boolean | undefined
    readonly startLine?: number | undefined
  } = {}
) => {
  const code = h.el("code")
    .attr("class", "cn-code-block-code grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0")
    .attr("data-slot", "code-block-code")
  const pre = h.pre
    .class(
      cn(
        "cn-code-block-content scroll-fade-x scrollbar-thin min-h-0 min-w-0 overflow-auto text-start font-mono outline-none data-wrap:scroll-fade-y data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        options.class
      )
    )
    .attrs({
      "data-slot": "code-block-content",
      "data-wrap": options.wrap === true ? "" : undefined,
      "data-numbered": options.lineNumbers === true ? "" : undefined,
      dir: "ltr",
      tabindex: "0"
    })
    .style({ counterReset: `line ${(options.startLine ?? 1) - 1}` })
  return options.text === undefined
    ? code.forward((inner) => pre.children(inner))
    : pre.children(
      code.children(
        options.text.replace(/\n$/, "").split("\n").map((line, index) =>
          h.span
            .key(String(index))
            .class(codeBlockLineVariants())
            .attrs({ "data-slot": "code-block-line", "data-variant": "default" })
            .children(h.span.class("min-w-0").attr("data-slot", "code-block-line-content").children(line === "" ? "\n" : line))
        )
      )
    )
}

export const codeBlockLineVariants = cva(
  "cn-code-block-line relative block min-h-lh after:absolute after:top-0 after:select-none in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:[counter-increment:line] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
  {
    variants: {
      variant: {
        default: "cn-code-block-line-variant-default",
        added: "cn-code-block-line-variant-added",
        removed: "cn-code-block-line-variant-removed",
        highlighted: "cn-code-block-line-variant-highlighted"
      }
    },
    defaultVariants: { variant: "default" }
  }
)

/** One line. An empty line holds a newline, so copying a selection keeps it. */
export const CodeBlockLine = <Msg>(h: Html.H<Msg>, options: ClassOption & VariantProps<typeof codeBlockLineVariants> = {}) => {
  const line = h.span
    .class(cn(codeBlockLineVariants({ variant: options.variant }), options.class))
    .attrs({ "data-slot": "code-block-line", "data-variant": options.variant ?? "default" })
  return h.span.class("min-w-0").attr("data-slot", "code-block-line-content").forward((content) => line.children(content))
}

export const CodeBlockFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("cn-code-block-footer flex min-w-0 shrink-0 items-center", options.class)).attr("data-slot", "code-block-footer")
