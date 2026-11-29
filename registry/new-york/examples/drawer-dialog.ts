import { UiSchema } from "@effect/ui"
import { Html, HtmlSubscription } from "@effect/ui/html"
import { Schema } from "effect"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from "@/registry/new-york/ui/drawer"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"

const DrawerDialogMessage = UiSchema.TaggedEnum({
  ChangedDesktop: { desktop: Schema.Boolean },
  RequestedOpenProfile: {},
  RequestedCloseProfile: {},
  UpdatedEmail: { value: Schema.String },
  UpdatedUsername: { value: Schema.String },
  ClickedSave: {}
})

type DrawerDialogMessage = typeof DrawerDialogMessage.Type

const DrawerDialogModel = Schema.Struct({
  desktop: Schema.Boolean,
  open: Schema.Boolean,
  email: Schema.String,
  username: Schema.String
})

const profileForm = (
  h: Html.H<DrawerDialogMessage>,
  model: typeof DrawerDialogModel.Type,
  options: { readonly class?: string } = {}
) =>
  h.div.class(cn("grid items-start gap-6", options.class)).children(
    h.div.class("grid gap-3").children(
      Label(h).attr("for", "drawer-dialog-email").children("Email"),
      Input(h, {
        props: { value: model.email },
        onUpdate: ({ value }) => DrawerDialogMessage.UpdatedEmail({ value })
      }).attrs({ type: "email", id: "drawer-dialog-email" })
    ),
    h.div.class("grid gap-3").children(
      Label(h).attr("for", "drawer-dialog-username").children("Username"),
      Input(h, {
        props: { value: model.username },
        onUpdate: ({ value }) => DrawerDialogMessage.UpdatedUsername({ value })
      }).attr("id", "drawer-dialog-username")
    ),
    Button(h, { onPress: DrawerDialogMessage.ClickedSave() }).children("Save changes")
  )

export const DrawerDialog = Html.component({
  name: "DrawerDialog",
  model: DrawerDialogModel,
  message: DrawerDialogMessage
}).make({
  init: () => ({ desktop: true, open: false, email: "shadcn@example.com", username: "@shadcn" }),
  update: {
    ChangedDesktop: ($, { desktop }) => $.evolve({ desktop }),
    RequestedOpenProfile: ($) => $.evolve({ open: true }),
    RequestedCloseProfile: ($) => $.evolve({ open: false }),
    UpdatedEmail: ($, { value }) => $.evolve({ email: value }),
    UpdatedUsername: ($, { value }) => $.evolve({ username: value }),
    ClickedSave: ($) => $.evolve({ open: false })
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery("(min-width: 768px)", (desktop) => DrawerDialogMessage.ChangedDesktop({ desktop }))
  ],
  view: (h, model) =>
    model.desktop
      ? Dialog(h, {
        props: { open: model.open },
        onEmit: {
          RequestedOpen: () => DrawerDialogMessage.RequestedOpenProfile(),
          RequestedClose: () => DrawerDialogMessage.RequestedCloseProfile(),
          Settled: () => undefined
        },
        view: (dialog) =>
          h.div(
            Button(h, { variant: "outline", element: DialogTrigger(h, dialog) }).children("Edit Profile"),
            DialogContent(h, dialog, { class: "sm:max-w-[425px]" }).children(
              DialogHeader(h).children(
                DialogTitle(h, dialog).children("Edit profile"),
                DialogDescription(h, dialog).children(
                  "Make changes to your profile here. Click save when you're done."
                )
              ),
              profileForm(h, model)
            )
          )
      })
      : Drawer(h, {
        props: { open: model.open },
        onEmit: {
          RequestedOpen: () => DrawerDialogMessage.RequestedOpenProfile(),
          RequestedClose: () => DrawerDialogMessage.RequestedCloseProfile(),
          Settled: () => undefined,
          Snapped: () => undefined
        },
        view: (drawer) =>
          h.div(
            Button(h, { variant: "outline", element: DrawerTrigger(h, drawer) }).children("Edit Profile"),
            DrawerContent(h, drawer).children(
              DrawerHeader(h, { class: "text-left" }).children(
                DrawerTitle(h, drawer).children("Edit profile"),
                DrawerDescription(h, drawer).children(
                  "Make changes to your profile here. Click save when you're done."
                )
              ),
              profileForm(h, model, { class: "px-4" }),
              DrawerFooter(h, { class: "pt-2" }).children(
                Button(h, { variant: "outline", element: DrawerClose(h, drawer) }).children("Cancel")
              )
            )
          )
      })
})
