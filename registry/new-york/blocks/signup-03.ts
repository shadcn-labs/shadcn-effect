import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/registry/new-york/ui/field"
import { AcmeLogo, TextInput } from "./shared/auth"

const link = <Msg>(h: Html.H<Msg>, text: string, cls = "") => h.a.class(cls).attr("href", "#").children(text)

const emailField = <Msg>(h: Html.H<Msg>, inputClass?: string, description?: string) =>
  Field(h).children(
    FieldLabel(h).attr("for", "email").children("Email"),
    TextInput(h, { id: "email", type: "email", placeholder: "m@example.com", class: inputClass }),
    description === undefined ? null : FieldDescription(h).children(description)
  )

const terms = <Msg>(h: Html.H<Msg>) =>
  FieldDescription(h, { class: "px-6 text-center" }).children(
    "By clicking continue, you agree to our ",
    link(h, "Terms of Service"),
    " and ",
    link(h, "Privacy Policy"),
    "."
  )

const brandLink = <Msg>(h: Html.H<Msg>, cls: string) =>
  h.a.class(cls).attr("href", "#").children(AcmeLogo(h), "Acme Inc.")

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

const passwordPair = <Msg>(h: Html.H<Msg>) =>
  Field(h).children(
    Field(h, { class: "grid grid-cols-2 gap-4" }).children(
      secretField(h, "password", "Password"),
      secretField(h, "confirm-password", "Confirm Password")
    ),
    FieldDescription(h).children("Must be at least 8 characters long.")
  )

/** A signup page with a muted background color. */
export const Signup03 = Html.component({
  name: "Signup03",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10").children(
      h.div.class("flex w-full max-w-sm flex-col gap-6").children(
        brandLink(h, "flex items-center gap-2 self-center font-medium"),
        h.div.class("flex flex-col gap-6").children(
          Card(h).children(
            CardHeader(h, { class: "text-center" }).children(
              CardTitle(h, { class: "text-xl" }).children("Create your account"),
              CardDescription(h).children("Enter your email below to create your account")
            ),
            CardContent(h).children(
              h.form.children(
                FieldGroup(h).children(
                  nameField(h),
                  emailField(h),
                  passwordPair(h),
                  Field(h).children(
                    Button(h).attr("type", "submit").children("Create Account"),
                    FieldDescription(h, { class: "text-center" }).children("Already have an account? ", link(h, "Sign in"))
                  )
                )
              )
            )
          ),
          terms(h)
        )
      )
    )
})
