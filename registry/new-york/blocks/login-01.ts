import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/registry/new-york/ui/field"
import { TextInput } from "./shared/auth"

const link = <Msg>(h: Html.H<Msg>, text: string, cls = "") => h.a.class(cls).attr("href", "#").children(text)

const emailField = <Msg>(h: Html.H<Msg>, inputClass?: string, description?: string) =>
  Field(h).children(
    FieldLabel(h).attr("for", "email").children("Email"),
    TextInput(h, { id: "email", type: "email", placeholder: "m@example.com", class: inputClass }),
    description === undefined ? null : FieldDescription(h).children(description)
  )

const passwordField = <Msg>(h: Html.H<Msg>, forgot = "ml-auto text-sm underline-offset-4 hover:underline") =>
  Field(h).children(
    h.div.class("flex items-center").children(
      FieldLabel(h).attr("for", "password").children("Password"),
      link(h, "Forgot your password?", forgot)
    ),
    TextInput(h, { id: "password", type: "password" })
  )

/** A simple login form. */
export const Login01 = Html.component({
  name: "Login01",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex min-h-svh w-full items-center justify-center p-6 md:p-10").children(
      h.div.class("w-full max-w-sm").children(
        h.div.class("flex flex-col gap-6").children(
          Card(h).children(
            CardHeader(h).children(
              CardTitle(h).children("Login to your account"),
              CardDescription(h).children("Enter your email below to login to your account")
            ),
            CardContent(h).children(
              h.form.children(
                FieldGroup(h).children(
                  emailField(h),
                  passwordField(h, "ml-auto inline-block text-sm underline-offset-4 hover:underline"),
                  Field(h).children(
                    Button(h).attr("type", "submit").children("Login"),
                    Button(h, { variant: "outline" }).attr("type", "button").children("Login with Google"),
                    FieldDescription(h, { class: "text-center" }).children("Don't have an account? ", link(h, "Sign up"))
                  )
                )
              )
            )
          )
        )
      )
    )
})
