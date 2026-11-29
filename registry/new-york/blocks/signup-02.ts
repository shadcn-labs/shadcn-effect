import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/registry/new-york/ui/field"
import { AcmeLogo, GithubLogo, PlaceholderImage, TextInput } from "./shared/auth"

const link = <Msg>(h: Html.H<Msg>, text: string, cls = "") => h.a.class(cls).attr("href", "#").children(text)

const emailField = <Msg>(h: Html.H<Msg>, inputClass?: string, description?: string) =>
  Field(h).children(
    FieldLabel(h).attr("for", "email").children("Email"),
    TextInput(h, { id: "email", type: "email", placeholder: "m@example.com", class: inputClass }),
    description === undefined ? null : FieldDescription(h).children(description)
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

/** A two column signup page with a cover image. */
export const Signup02 = Html.component({
  name: "Signup02",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("grid min-h-svh lg:grid-cols-2").children(
      h.div.class("flex flex-col gap-4 p-6 md:p-10").children(
        h.div.class("flex justify-center gap-2 md:justify-start").children(brandLink(h, "flex items-center gap-2 font-medium")),
        h.div.class("flex flex-1 items-center justify-center").children(
          h.div.class("w-full max-w-xs").children(
            h.form.class("flex flex-col gap-6").children(
              FieldGroup(h).children(
                h.div.class("flex flex-col items-center gap-1 text-center").children(
                  h.h1.class("text-2xl font-bold").children("Create your account"),
                  h.p.class("text-muted-foreground text-sm text-balance").children("Fill in the form below to create your account")
                ),
                nameField(h, "bg-background"),
                emailField(h, "bg-background", "We'll use this to contact you. We will not share your email with anyone else."),
                secretField(h, "password", "Password", "bg-background", "Must be at least 8 characters long."),
                secretField(h, "confirm-password", "Confirm Password", "bg-background", "Please confirm your password."),
                Field(h).children(Button(h).attr("type", "submit").children("Create Account")),
                FieldSeparator(h, { content: "Or continue with" }),
                Field(h).children(
                  Button(h, { variant: "outline" }).attr("type", "button").children(GithubLogo(h), "Sign up with GitHub"),
                  FieldDescription(h, { class: "px-6 text-center" }).children("Already have an account? ", link(h, "Sign in"))
                )
              )
            )
          )
        )
      ),
      h.div.class("bg-muted relative hidden lg:block").children(PlaceholderImage(h))
    )
})
