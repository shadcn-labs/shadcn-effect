import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { CodeBlock } from "#site/components/Code"
import { DesignProvider } from "#site/design/DesignProvider"

/** A registry file, in the style the reader picked: the same code `shadcn add` installs for them. */
export const SourceCode = Html.component({
  name: "SourceCode",
  props: Schema.Struct({ file: Schema.String, title: Schema.optionalKey(Schema.String), class: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({}),
  message: Schema.Never,
  reads: { design: DesignProvider }
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    CodeBlock(h, {
      key: h.reads.design.style,
      props: {
        file: h.props.file,
        style: h.reads.design.style,
        ...(h.props.title === undefined ? {} : { title: h.props.title }),
        ...(h.props.class === undefined ? {} : { class: h.props.class })
      }
    })
})
