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
    value: "billing",
    trigger: "How does billing work?",
    content: [
      "We offer monthly and annual subscription plans. Billing is charged at the beginning of each cycle, and you can cancel anytime. All plans include automatic backups, 24/7 support, and unlimited team members. There are no hidden fees or setup costs."
    ]
  },
  {
    value: "security",
    trigger: "Is my data secure?",
    content: [
      "Yes. We use end-to-end encryption, SOC 2 Type II compliance, and regular third-party security audits. All data is encrypted at rest and in transit using industry-standard protocols. We also offer optional two-factor authentication and single sign-on for enterprise customers."
    ]
  },
  {
    value: "integration",
    trigger: "What integrations do you support?",
    content: [
      "We integrate with 500+ popular tools including Slack, Zapier, Salesforce, HubSpot, and more. You can also build custom integrations using our REST API and webhooks.",
      "Our API documentation includes code examples in 10+ programming languages."
    ]
  }
]

const AccordionBordersMessage = UiSchema.TaggedEnum({
  ToggledQuestions: { open: Schema.Array(Schema.String) }
})

export const AccordionBorders = Html.component({
  name: "AccordionBorders",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: AccordionBordersMessage
}).make({
  init: () => ({ open: ["billing"] }),
  update: {
    ToggledQuestions: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Accordion(h, {
      props: { value: model.open },
      onEmit: { Toggled: ({ value }) => AccordionBordersMessage.ToggledQuestions({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { class: "mx-auto flex w-full max-w-lg flex-col gap-2" }).children(
          items.map((entry) =>
            AccordionItem(h, {
              key: entry.value,
              props: { value: entry.value },
              view: (item) =>
                AccordionItemRoot(h, item, { class: "rounded-lg border last:border-b" }).children(
                  AccordionTrigger(h, item, { class: "px-4" }).children(entry.trigger),
                  AccordionContent(h, item, { class: "text-muted-foreground flex flex-col gap-4 px-4" })?.children(
                    entry.content.map((paragraph, index) => h.p.key(String(index)).children(paragraph))
                  )
                )
            })
          )
        )
    })
})
