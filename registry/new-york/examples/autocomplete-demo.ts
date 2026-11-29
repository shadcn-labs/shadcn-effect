import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Autocomplete, AutocompleteContent, AutocompleteEmpty, AutocompleteInput, AutocompleteItem } from "@/registry/new-york/ui/autocomplete"
import { Label } from "@/registry/new-york/ui/label"

const tags = ["feature", "fix", "docs", "refactor", "performance", "test", "chore", "build", "ci", "style"].map((tag) => ({
  value: tag,
  label: tag
}))

const AutocompleteDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenSuggestions: {},
  RequestedCloseSuggestions: {},
  UpdatedTag: { value: Schema.String }
})

/** Suggests tags but keeps any text: a tag that isn't listed is fine. */
export const AutocompleteDemo = Html.component({
  name: "AutocompleteDemo",
  model: Schema.Struct({ open: Schema.Boolean, tag: Schema.String }),
  message: AutocompleteDemoMessage
}).make({
  init: () => ({ open: false, tag: "" }),
  update: {
    RequestedOpenSuggestions: ($) => $.evolve({ open: true }),
    RequestedCloseSuggestions: ($) => $.evolve({ open: false }),
    UpdatedTag: ($, { value }) => $.evolve({ tag: value })
  },
  view: (h, model) =>
    h.div.class("grid w-64 gap-3").children(
      Label(h).attr("for", "autocomplete-tag").children("Commit type"),
      Autocomplete(h, {
        props: { open: model.open, value: model.tag, items: tags, id: "autocomplete-tag" },
        onEmit: {
          RequestedOpen: () => AutocompleteDemoMessage.RequestedOpenSuggestions(),
          RequestedClose: () => AutocompleteDemoMessage.RequestedCloseSuggestions(),
          Updated: ({ value }) => AutocompleteDemoMessage.UpdatedTag({ value }),
          Highlighted: () => undefined,
          Settled: () => undefined
        },
        view: (autocomplete) =>
          h.div(
            AutocompleteInput(h, autocomplete, { showClear: true }).attr("placeholder", "e.g. feature"),
            AutocompleteContent(h, autocomplete).children(
              autocomplete.items.map((item) => AutocompleteItem(h, autocomplete, { value: item.value }).children(item.label)),
              AutocompleteEmpty(h, autocomplete).children(autocomplete.listEmpty ? "No suggestions, but any text works." : "")
            )
          )
      }),
      h.p.class("text-muted-foreground text-xs").children(`In the Model: "${model.tag}"`)
    )
})
