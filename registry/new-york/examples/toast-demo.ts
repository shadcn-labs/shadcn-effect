import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Toaster, toast, ToastProvider } from "@/registry/new-york/ui/sonner"

const EventFormMessage = UiSchema.TaggedEnum({ ClickedShowToast: {} })

// A component below the provider sends it toasts.
const EventForm = Html.component({
  name: "EventForm",
  model: Schema.Struct({ shown: Schema.Number }),
  message: EventFormMessage
}).make({
  init: () => ({ shown: 0 }),
  update: {
    ClickedShowToast: ($) =>
      $.evolve({ shown: (shown) => shown + 1 }).send(
        ToastProvider,
        toast({
          id: `event-${$.model.shown}`,
          title: "Event has been created",
          description: "Sunday, December 03, 2023 at 9:00 AM"
        })
      )
  },
  view: (h) => Button(h, { variant: "outline", onPress: EventFormMessage.ClickedShowToast() }).children("Show Toast")
})

const ToastDemoMessage = UiSchema.TaggedEnum({ ClickedUndo: { id: Schema.String } })

// The Toaster closes a toast when its action is pressed; the action's message
// tells this component which toast it was.
export const ToastDemo = Html.component({
  name: "ToastDemo",
  model: Schema.Struct({ undone: Schema.Array(Schema.String) }),
  message: ToastDemoMessage
}).make({
  init: () => ({ undone: [] }),
  update: {
    ClickedUndo: ($, { id }) => $.evolve({ undone: (undone) => [...undone, id] })
  },
  view: (h) =>
    ToastProvider(h, {
      view: (toastProvider) =>
        h.div(
          EventForm(h, {}),
          Toaster(h, toastProvider, {
            action: (item) => ({ label: "Undo", onPress: ToastDemoMessage.ClickedUndo({ id: item.id }) })
          })
        )
    })
})
