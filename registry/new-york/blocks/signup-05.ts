import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/registry/new-york/ui/field"
import { AcmeLogo, AppleLogo, GoogleLogo, TextInput } from "./shared/auth"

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

/** A simple signup form with social providers. */
export const Signup05 = Html.component({
  name: "Signup05",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10").children(
      h.div.class("w-full max-w-sm").children(
        h.div.class("flex flex-col gap-6").children(
          h.form.children(
            FieldGroup(h).children(
              h.div.class("flex flex-col items-center gap-2 text-center").children(
                h.a.class("flex flex-col items-center gap-2 font-medium").attr("href", "#").children(
                  AcmeLogo(h, { class: "size-8 bg-transparent text-foreground [&_svg]:size-6" }),
                  h.span.class("sr-only").children("Acme Inc.")
                ),
                h.h1.class("text-xl font-bold").children("Welcome to Acme Inc."),
                FieldDescription(h).children("Already have an account? ", link(h, "Sign in"))
              ),
              emailField(h),
              Field(h).children(Button(h).attr("type", "submit").children("Create Account")),
              FieldSeparator(h, { content: "Or" }),
              Field(h, { class: "grid gap-4 sm:grid-cols-2" }).children(
                Button(h, { variant: "outline" }).attr("type", "button").children(AppleLogo(h), "Continue with Apple"),
                Button(h, { variant: "outline" }).attr("type", "button").children(GoogleLogo(h), "Continue with Google")
              )
            )
          ),
          terms(h)
        )
      )
    )
})
