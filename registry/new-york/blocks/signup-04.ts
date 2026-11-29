import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardContent } from "@/registry/new-york/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/registry/new-york/ui/field"
import { AppleLogo, GoogleLogo, MetaLogo, PlaceholderImage, TextInput } from "./shared/auth"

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

/** A signup page with form and image. */
export const Signup04 = Html.component({
  name: "Signup04",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10").children(
      h.div.class("w-full max-w-sm md:max-w-4xl").children(
        h.div.class("flex flex-col gap-6").children(
          Card(h, { class: "overflow-hidden p-0" }).children(
            CardContent(h, { class: "grid p-0 md:grid-cols-2" }).children(
              h.form.class("p-6 md:p-8").children(
                FieldGroup(h).children(
                  h.div.class("flex flex-col items-center gap-2 text-center").children(
                    h.h1.class("text-2xl font-bold").children("Create your account"),
                    h.p.class("text-muted-foreground text-sm text-balance").children("Enter your email below to create your account")
                  ),
                  emailField(h, undefined, "We'll use this to contact you. We will not share your email with anyone else."),
                  passwordPair(h),
                  Field(h).children(Button(h).attr("type", "submit").children("Create Account")),
                  FieldSeparator(h, { content: "Or continue with", class: "*:data-[slot=field-separator-content]:bg-card" }),
                  Field(h, { class: "grid grid-cols-3 gap-4" }).children(
                    Button(h, { variant: "outline" }).attr("type", "button").children(AppleLogo(h), h.span.class("sr-only").children("Sign up with Apple")),
                    Button(h, { variant: "outline" }).attr("type", "button").children(GoogleLogo(h), h.span.class("sr-only").children("Sign up with Google")),
                    Button(h, { variant: "outline" }).attr("type", "button").children(MetaLogo(h), h.span.class("sr-only").children("Sign up with Meta"))
                  ),
                  FieldDescription(h, { class: "text-center" }).children("Already have an account? ", link(h, "Sign in"))
                )
              ),
              h.div.class("bg-muted relative hidden md:block").children(PlaceholderImage(h))
            )
          ),
          terms(h)
        )
      )
    )
})
