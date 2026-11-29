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

const passwordField = <Msg>(h: Html.H<Msg>, forgot = "ml-auto text-sm underline-offset-4 hover:underline") =>
  Field(h).children(
    h.div.class("flex items-center").children(
      FieldLabel(h).attr("for", "password").children("Password"),
      link(h, "Forgot your password?", forgot)
    ),
    TextInput(h, { id: "password", type: "password" })
  )

const brandLink = <Msg>(h: Html.H<Msg>, cls: string) =>
  h.a.class(cls).attr("href", "#").children(AcmeLogo(h), "Acme Inc.")

/** A two column login page with a cover image. */
export const Login02 = Html.component({
  name: "Login02",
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
                  h.h1.class("text-2xl font-bold").children("Login to your account"),
                  h.p.class("text-muted-foreground text-sm text-balance").children("Enter your email below to login to your account")
                ),
                emailField(h),
                passwordField(h),
                Field(h).children(Button(h).attr("type", "submit").children("Login")),
                FieldSeparator(h, { content: "Or continue with" }),
                Field(h).children(
                  Button(h, { variant: "outline" }).attr("type", "button").children(GithubLogo(h), "Login with GitHub"),
                  FieldDescription(h, { class: "text-center" }).children(
                    "Don't have an account? ",
                    link(h, "Sign up", "underline underline-offset-4")
                  )
                )
              )
            )
          )
        )
      ),
      h.div.class("bg-muted relative hidden lg:block").children(PlaceholderImage(h))
    )
})
