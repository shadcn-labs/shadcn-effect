import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowUpRightIcon, ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { ghostIconSm } from "#site/components/chrome"
import { LABS_LATEST, LABS_NAV_SECTIONS, type LabsNavLink, withUtm } from "#site/site"

/** How long the panel stays after the pointer leaves the trigger and the panel, as Radix's NavigationMenu. */
const CLOSE_DELAY = "150 millis"

const sectionTitle = "text-muted-foreground text-sm font-medium"

const latestCard = "bg-background hover:border-foreground/25 flex flex-col gap-4 rounded-(--radius) border p-4 transition-colors"

const LatestCard = <Msg>(h: Html.H<Msg>, item: LabsNavLink, mobile: boolean) =>
  h.a
    .class(cn(latestCard, mobile ? "w-full" : "w-60 flex-1 gap-2 p-3 outline-none hover:text-accent-foreground focus:text-accent-foreground"))
    .attrs({ href: withUtm(item.href), target: "_blank", rel: "noopener noreferrer" })
    .children(
      h.span
        .class(cn("bg-muted flex items-center justify-center rounded-[calc(var(--radius)-2px)] font-medium", mobile ? "min-h-16 text-2xl" : "min-h-8 flex-1"))
        .children(item.name),
      h.span
        .class(cn("text-foreground inline-flex items-center gap-1 [&_svg]:shrink-0", mobile ? "text-base" : "text-sm"))
        .children(item.description ?? "", Icon(h, ArrowUpRightIcon, { class: "size-4" }))
    )

const LabsNavMessage = UiSchema.TaggedEnum({
  EnteredTrigger: {},
  LeftTrigger: {},
  ClickedTrigger: {},
  EnteredPanel: {},
  LeftPanel: {},
  PressedEscape: {},
  ClickedBackdrop: {},
  ClickedLink: {},
  CompletedCloseDelay: { token: Schema.Number }
})

const CloseLater = Command.make("CloseLabsNavLater", { args: { token: Schema.Number } }, ({ token }) =>
  Effect.sleep(CLOSE_DELAY).pipe(Effect.as(LabsNavMessage.CompletedCloseDelay({ token }))))

/**
 * The desktop project switcher: a panel the width of the page under the
 * header, open while the pointer is on the trigger or the panel, or after a
 * click. Escape, the backdrop and a link close it.
 */
