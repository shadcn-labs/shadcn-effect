import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle
} from "@/registry/new-york/ui/code-block"

const code = `import { Html } from "@effect/ui/html"

export const Hello = Html.component({
  name: "Hello",
  view: (h) => h.p("Hello, world")
})
`

/** A titled block with line numbers and a copy button, and a diff below it. */
export const CodeBlockDemo = Html.component({
  name: "CodeBlockDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-lg flex-col gap-4").children(
      CodeBlock(h).children(
        CodeBlockHeader(h).children(
          CodeBlockTitle(h).children("hello.ts"),
          CodeBlockActions(h).children(CodeBlockCopyButton(h, { props: { value: code } }))
        ),
        CodeBlockContent(h, { text: code, lineNumbers: true })
      ),
      CodeBlock(h, { size: "sm" }).children(
        CodeBlockContent(h, { lineNumbers: true, startLine: 12 }).children(
          CodeBlockLine(h).children("const total = items.length"),
          CodeBlockLine(h, { variant: "removed" }).children("console.log(total)"),
          CodeBlockLine(h, { variant: "added" }).children("yield* Effect.log(total)"),
          CodeBlockLine(h, { variant: "highlighted" }).children("return total")
        )
      )
    )
})
