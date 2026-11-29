import { Command, Component, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { DEFAULT_CONFIG } from "@/registry/design/config"
import { CodeLanguage, HighlightCode, type HighlightedCode, RegistrySource } from "#site/queries/HighlightCode"

const CodeMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  SucceededCopyCode: {},
  ClearedCopyFeedback: {}
})

const CopyCode = Command.make("CopyCode", { args: { text: Schema.String } }, ({ text }) =>
  Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
    Effect.as(CodeMessage.SucceededCopyCode()),
    Effect.orElseSucceed(() => CodeMessage.ClearedCopyFeedback())
  ))

const ClearCopyFeedback = Command.make("ClearCopyFeedback", {}, () =>
  Effect.sleep("2 seconds").pipe(Effect.as(CodeMessage.ClearedCopyFeedback())))

const successOf = (result: AsyncResult.AsyncResult<HighlightedCode, never>) =>
  AsyncResult.isSuccess(result) ? result.value : undefined

/** The highlighted lines, with a copy button, in a scrolling `<pre>`. */
const CodeFrame = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly fallback: string
    readonly result: AsyncResult.AsyncResult<HighlightedCode, never>
    readonly copied: boolean
    readonly onCopy: Msg
    readonly class?: string | undefined
  }
) => {
  const code = successOf(options.result)
  return h.div.class(cn("group/code relative", options.class)).children(
    h.pre
      .class("max-h-[inherit] overflow-auto px-4 py-3.5 font-mono text-[13px] leading-6 outline-none")
      .attr("tabindex", "0")
      .children(
        h.code.class("grid min-w-max").children(
          code === undefined
            ? options.fallback.split("\n").map((line, index) => h.span.key(String(index)).class("min-h-6").children(line))
            : code.lines.map((line, index) =>
              h.span.key(String(index)).class("min-h-6").children(
                line.map(([text, color], token) =>
                  color === ""
                    ? h.span.key(String(token)).children(text)
                    : h.span.key(String(token)).style({ color }).children(text)
                )
              )
            )
        )
      ),
    h.button
      .class(
        "bg-background/80 text-muted-foreground hover:bg-accent hover:text-foreground absolute top-2.5 right-2.5 grid size-7 place-items-center rounded-md border opacity-0 backdrop-blur transition group-hover/code:opacity-100 focus-visible:opacity-100"
      )
      .attr("type", "button")
      .attr("aria-label", options.copied ? "Copied" : "Copy code")
      .on("click", options.onCopy)
      .children(Icon(h, options.copied ? CheckIcon : CopyIcon, { class: "size-3.5" }))
  )
}

/**
 * A block of code, highlighted on the server: `code` in `lang`, or the
 * registry file `file` (a path under `registry/new-york/`) as it lands in a project.
 */
export const CodeBlock = Html.component({
  name: "CodeBlock",
  props: Schema.Struct({
    code: Schema.optionalKey(Schema.String),
    lang: Schema.optionalKey(CodeLanguage),
    file: Schema.optionalKey(Schema.String),
    /** The style a registry `file` is shown in. */
    style: Schema.optionalKey(Schema.String),
    title: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ copied: Schema.Boolean }),
  message: CodeMessage,
  queries: {
    snippet: {
      query: HighlightCode,
      args: ({ props }) => props.code === undefined ? undefined : { code: props.code, lang: props.lang ?? "ts" }
    },
    source: {
      query: RegistrySource,
      args: ({ props }) => props.file === undefined ? undefined : { file: props.file, style: props.style ?? DEFAULT_CONFIG.style }
    }
  }
}).make({
  init: () => ({ copied: false }),
  update: {
    ClickedCopy: ($) => {
      const code = successOf($.props.file === undefined ? $.queries.snippet : $.queries.source)
      return code === undefined ? $.model : $.run(CopyCode.make({ text: code.code }))
    },
    SucceededCopyCode: ($) => $.evolve({ copied: true }).run(ClearCopyFeedback.make()),
    ClearedCopyFeedback: ($) => $.evolve({ copied: false })
  },
  view: (h, model) =>
    h.figure.class("bg-muted/40 dark:bg-muted/20 my-0 overflow-hidden rounded-lg border").children(
      h.props.title !== undefined &&
        h.figcaption.class("text-muted-foreground border-b px-4 py-2 font-mono text-xs").children(h.props.title),
      CodeFrame(h, {
        fallback: h.props.code ?? "",
        result: h.props.file === undefined ? h.queries.snippet : h.queries.source,
        copied: model.copied,
        onCopy: CodeMessage.ClickedCopy(),
        class: h.props.class
      })
    )
}).pipe(Component.provide([HighlightCode.layer, RegistrySource.layer]))
