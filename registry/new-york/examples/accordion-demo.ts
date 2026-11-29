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
    trigger: "Product Information",
    content: [
      "Our flagship product combines cutting-edge technology with sleek design. Built with premium materials, it offers unparalleled performance and reliability.",
      "Key features include advanced processing capabilities, and an intuitive user interface designed for both beginners and experts."
    ]
  },
  {
    value: "item-2",
    trigger: "Shipping Details",
    content: [
      "We offer worldwide shipping through trusted courier partners. Standard delivery takes 3-5 business days, while express shipping ensures delivery within 1-2 business days.",
      "All orders are carefully packaged and fully insured. Track your shipment in real-time through our dedicated tracking portal."
    ]
  },
  {
    value: "item-3",
    trigger: "Return Policy",
    content: [
      "We stand behind our products with a comprehensive 30-day return policy. If you're not completely satisfied, simply return the item in its original condition.",
      "Our hassle-free return process includes free return shipping and full refunds processed within 48 hours of receiving the returned item."
    ]
  }
]

const AccordionDemoMessage = UiSchema.TaggedEnum({
  ToggledSections: { open: Schema.Array(Schema.String) }
})

export const AccordionDemo = Html.component({
  name: "AccordionDemo",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: AccordionDemoMessage
}).make({
  init: () => ({ open: ["item-1"] }),
  update: {
    ToggledSections: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Accordion(h, {
      props: { value: model.open },
      onEmit: { Toggled: ({ value }) => AccordionDemoMessage.ToggledSections({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { class: "w-full" }).children(
          items.map((entry) =>
            AccordionItem(h, {
              key: entry.value,
              props: { value: entry.value },
              view: (item) =>
                AccordionItemRoot(h, item).children(
                  AccordionTrigger(h, item).children(entry.trigger),
                  AccordionContent(h, item, { class: "flex flex-col gap-4 text-balance" })?.children(
                    entry.content.map((paragraph, index) => h.p.key(String(index)).children(paragraph))
                  )
                )
            })
          )
        )
    })
})
