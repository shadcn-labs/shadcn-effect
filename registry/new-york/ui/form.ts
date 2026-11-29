import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Form } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: emits `Submitted` on every submit, keeps the browser's own checks
 * out of the way (`novalidate`), and once the render after a submit is
 * committed, focuses the first control with `aria-invalid="true"`. Validate
 * in `update`, with `Validation` from `@effect/ui`, and draw each control in a
 * `Field` from `@/registry/new-york/ui/field`.
 */
export { Form }

export type FormParts = Component.Headless.Parts<typeof Form>

/**
 * The `<form>` element. Chain the fields and the submit button on it:
 * `FormRoot(h, form, { class: "flex flex-col gap-6" }).children(FieldGroup(h).children(...), Button(h).attr("type", "submit"))`.
 */
export const FormRoot = <Msg>(h: Html.H<Msg>, form: FormParts, options: { readonly class?: string | undefined } = {}) =>
  form.root(h.form.class(cn(options.class))).attr("data-slot", "form")
