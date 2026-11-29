import { Command, Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { DEFAULT_CONFIG, parseConfig } from "@/registry/design/config"
import { ApplyDesign, DesignConfigSchema, readSavedConfig } from "#site/design/design"

const DesignProviderMessage = UiSchema.TaggedEnum({
  RequestedDesign: { config: DesignConfigSchema }
})

/**
 * Owns the design configuration the whole site shows: every page below it
 * reads it as `h.reads.design`, and the Create page, the Themes page and the
 * header send `RequestedDesign` to change it. A change is applied to
 * `<html>` (style class, theme variables, fonts, icon library) and kept in
 * localStorage.
 *
 * The server renders the default configuration. `DesignLoader` brings back
 * the saved one after hydration, and `index.html` applies its CSS before the
 * first paint, so the page doesn't flash.
 */
export const DesignProvider = Html.component({
  name: "DesignProvider",
  model: Schema.Struct({ config: DesignConfigSchema }),
  message: DesignProviderMessage,
  shares: {
    value: ({ model }) => model.config,
    schema: DesignConfigSchema,
    receives: ["RequestedDesign"]
  },
  restore: false
}).make({
  init: () => ({ config: DEFAULT_CONFIG }),
  update: {
    RequestedDesign: ($, { config }) => $.evolve({ config }).run(ApplyDesign.make({ config }).pipe(Command.asNoop))
  }
})

const ReadSavedDesign = Mount.make("ReadSavedDesign", {}, () =>
  Effect.sync(() => {
    const saved = readSavedConfig()
    return saved !== null && typeof saved === "object"
      ? parseConfig(Object.fromEntries(Object.entries(saved).map(([key, value]) => [key, String(value)])))
      : null
  }))

const DesignLoaderMessage = UiSchema.TaggedEnum({
  CompletedReadSavedDesign: { config: Schema.NullOr(DesignConfigSchema) }
})

/** Reads the configuration kept from the last visit once mounted, and hands it to the `DesignProvider`. */
export const DesignLoader = Html.component({
  name: "DesignLoader",
  model: Schema.Struct({}),
  message: DesignLoaderMessage,
  reads: { design: DesignProvider }
}).make({
  init: () => ({}),
  update: {
    CompletedReadSavedDesign: ($, { config }) =>
      config === null ? $.model : $.send(DesignProvider, DesignProviderMessage.RequestedDesign({ config }))
  },
  view: (h) =>
    h.span
      .attr("hidden", "")
      .onMount(ReadSavedDesign().pipe(Mount.map((config) => DesignLoaderMessage.CompletedReadSavedDesign({ config }))))
})

/** The message that asks the `DesignProvider` for a configuration: `$.send(DesignProvider, requestDesign(config))`. */
export const requestDesign = (config: typeof DesignConfigSchema.Type) => DesignProviderMessage.RequestedDesign({ config })
