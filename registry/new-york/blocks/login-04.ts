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

const passwordField = <Msg>(h: Html.H<Msg>, forgot = "ml-auto text-sm underline-offset-4 hover:underline") =>
  Field(h).children(
    h.div.class("flex items-center").children(
      FieldLabel(h).attr("for", "password").children("Password"),
      link(h, "Forgot your password?", forgot)
    ),
    TextInput(h, { id: "password", type: "password" })
  )

const terms = <Msg>(h: Html.H<Msg>) =>
  FieldDescription(h, { class: "px-6 text-center" }).children(
    "By clicking continue, you agree to our ",
    link(h, "Terms of Service"),
    " and ",
    link(h, "Privacy Policy"),
    "."
  )

/** A login page with form and image. */
export const Login04 = Html.component({
  name: "Login04",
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
                    h.h1.class("text-2xl font-bold").children("Welcome back"),
                    h.p.class("text-muted-foreground text-balance").children("Login to your Acme Inc account")
                  ),
                  emailField(h),
                  passwordField(h, "ml-auto text-sm underline-offset-2 hover:underline"),
                  Field(h).children(Button(h).attr("type", "submit").children("Login")),
                  FieldSeparator(h, { content: "Or continue with", class: "*:data-[slot=field-separator-content]:bg-card" }),
                  Field(h, { class: "grid grid-cols-3 gap-4" }).children(
                    Button(h, { variant: "outline" }).attr("type", "button").children(AppleLogo(h), h.span.class("sr-only").children("Login with Apple")),
                    Button(h, { variant: "outline" }).attr("type", "button").children(GoogleLogo(h), h.span.class("sr-only").children("Login with Google")),
                    Button(h, { variant: "outline" }).attr("type", "button").children(MetaLogo(h), h.span.class("sr-only").children("Login with Meta"))
                  ),
                  FieldDescription(h, { class: "text-center" }).children("Don't have an account? ", link(h, "Sign up"))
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
