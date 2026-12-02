import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArchiveXIcon, CommandIcon, FileIcon, GalleryVerticalEndIcon, InboxIcon, SendIcon, Trash2Icon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { inputClass } from "@/registry/new-york/ui/input"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { NavUser, PageHeader } from "./shared/sidebar"

const silent = () => undefined

const logoBox = <Msg>(h: Html.H<Msg>, icon: typeof GalleryVerticalEndIcon) =>
  h.div
    .class("bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg")
    .children(Icon(h, icon, { class: "size-4" }))

const mailNav = [
  { title: "Inbox", icon: InboxIcon },
  { title: "Drafts", icon: FileIcon },
  { title: "Sent", icon: SendIcon },
  { title: "Junk", icon: ArchiveXIcon },
  { title: "Trash", icon: Trash2Icon }
]

const mails = [
  { name: "William Smith", email: "williamsmith@example.com", subject: "Meeting Tomorrow", date: "09:34 AM", teaser: "Hi team, just a reminder about our meeting tomorrow at 10 AM. Please come prepared with your project updates." },
  { name: "Alice Smith", email: "alicesmith@example.com", subject: "Re: Project Update", date: "Yesterday", teaser: "Thanks for the update. The progress looks great so far. Let's schedule a call to discuss the next steps." },
  { name: "Bob Johnson", email: "bobjohnson@example.com", subject: "Weekend Plans", date: "2 days ago", teaser: "Hey everyone! I'm thinking of organizing a team outing this weekend. Would you be interested in a hiking trip or a beach day?" },
  { name: "Emily Davis", email: "emilydavis@example.com", subject: "Re: Question about Budget", date: "2 days ago", teaser: "I've reviewed the budget numbers you sent over. Can we set up a quick call to discuss some potential adjustments?" },
  { name: "Michael Wilson", email: "michaelwilson@example.com", subject: "Important Announcement", date: "1 week ago", teaser: "Please join us for an all-hands meeting this Friday at 3 PM. We have some exciting news to share about the company's future." },
  { name: "Sarah Brown", email: "sarahbrown@example.com", subject: "Re: Feedback on Proposal", date: "1 week ago", teaser: "Thank you for sending over the proposal. I've reviewed it and have some thoughts. Could we schedule a meeting to discuss my feedback in detail?" }
]

const Sidebar09Message = UiSchema.TaggedEnum({ PickedFolder: { title: Schema.String } })

/** Collapsible nested sidebars. */
export const Sidebar09 = Html.component({
  name: "Sidebar09",
  model: Schema.Struct({ active: Schema.String }),
  message: Sidebar09Message
}).make({
  init: () => ({ active: "Inbox" }),
  update: { PickedFolder: ($, { title }) => $.evolve({ active: title }) },
  view: (h, model) =>
    SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar).style({ "--sidebar-width": "350px" }).children(
          Sidebar(h, sidebar, { collapsible: "icon", class: "overflow-hidden *:data-[sidebar=sidebar]:flex-row" }).children(
            Sidebar(h, sidebar, { collapsible: "none", class: "w-[calc(var(--sidebar-width-icon)+1px)]! border-r" }).children(
              SidebarHeader(h).children(
                SidebarMenu(h).children(
                  SidebarMenuItem(h).children(
                    SidebarMenuButton(h, { element: h.a.attr("href", "#"), size: "lg", class: "md:h-8 md:p-0" }).children(
                      logoBox(h, CommandIcon),
                      h.div.class("grid flex-1 text-left text-sm leading-tight").children(
                        h.span.class("truncate font-medium").children("Acme Inc"),
                        h.span.class("truncate text-xs").children("Enterprise")
                      )
                    )
                  )
                )
              ),
              SidebarContent(h).children(
                SidebarGroup(h).children(
                  SidebarGroupContent(h, { class: "px-1.5 md:px-0" }).children(
                    SidebarMenu(h).children(
                      mailNav.map((item) =>
                        SidebarMenuItem(h).key(item.title).children(
                          SidebarMenuButton(h, { tooltip: item.title, isActive: model.active === item.title, class: "px-2.5 md:px-2" })
                            .on("click", () => Sidebar09Message.PickedFolder({ title: item.title }))
                            .children(Icon(h, item.icon), h.span(item.title))
                        )
                      )
                    )
                  )
                )
              ),
              SidebarFooter(h).children(NavUser(h, {}))
            ),
            Sidebar(h, sidebar, { collapsible: "none", class: "hidden flex-1 md:flex" }).children(
              SidebarHeader(h, { class: "gap-3.5 border-b p-4" }).children(
                h.div.class("flex w-full items-center justify-between").children(
                  h.div.class("text-foreground text-base font-medium").children(model.active),
                  h.label.class("flex items-center gap-2 text-sm").children(
                    h.span("Unreads"),
                    h.input.class("accent-primary size-4").attrs({ type: "checkbox", "aria-label": "Unreads" })
                  )
                ),
                h.input.class(cn(inputClass, "bg-background h-8 w-full shadow-none")).attrs({ type: "search", placeholder: "Type to search...", "aria-label": "Search mail" })
              ),
              SidebarContent(h).children(
                SidebarGroup(h, { class: "px-0" }).children(
                  SidebarGroupContent(h).children(
                    mails.map((mail) =>
                      h.a
                        .key(mail.email)
                        .class("hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0")
                        .attr("href", "#")
                        .children(
                          h.div.class("flex w-full items-center gap-2").children(h.span(mail.name), h.span.class("ml-auto text-xs").children(mail.date)),
                          h.span.class("font-medium").children(mail.subject),
                          h.span.class("line-clamp-2 w-[260px] text-xs whitespace-break-spaces").children(mail.teaser)
                        )
                    )
                  )
                )
              )
            )
          ),
          SidebarInset(h).children(
            PageHeader(h, sidebar, { parent: "All Inboxes", page: "Inbox", class: "bg-background sticky top-0 h-auto p-4" }),
            h.div.class("flex flex-1 flex-col gap-4 p-4").children(
              Array.from({ length: 24 }, (_, index) => h.div.key(String(index)).class("bg-muted/50 aspect-video h-12 w-full rounded-lg"))
            )
          )
        )
    })
})
