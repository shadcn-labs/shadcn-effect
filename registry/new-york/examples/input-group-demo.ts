import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea
} from "@/registry/new-york/ui/input-group"
import { Separator } from "@/registry/new-york/ui/separator"
import { ArrowUpIcon, CheckIcon, InfoIcon, SearchIcon } from "@/registry/new-york/lib/icons"

const InputGroupDemoMessage = UiSchema.TaggedEnum({
  UpdatedField: { field: Schema.String, value: Schema.String },
  ClickedSend: {}
})

export const InputGroupDemo = Html.component({
  name: "InputGroupDemo",
  model: Schema.Struct({ values: Schema.Record(Schema.String, Schema.String), sent: Schema.Number }),
  message: InputGroupDemoMessage
}).make({
  init: () => ({ values: { username: "shadcn" }, sent: 0 }),
  update: {
    UpdatedField: ($, { field, value }) => $.evolve({ values: (values) => ({ ...values, [field]: value }) }),
    ClickedSend: ($) => $.evolve({ sent: (sent) => sent + 1, values: (values) => ({ ...values, message: "" }) })
  },
  view: (h, model) => {
    const field = (name: string) => ({
      props: { value: model.values[name] ?? "" },
      onUpdate: ({ value }: { readonly value: string }) => InputGroupDemoMessage.UpdatedField({ field: name, value })
    })
    return h.div.class("grid w-full max-w-sm gap-6").children(
      InputGroup(h).children(
        InputGroupInput(h, field("search")).attrs({ placeholder: "Search...", "aria-label": "Search" }),
        InputGroupAddon(h).children(Icon(h, SearchIcon)),
        InputGroupAddon(h, { align: "inline-end" }).children("12 results")
      ),
      InputGroup(h).children(
        InputGroupInput(h, { ...field("url"), class: "!pl-1" }).attrs({ placeholder: "example.com", "aria-label": "Website" }),
        InputGroupAddon(h).children(InputGroupText(h).children("https://")),
        InputGroupAddon(h, { align: "inline-end" }).children(
          InputGroupButton(h, { size: "icon-xs", class: "rounded-full" }).attr("aria-label", "Info").children(Icon(h, InfoIcon))
        )
      ),
      InputGroup(h).children(
        InputGroupTextarea(h, field("message")).attrs({ placeholder: "Ask, Search or Chat...", "aria-label": "Message" }),
        InputGroupAddon(h, { align: "block-end" }).children(
          InputGroupText(h, { class: "ml-auto" }).children(model.sent === 0 ? "52% used" : `${model.sent} sent`),
          Separator(h, { orientation: "vertical", class: "!h-4" }),
          InputGroupButton(h, {
            variant: "default",
            size: "icon-xs",
            class: "rounded-full",
            props: { disabled: (model.values["message"] ?? "") === "" },
            onPress: InputGroupDemoMessage.ClickedSend()
          })
            .attr("aria-label", "Send")
            .children(Icon(h, ArrowUpIcon))
        )
      ),
      InputGroup(h).children(
        InputGroupInput(h, field("username")).attrs({ placeholder: "@shadcn", "aria-label": "Username" }),
        InputGroupAddon(h, { align: "inline-end" }).children(
          h.div.class("bg-primary text-primary-foreground flex size-4 items-center justify-center rounded-full").children(
            Icon(h, CheckIcon, { class: "size-3" })
          )
        )
      )
    )
  }
})
