import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, Settings2Icon, BellIcon, MenuIcon, HouseIcon, PaintbrushIcon, MessageCircleIcon, GlobeIcon, KeyboardIcon, LinkIcon, LockIcon, VideoIcon } from "@/registry/new-york/lib/icons"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/registry/new-york/ui/breadcrumb"
import { Button } from "@/registry/new-york/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/registry/new-york/ui/dialog"
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarWrapper } from "@/registry/new-york/ui/sidebar"

const silent = () => undefined

const settingsNav = [
  { name: "Notifications", icon: BellIcon },
  { name: "Navigation", icon: MenuIcon },
  { name: "Home", icon: HouseIcon },
  { name: "Appearance", icon: PaintbrushIcon },
  { name: "Messages & media", icon: MessageCircleIcon },
  { name: "Language & region", icon: GlobeIcon },
  { name: "Accessibility", icon: KeyboardIcon },
  { name: "Mark as read", icon: CheckIcon },
  { name: "Audio & video", icon: VideoIcon },
  { name: "Connected accounts", icon: LinkIcon },
  { name: "Privacy & visibility", icon: LockIcon },
  { name: "Advanced", icon: Settings2Icon }
]

const Sidebar13Message = UiSchema.TaggedEnum({ RequestedOpen: {}, RequestedClose: {}, PickedSection: { name: Schema.String } })

/** A sidebar in a dialog. */
export const Sidebar13 = Html.component({
  name: "Sidebar13",
  model: Schema.Struct({ open: Schema.Boolean, active: Schema.String }),
  message: Sidebar13Message
}).make({
  init: () => ({ open: true, active: "Messages & media" }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: true }),
    RequestedClose: ($) => $.evolve({ open: false }),
    PickedSection: ($, { name }) => $.evolve({ active: name })
  },
  view: (h, model) =>
    h.div.class("flex h-svh items-center justify-center").children(
      Dialog(h, {
        props: { open: model.open },
        onEmit: { RequestedOpen: () => Sidebar13Message.RequestedOpen(), RequestedClose: () => Sidebar13Message.RequestedClose(), Settled: silent },
        view: (dialog) =>
          h.div.children(
            Button(h, { size: "sm", element: DialogTrigger(h, dialog) }).children("Open Dialog"),
            DialogContent(h, dialog, { class: "overflow-hidden p-0 md:max-h-[500px] md:max-w-[700px] lg:max-w-[800px]" }).children(
              DialogTitle(h, dialog, { class: "sr-only" }).children("Settings"),
              DialogDescription(h, dialog, { class: "sr-only" }).children("Customize your settings here."),
              SidebarProvider(h, {
                props: {},
                onEmit: { Changed: silent },
                view: (sidebar) =>
                  SidebarWrapper(h, sidebar, { class: "min-h-0 items-start" }).children(
                    Sidebar(h, sidebar, { collapsible: "none", class: "hidden md:flex" }).children(
                      SidebarContent(h).children(
                        SidebarGroup(h).children(
                          SidebarGroupContent(h).children(
                            SidebarMenu(h).children(
                              settingsNav.map((item) =>
                                SidebarMenuItem(h).key(item.name).children(
                                  SidebarMenuButton(h, { isActive: item.name === model.active })
                                    .on("click", () => Sidebar13Message.PickedSection({ name: item.name }))
                                    .children(Icon(h, item.icon), h.span(item.name))
                                )
                              )
                            )
                          )
                        )
                      )
                    ),
                    h.main.class("flex h-[480px] flex-1 flex-col overflow-hidden").children(
                      h.header.class("flex h-16 shrink-0 items-center gap-2").children(
                        h.div.class("flex items-center gap-2 px-4").children(
                          Breadcrumb(h).children(
                            BreadcrumbList(h).children(
                              BreadcrumbItem(h, { class: "hidden md:block" }).children(BreadcrumbLink(h).attr("href", "#").children("Settings")),
                              BreadcrumbSeparator(h, { class: "hidden md:block" }),
                              BreadcrumbItem(h).children(BreadcrumbPage(h).children(model.active))
                            )
                          )
                        )
                      ),
                      h.div.class("flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0").children(
                        Array.from({ length: 10 }, (_, index) => h.div.key(String(index)).class("bg-muted/50 aspect-video max-w-3xl rounded-xl"))
                      )
                    )
                  )
              })
            )
          )
      })
    )
})
