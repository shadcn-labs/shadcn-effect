import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@/registry/new-york/ui/field"
import { AcmeLogo, AppleLogo, GoogleLogo, TextInput } from "./shared/auth"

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

const brandLink = <Msg>(h: Html.H<Msg>, cls: string) =>
  h.a.class(cls).attr("href", "#").children(AcmeLogo(h), "Acme Inc.")

/** A login page with a muted background color. */
export const Login03 = Html.component({
  name: "Login03",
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
              CardTitle(h, { class: "text-xl" }).children("Welcome back"),
              CardDescription(h).children("Login with your Apple or Google account")
            ),
            CardContent(h).children(
              h.form.children(
                FieldGroup(h).children(
                  Field(h).children(
                    Button(h, { variant: "outline" }).attr("type", "button").children(AppleLogo(h), "Login with Apple"),
                    Button(h, { variant: "outline" }).attr("type", "button").children(GoogleLogo(h), "Login with Google")
                  ),
                  FieldSeparator(h, { content: "Or continue with", class: "*:data-[slot=field-separator-content]:bg-card" }),
                  emailField(h),
                  passwordField(h),
                  Field(h).children(
                    Button(h).attr("type", "submit").children("Login"),
                    FieldDescription(h, { class: "text-center" }).children("Don't have an account? ", link(h, "Sign up"))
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
