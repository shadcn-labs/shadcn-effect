import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Toaster, toast, ToastProvider } from "@/registry/new-york/ui/sonner"

const Kind = Schema.Literals(["default", "success", "info", "warning", "error", "loading"])

const ToastButtonsMessage = UiSchema.TaggedEnum({ ClickedKind: { kind: Kind } })

const titles = {
  default: "Event has been created",
  success: "Event has been created",
  info: "Be at the area 10 minutes before the event time",
  warning: "Event start time cannot be earlier than 8am",
  error: "Event has not been created",
  loading: "Creating event…"
} as const

const ToastButtons = Html.component({
  name: "ToastButtons",
  model: Schema.Struct({ shown: Schema.Number }),
  message: ToastButtonsMessage
}).make({
  init: () => ({ shown: 0 }),
  update: {
    ClickedKind: ($, { kind }) => {
      const data = { id: `${kind}-${$.model.shown}`, title: titles[kind] }
      const request = kind === "default" ? toast(data) : toast[kind](kind === "loading" ? { ...data, timeout: 4000 } : data)
      return $.evolve({ shown: (shown) => shown + 1 }).send(ToastProvider, request)
    }
  },
  view: (h) =>
    h.div.class("flex flex-wrap justify-center gap-2").children(
      Kind.literals.map((kind) =>
        Button(h, { variant: "outline", class: "capitalize", onPress: ToastButtonsMessage.ClickedKind({ kind }) })
          .key(kind)
          .children(kind)
      )
    )
})

export const SonnerTypes = Html.component({
  name: "SonnerTypes",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    ToastProvider(h, {
      view: (toastProvider) => h.div(ToastButtons(h, {}), Toaster(h, toastProvider, { closeButton: true }))
    })
})
