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

const nameField = <Msg>(h: Html.H<Msg>, inputClass?: string) =>
  Field(h).children(
    FieldLabel(h).attr("for", "name").children("Full Name"),
    TextInput(h, { id: "name", placeholder: "John Doe", class: inputClass })
  )

const secretField = <Msg>(h: Html.H<Msg>, id: string, label: string, inputClass?: string, description?: string) =>
  Field(h).children(
    FieldLabel(h).attr("for", id).children(label),
    TextInput(h, { id, type: "password", class: inputClass }),
    description === undefined ? null : FieldDescription(h).children(description)
  )

/** A simple signup form. */
export const Signup01 = Html.component({
  name: "Signup01",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex min-h-svh w-full items-center justify-center p-6 md:p-10").children(
      h.div.class("w-full max-w-sm").children(
        Card(h).children(
          CardHeader(h).children(
            CardTitle(h).children("Create an account"),
            CardDescription(h).children("Enter your information below to create your account")
          ),
          CardContent(h).children(
            h.form.children(
              FieldGroup(h).children(
                nameField(h),
                emailField(h, undefined, "We'll use this to contact you. We will not share your email with anyone else."),
                secretField(h, "password", "Password", undefined, "Must be at least 8 characters long."),
                secretField(h, "confirm-password", "Confirm Password", undefined, "Please confirm your password."),
                FieldGroup(h).children(
                  Field(h).children(
                    Button(h).attr("type", "submit").children("Create Account"),
                    Button(h, { variant: "outline" }).attr("type", "button").children("Sign up with Google"),
                    FieldDescription(h, { class: "px-6 text-center" }).children("Already have an account? ", link(h, "Sign in"))
                  )
                )
              )
            )
          )
        )
      )
    )
})
