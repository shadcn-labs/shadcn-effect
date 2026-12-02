import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { CodeBlock } from "#site/components/Code"

/** A registry file: the same code `shadcn add` installs. */
export const SourceCode = Html.component({
  name: "SourceCode",
  props: Schema.Struct({ file: Schema.String, title: Schema.optionalKey(Schema.String), class: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    CodeBlock(h, {
      props: {
        file: h.props.file,
        ...(h.props.title === undefined ? {} : { title: h.props.title }),
        ...(h.props.class === undefined ? {} : { class: h.props.class })
      }
    })
})
