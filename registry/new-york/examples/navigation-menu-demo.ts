import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from "@/registry/new-york/ui/navigation-menu"

const components = [
  { title: "Alert Dialog", href: "/docs/components/alert-dialog", description: "A modal dialog that interrupts the user with important content and expects a response." },
  { title: "Hover Card", href: "/docs/components/hover-card", description: "For sighted users to preview content available behind a link." },
  { title: "Progress", href: "/docs/components/progress", description: "Displays an indicator showing the completion progress of a task." },
  { title: "Scroll-area", href: "/docs/components/scroll-area", description: "Visually or semantically separates content." },
  { title: "Tabs", href: "/docs/components/tabs", description: "A set of layered sections of content, displayed one at a time." },
  { title: "Tooltip", href: "/docs/components/tooltip", description: "A popup that displays information related to an element." }
]

const gettingStarted = [
  { title: "Introduction", href: "/docs/introduction", description: "Re-usable components built on Effect UI and Tailwind CSS." },
  { title: "Installation", href: "/docs/installation", description: "How to install dependencies and structure your app." },
  { title: "Theming", href: "/docs/theming", description: "CSS variables for colors, radius and dark mode." }
]

const NavigationMenuDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenPanel: { value: Schema.String },
  RequestedClosePanel: {}
})

export const NavigationMenuDemo = Html.component({
  name: "NavigationMenuDemo",
  model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
  message: NavigationMenuDemoMessage
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpenPanel: ($, { value }) => $.evolve({ open: value }),
    RequestedClosePanel: ($) => $.evolve({ open: null })
  },
  view: (h, model) =>
    NavigationMenu(h, {
      props: { value: model.open, align: "start" },
      onEmit: {
        RequestedOpen: ({ value }) => NavigationMenuDemoMessage.RequestedOpenPanel({ value }),
        RequestedClose: () => NavigationMenuDemoMessage.RequestedClosePanel(),
        Settled: () => undefined
      },
      view: (navigationMenu) => {
        const linkCard = (link: { readonly title: string; readonly href: string; readonly description: string }) =>
          h.li.key(link.href).children(
            NavigationMenuLink(h, navigationMenu).attr("href", link.href).children(
              h.div.class("text-sm leading-none font-medium").children(link.title),
              h.p.class("text-muted-foreground line-clamp-2 text-sm leading-snug").children(link.description)
            )
          )
        return NavigationMenuRoot(h, navigationMenu).attr("aria-label", "Main").children(
          NavigationMenuList(h, navigationMenu).children(
            NavigationMenuItem(h, navigationMenu).children(
              NavigationMenuTrigger(h, navigationMenu, { value: "getting-started" }).children("Getting started")
            ),
            NavigationMenuItem(h, navigationMenu).children(
              NavigationMenuTrigger(h, navigationMenu, { value: "components" }).children("Components")
            ),
            NavigationMenuItem(h, navigationMenu).children(
              NavigationMenuLink(h, navigationMenu, { class: navigationMenuTriggerStyle() })
                .attr("href", "/docs/introduction")
                .children("Docs")
            )
          ),
          NavigationMenuContent(h, navigationMenu).children(
            navigationMenu.value === "getting-started"
              ? h.ul.class("grid w-[400px] gap-2 lg:w-[500px] lg:grid-cols-[.75fr_1fr]").children(
                h.li.class("row-span-3").children(
                  NavigationMenuLink(h, navigationMenu, {
                    class: "from-muted/50 to-muted flex h-full w-full flex-col justify-end rounded-md bg-linear-to-b p-6 no-underline select-none"
                  })
                    .attr("href", "/")
                    .children(
                      h.div.class("mt-4 mb-2 text-lg font-medium").children("shadcn/effect"),
                      h.p.class("text-muted-foreground text-sm leading-tight").children(
                        "Beautifully designed components built on Effect UI."
                      )
                    )
                ),
                gettingStarted.map(linkCard)
              )
              : navigationMenu.value === "components"
              ? h.ul.class("grid w-[400px] gap-2 md:w-[500px] md:grid-cols-2 lg:w-[600px]").children(components.map(linkCard))
              : null
          )
        )
      }
    })
})
