import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/registry/new-york/ui/card"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"

const CardDemoMessage = UiSchema.TaggedEnum({
  UpdatedEmail: { value: Schema.String },
  UpdatedPassword: { value: Schema.String }
})

export const CardDemo = Html.component({
  name: "CardDemo",
  model: Schema.Struct({ email: Schema.String, password: Schema.String }),
  message: CardDemoMessage
}).make({
  init: () => ({ email: "", password: "" }),
  update: {
    UpdatedEmail: ($, { value }) => $.evolve({ email: value }),
    UpdatedPassword: ($, { value }) => $.evolve({ password: value })
  },
  view: (h, model) =>
    Card(h, { class: "w-full max-w-sm" }).children(
      CardHeader(h).children(
        CardTitle(h).children("Login to your account"),
        CardDescription(h).children("Enter your email below to login to your account"),
        CardAction(h).children(Button(h, { variant: "link" }).children("Sign Up"))
      ),
      CardContent(h).children(
        h.form.children(
          h.div.class("flex flex-col gap-6").children(
            h.div.class("grid gap-2").children(
              Label(h).attr("for", "email").children("Email"),
              Input(h, {
                props: { value: model.email },
                onUpdate: ({ value }) => CardDemoMessage.UpdatedEmail({ value })
              }).attrs({ id: "email", type: "email", placeholder: "m@example.com", required: "" })
            ),
            h.div.class("grid gap-2").children(
              h.div.class("flex items-center").children(
                Label(h).attr("for", "password").children("Password"),
                h.a
                  .class("ml-auto inline-block text-sm underline-offset-4 hover:underline")
                  .attr("href", "#")
                  .children("Forgot your password?")
              ),
              Input(h, {
                props: { value: model.password },
                onUpdate: ({ value }) => CardDemoMessage.UpdatedPassword({ value })
              }).attrs({ id: "password", type: "password", required: "" })
            )
          )
        )
      ),
      CardFooter(h, { class: "flex-col gap-2" }).children(
        Button(h, { class: "w-full", props: { type: "submit" } }).children("Login"),
        Button(h, { variant: "outline", class: "w-full" }).children("Login with Google")
      )
    )
})