const LabsNavDesktop = Html.component({
  name: "LabsNavDesktop",
  model: Schema.Struct({
    open: Schema.Boolean,
    /** Bumped on every enter, so a close delay started before it does nothing. */
    token: Schema.Number,
    /** A click or Escape closed it: hovering the trigger doesn't reopen it until the pointer leaves. */
    dismissed: Schema.Boolean
  }),
  message: LabsNavMessage
}).make({
  init: () => ({ open: false, token: 0, dismissed: false }),
  update: {
    EnteredTrigger: ($) =>
      $.model.dismissed ? $.model : $.evolve({ open: true, token: $.model.token + 1 }),
    LeftTrigger: ($) => ($.model.open ? $.run(CloseLater.make({ token: $.model.token })) : $.evolve({ dismissed: false })),
    ClickedTrigger: ($) =>
      $.model.open
        ? $.evolve({ open: false, dismissed: true, token: $.model.token + 1 })
        : $.evolve({ open: true, dismissed: false, token: $.model.token + 1 }),
    EnteredPanel: ($) => $.evolve({ token: $.model.token + 1 }),
    LeftPanel: ($) => $.run(CloseLater.make({ token: $.model.token })),
    PressedEscape: ($) => $.evolve({ open: false, dismissed: true, token: $.model.token + 1 }),
    ClickedBackdrop: ($) => $.evolve({ open: false, token: $.model.token + 1 }),
    ClickedLink: ($) => $.evolve({ open: false, token: $.model.token + 1 }),
    CompletedCloseDelay: ($, { token }) => (token === $.model.token ? $.evolve({ open: false, dismissed: false }) : $.model)
  },
  view: (h, model) =>
    h.div.children(
      model.open
        ? h.button
          .key("backdrop")
          .class("bg-background/60 fixed inset-x-0 top-14 bottom-0 z-20 cursor-default")
          .attrs({ type: "button", tabindex: "-1", "aria-label": "Close menu" })
          .on("click", () => LabsNavMessage.ClickedBackdrop())
        : null,
      h.button
        .key("trigger")
        .class(
          "hover:text-foreground focus-visible:ring-ring/50 data-[state=open]:text-foreground inline-flex w-max items-center justify-center rounded-[calc(var(--radius)-2px)] bg-transparent p-1.5 text-sm font-medium transition-[color,box-shadow] outline-none focus-visible:ring-[3px] [&>svg]:relative [&>svg]:top-px [&>svg]:transition-transform [&>svg]:duration-300 data-[state=open]:[&>svg]:rotate-180"
        )
        .attrs({
          type: "button",
          "aria-label": "Shadcn Labs projects",
          "aria-expanded": model.open ? "true" : "false",
          "aria-controls": model.open ? "labs-nav-panel" : undefined,
          "data-state": model.open ? "open" : "closed"
        })
        .on("pointerenter", () => LabsNavMessage.EnteredTrigger())
        .on("pointerleave", () => LabsNavMessage.LeftTrigger())
        .on("click", () => LabsNavMessage.ClickedTrigger())
        .on("keydown", ({ key }) => (key === "Escape" ? LabsNavMessage.PressedEscape() : undefined))
        .children(Icon(h, ChevronDownIcon, { class: "size-3 stroke-[2.5]" })),
      model.open
        ? h.nav
          .key("panel")
          .class(
            "bg-popover text-popover-foreground fixed inset-x-0 top-14 z-30 w-screen shadow-[0_1px_0_0_var(--border)] dark:bg-black"
          )
          .attrs({ id: "labs-nav-panel", "aria-label": "Shadcn Labs projects", "data-state": "open" })
          .on("pointerenter", () => LabsNavMessage.EnteredPanel())
          .on("pointerleave", () => LabsNavMessage.LeftPanel())
          .on("keydown", ({ key }) => (key === "Escape" ? LabsNavMessage.PressedEscape() : undefined))
          .children(
            // The hover bridge from the trigger down to the panel. An element, not a
            // `::before`: Chromium sends the panel a `pointerleave` when the pointer
            // goes from its pseudo-element into its content, which closed the menu.
            h.div.class("absolute inset-x-0 -top-3 h-3").attr("aria-hidden", "true"),
            h.div.class("mx-auto max-w-screen-2xl px-6").children(
              h.div.class("flex gap-8 py-4 ps-3").children(
                h.div.class("flex w-64 flex-col gap-3").children(
                  h.div.class(sectionTitle).children("Latest"),
                  LatestCard(h, LABS_LATEST, false).on("click", () => LabsNavMessage.ClickedLink())
                ),
                LABS_NAV_SECTIONS.map((section) =>
                  h.div
                    .key(section.id)
                    .class(cn("flex flex-col gap-3", section.id === "registries" || section.id === "skills" ? "w-72" : "w-44"))
                    .children(
                      h.div.class(sectionTitle).children(section.title),
                      h.ul.class(section.id === "registries" ? "columns-2 gap-x-6 space-y-1" : "space-y-1").children(
                        section.items.map((item) =>
                          h.li.key(item.href).class("w-full break-inside-avoid").children(
                            h.a
                              .class(
                                "hover:text-accent-foreground focus:text-accent-foreground decoration-muted-foreground/50 flex w-full items-center gap-1 text-base whitespace-nowrap underline-offset-4 outline-none transition-all hover:underline focus:underline [&_svg]:shrink-0"
                              )
                              .attrs({ href: withUtm(item.href), target: "_blank", rel: "noopener noreferrer" })
                              .on("click", () => LabsNavMessage.ClickedLink())
                              .children(item.name, Icon(h, ArrowUpRightIcon, { class: "size-4" }))
                          )
                        )
                      )
                    )
                )
              )
            )
          )
        : null
    )
})

/**
 * The mobile project switcher: a native popover filling the page under the
 * header, so it opens before the page hydrates. A link opens a new tab.
 */
const LabsNavMobile = <Msg>(h: Html.H<Msg>) =>
  h.div.children(
    h.button
      .class(ghostIconSm, "hover:bg-transparent focus-visible:bg-transparent dark:hover:bg-transparent")
      .attrs({ type: "button", popovertarget: "labs-nav-mobile", "aria-label": "Shadcn Labs projects" })
      .children(Icon(h, ChevronDownIcon, { class: "size-3 stroke-[2.5]" })),
    h.div
      .class("bg-background/90 text-foreground fixed inset-0 top-14 m-0 h-[calc(100svh-3.5rem)] w-full max-w-none overflow-y-auto border-0 p-0 backdrop-blur-sm [scrollbar-width:none]")
      .attrs({ id: "labs-nav-mobile", popover: "auto", "aria-label": "Shadcn Labs projects" })
      .children(
        h.div.class("flex flex-col gap-12 p-6").children(
          h.div.class("flex flex-col gap-4").children(h.div.class(sectionTitle).children("Latest"), LatestCard(h, LABS_LATEST, true)),
          LABS_NAV_SECTIONS.map((section) =>
            h.div.key(section.id).class("flex flex-col gap-4").children(
              h.div.class(sectionTitle).children(section.title),
              h.div.class("flex flex-col gap-3").children(
                section.items.map((item) =>
                  h.a
                    .key(item.href)
                    .class("inline-flex items-center gap-1 text-2xl font-medium [&_svg]:shrink-0")
                    .attrs({ href: withUtm(item.href), target: "_blank", rel: "noopener noreferrer" })
                    .children(item.name, Icon(h, ArrowUpRightIcon, { class: "size-6" }))
                )
              )
            )
          )
        )
      )
  )

/** The Shadcn Labs project switcher next to the logo, as on every Shadcn Labs site. */
export const LabsNav = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex items-center").children(
    h.div.class("lg:hidden").children(LabsNavMobile(h)),
    h.div.class("hidden lg:block").children(LabsNavDesktop(h, {}))
  )
