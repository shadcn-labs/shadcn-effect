import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionItemRoot,
  AccordionRoot,
  AccordionTrigger
} from "@/registry/new-york/ui/accordion"

const items = [
  {
    value: "item-1",
    trigger: "Can I access my account history?",
    content:
      "Yes, you can view your complete account history including all transactions, plan changes, and support tickets in the Account History section of your dashboard.",
    disabled: false
  },
  {
    value: "item-2",
    trigger: "Premium feature information",
    content:
      "This section contains information about premium features. Upgrade your plan to access this content.",
    disabled: true
  },
  {
    value: "item-3",
    trigger: "How do I update my email address?",
    content:
      "You can update your email address in your account settings. You'll receive a verification email at your new address to confirm the change.",
    disabled: false
  }
]

const AccordionDisabledMessage = UiSchema.TaggedEnum({
  ToggledQuestions: { open: Schema.Array(Schema.String) }
})

export const AccordionDisabled = Html.component({
  name: "AccordionDisabled",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: AccordionDisabledMessage
}).make({
  init: () => ({ open: [] }),
  update: {
    ToggledQuestions: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Accordion(h, {
      props: { value: model.open },
      onEmit: { Toggled: ({ value }) => AccordionDisabledMessage.ToggledQuestions({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { class: "mx-auto w-full max-w-lg overflow-hidden rounded-lg border" }).children(
          items.map((entry) =>
            AccordionItem(h, {
              key: entry.value,
              props: { value: entry.value, disabled: entry.disabled },
              view: (item) =>
                AccordionItemRoot(h, item, { class: "data-[open]:bg-muted/50 p-1" }).children(
                  AccordionTrigger(h, item, { class: "px-4" }).children(entry.trigger),
                  AccordionContent(h, item, { class: "px-4" })?.children(entry.content)
                )
            })
          )
        )
    })
})
