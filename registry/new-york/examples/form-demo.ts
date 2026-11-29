import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field as FieldPrimitive } from "@effect/ui-kit"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/registry/new-york/ui/field"
import { Form, FormRoot } from "@/registry/new-york/ui/form"
import { Input } from "@/registry/new-york/ui/input"

const FormDemoMessage = UiSchema.TaggedEnum({
  UpdatedUsername: { value: Schema.String },
  UpdatedEmail: { value: Schema.String },
  SubmittedProfile: {}
})

const usernameError = (username: string) =>
  username.length < 2 ? "Username must be at least 2 characters." : username.length > 30 ? "Username must be at most 30 characters." : undefined

const emailError = (email: string) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? undefined : "Enter a valid email address.")

/**
 * Errors show once the user has submitted. The kit's `Form` then focuses the
 * first invalid control.
 */
export const FormDemo = Html.component({
  name: "FormDemo",
  model: Schema.Struct({
    username: Schema.String,
    email: Schema.String,
    submitted: Schema.Boolean,
    saved: Schema.NullOr(Schema.String)
  }),
  message: FormDemoMessage
}).make({
  init: () => ({ username: "", email: "", submitted: false, saved: null }),
  update: {
    UpdatedUsername: ($, { value }) => $.evolve({ username: value, saved: null }),
    UpdatedEmail: ($, { value }) => $.evolve({ email: value, saved: null }),
    SubmittedProfile: ($) =>
      usernameError($.model.username) === undefined && emailError($.model.email) === undefined
        ? $.evolve({ submitted: false, saved: $.model.username })
        : $.evolve({ submitted: true })
  },
  view: (h, model) => {
    const errors = {
      username: model.submitted ? usernameError(model.username) : undefined,
      email: model.submitted ? emailError(model.email) : undefined
    }
    return Form(h, {
      onEmit: { Submitted: () => FormDemoMessage.SubmittedProfile() },
      view: (form) =>
        FormRoot(h, form, { class: "w-full max-w-sm" }).children(
          FieldGroup(h).children(
            FieldPrimitive(h, {
              key: "username",
              props: { invalid: errors.username !== undefined, described: true },
              view: (field) =>
                Field(h, { field }).children(
                  FieldLabel(h, { field }).children("Username"),
                  Input(h, {
                    element: field.control(h.input),
                    props: { value: model.username },
                    onUpdate: ({ value }) => FormDemoMessage.UpdatedUsername({ value })
                  }).attrs({ name: "username", placeholder: "shadcn" }),
                  FieldDescription(h, { field }).children("This is your public display name."),
                  FieldError(h, { field })?.children(errors.username ?? "")
                )
            }),
            FieldPrimitive(h, {
              key: "email",
              props: { invalid: errors.email !== undefined },
              view: (field) =>
                Field(h, { field }).children(
                  FieldLabel(h, { field }).children("Email"),
                  Input(h, {
                    element: field.control(h.input),
                    props: { value: model.email },
                    onUpdate: ({ value }) => FormDemoMessage.UpdatedEmail({ value })
                  }).attrs({ name: "email", type: "email", placeholder: "m@example.com" }),
                  FieldError(h, { field })?.children(errors.email ?? "")
                )
            }),
            Field(h, { orientation: "horizontal" }).children(
              Button(h, { props: { type: "submit" } }).children("Submit"),
              model.saved !== null &&
                h.p.class("text-muted-foreground text-sm").attr("role", "status").children(`Saved ${model.saved}.`)
            )
          )
        )
    })
  }
})
