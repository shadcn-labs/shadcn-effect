import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"

const items = [
  { value: "profile", label: "Profile" },
  { value: "billing", label: "Billing" },
  { value: "settings", label: "Settings" },
  { value: "shortcuts", label: "Keyboard shortcuts" },
  { value: "team", label: "Team" },
  { value: "invite", label: "Invite users" },
  { value: "new-team", label: "New Team" },
  { value: "github", label: "GitHub" },
  { value: "support", label: "Support" },
  { value: "api", label: "API", disabled: true },
  { value: "logout", label: "Log out" }
]

const inviteItems = [
  { value: "email", label: "Email" },
  { value: "message", label: "Message" },
  { value: "more", label: "More..." }
]

const DropdownMenuDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenAccountMenu: {},
  RequestedCloseAccountMenu: {},
  RequestedOpenInviteMenu: {},
  RequestedCloseInviteMenu: {},
  PickedAccountAction: { value: Schema.String }
})

export const DropdownMenuDemo = Html.component({
  name: "DropdownMenuDemo",
  model: Schema.Struct({ open: Schema.Boolean, invite: Schema.Boolean, picked: Schema.NullOr(Schema.String) }),
  message: DropdownMenuDemoMessage
}).make({
  init: () => ({ open: false, invite: false, picked: null }),
  update: {
    RequestedOpenAccountMenu: ($) => $.evolve({ open: true }),
    RequestedCloseAccountMenu: ($) => $.evolve({ open: false, invite: false }),
    RequestedOpenInviteMenu: ($) => $.evolve({ invite: true }),
    RequestedCloseInviteMenu: ($) => $.evolve({ invite: false }),
    PickedAccountAction: ($, { value }) => $.evolve({ picked: value })
  },
  view: (h, model) =>
    DropdownMenu(h, {
      props: { open: model.open, items, align: "start", sideOffset: 4 },
      onEmit: {
        RequestedOpen: () => DropdownMenuDemoMessage.RequestedOpenAccountMenu(),
        RequestedClose: () => DropdownMenuDemoMessage.RequestedCloseAccountMenu(),
        Picked: ({ value }) => DropdownMenuDemoMessage.PickedAccountAction({ value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div(
          Button(h, { variant: "outline", element: DropdownMenuTrigger(h, menu) }).children("Open"),
          DropdownMenuContent(h, menu, { class: "w-56" }).children(
            DropdownMenuGroup(h, menu, { group: "account" }).children(
              DropdownMenuLabel(h, menu, { group: "account" }).children("My Account"),
              DropdownMenuItem(h, menu, { value: "profile" }).children(
                "Profile",
                DropdownMenuShortcut(h).children("⇧⌘P")
              ),
              DropdownMenuItem(h, menu, { value: "billing" }).children(
                "Billing",
                DropdownMenuShortcut(h).children("⌘B")
              ),
              DropdownMenuItem(h, menu, { value: "settings" }).children(
                "Settings",
                DropdownMenuShortcut(h).children("⌘S")
              ),
              DropdownMenuItem(h, menu, { value: "shortcuts" }).children(
                "Keyboard shortcuts",
                DropdownMenuShortcut(h).children("⌘K")
              )
            ),
            DropdownMenuSeparator(h, menu),
            DropdownMenuGroup(h, menu, { group: "team" }).children(
              DropdownMenuLabel(h, menu, { group: "team", class: "sr-only" }).children("Team"),
              DropdownMenuItem(h, menu, { value: "team" }).children("Team"),
              DropdownMenuSub(h, {
                props: { open: model.invite, items: inviteItems, parentItem: "invite" },
                onEmit: {
                  RequestedOpen: () => DropdownMenuDemoMessage.RequestedOpenInviteMenu(),
                  RequestedClose: () => DropdownMenuDemoMessage.RequestedCloseInviteMenu(),
                  Picked: ({ value }) => DropdownMenuDemoMessage.PickedAccountAction({ value }),
                  Highlighted: () => undefined,
                  RequestedQuery: () => undefined,
                  Settled: () => undefined
                },
                view: (submenu) =>
                  h.div(
                    DropdownMenuSubTrigger(h, menu, submenu, { value: "invite" }).children("Invite users"),
                    DropdownMenuSubContent(h, submenu).children(
                      DropdownMenuItem(h, submenu, { value: "email" }).children("Email"),
                      DropdownMenuItem(h, submenu, { value: "message" }).children("Message"),
                      DropdownMenuSeparator(h, submenu),
                      DropdownMenuItem(h, submenu, { value: "more" }).children("More...")
                    )
                  )
              }),
              DropdownMenuItem(h, menu, { value: "new-team" }).children(
                "New Team",
                DropdownMenuShortcut(h).children("⌘+T")
              )
            ),
            DropdownMenuSeparator(h, menu),
            DropdownMenuItem(h, menu, { value: "github" }).children("GitHub"),
            DropdownMenuItem(h, menu, { value: "support" }).children("Support"),
            DropdownMenuItem(h, menu, { value: "api" }).children("API"),
            DropdownMenuSeparator(h, menu),
            DropdownMenuItem(h, menu, { value: "logout" }).children(
              "Log out",
              DropdownMenuShortcut(h).children("⇧⌘Q")
            )
          )
        )
    })
})
