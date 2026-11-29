import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { MenuIcon, MoonIcon, SunIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { DocsNav } from "#site/components/DocsLayout"
import { AppRoute } from "#site/routes"

export const GITHUB_URL = "https://github.com/shadcn-labs/shadcn-effect"

const ThemeToggleMessage = UiSchema.TaggedEnum({ ClickedThemeToggle: {} })

// The mode lives on `<html>` and in localStorage, where the inline script in
// `index.html` reads it before the first paint. The icons follow `.dark`.
const ToggleMode = Command.make("ToggleMode", {}, () =>
  Effect.sync(() => {
    const dark = document.documentElement.classList.toggle("dark")
    localStorage.setItem("theme", dark ? "dark" : "light")
  }))

export const ThemeToggle = Html.component({
  name: "ThemeToggle",
  model: Schema.Struct({}),
  message: ThemeToggleMessage
}).make({
  init: () => ({}),
  update: {
    ClickedThemeToggle: ($) => $.run(ToggleMode.make().pipe(Command.asNoop))
  },
  view: (h) =>
    h.button
      .class(buttonVariants({ variant: "ghost", size: "icon" }), "size-8")
      .attrs({ type: "button", "aria-label": "Toggle dark mode" })
      .on("click", ThemeToggleMessage.ClickedThemeToggle())
      .children(Icon(h, SunIcon, { class: "hidden size-4 dark:block" }), Icon(h, MoonIcon, { class: "size-4 dark:hidden" }))
})

const GithubIcon = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-4").attrs({ viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true" }).children(
    h.path.attr(
      "d",
      "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
    )
  )

const navLink = <Msg>(h: Html.H<Msg>, href: string, label: string, active: boolean) =>
  h.a
    .class(cn("text-sm transition-colors hover:text-foreground", active ? "text-foreground font-medium" : "text-foreground/60"))
    .attr("href", href)
    .children(label)

export const Logo = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-5").attrs({ viewBox: "0 0 256 256", "aria-hidden": "true" }).children(
    h.line.attrs({ x1: "208", y1: "128", x2: "128", y2: "208", stroke: "currentColor", "stroke-width": "32", "stroke-linecap": "round" }),
    h.line.attrs({ x1: "192", y1: "40", x2: "40", y2: "192", stroke: "currentColor", "stroke-width": "32", "stroke-linecap": "round" })
  )

export const SiteHeader = <Msg>(h: Html.H<Msg>, route: AppRoute) =>
  h.header.class("bg-background/90 sticky top-0 z-40 w-full border-b backdrop-blur").children(
    h.div.class("mx-auto flex h-14 max-w-screen-2xl items-center gap-6 px-4 md:px-6").children(
      // Below `md` the docs' navigation is a native popover: it opens before
      // the page hydrates, and every link loads a new page, which closes it.
      h.button
        .class(buttonVariants({ variant: "ghost", size: "icon" }), "-ml-2 size-8 md:hidden")
        .attrs({ type: "button", popovertarget: "mobile-nav", "aria-label": "Open navigation" })
        .children(Icon(h, MenuIcon, { class: "size-4" })),
      h.div
        .class(
          "bg-background text-foreground fixed inset-0 top-14 m-0 h-[calc(100svh-3.5rem)] w-full max-w-none overflow-y-auto border-t p-6 md:hidden"
        )
        .attrs({ id: "mobile-nav", popover: "auto" })
        .children(
          h.div.class("mb-6 flex flex-col gap-3 text-lg font-medium").children(
            h.a.attr("href", AppRoute.print(AppRoute.Home())).children("Home"),
            h.a.attr("href", AppRoute.print(AppRoute.Create())).children("Create"),
            h.a.attr("href", AppRoute.print(AppRoute.Blocks())).children("Blocks"),
            h.a.attr("href", AppRoute.print(AppRoute.Charts())).children("Charts"),
            h.a.attr("href", AppRoute.print(AppRoute.Themes())).children("Themes"),
            h.a.attr("href", AppRoute.print(AppRoute.Colors())).children("Colors")
          ),
          DocsNav(h, route)
        ),
      h.a.class("flex items-center gap-2").attr("href", AppRoute.print(AppRoute.Home())).children(
        Logo(h),
        h.span.class("font-semibold tracking-tight").children("shadcn/effect")
      ),
      h.nav.class("hidden items-center gap-5 md:flex").children(
        navLink(h, AppRoute.print(AppRoute.Doc({ params: { slug: "introduction" } })), "Docs", route._tag === "Doc"),
        navLink(h, AppRoute.print(AppRoute.Components()), "Components", route._tag === "Components" || route._tag === "Component"),
        navLink(h, AppRoute.print(AppRoute.Blocks()), "Blocks", route._tag === "Blocks"),
        navLink(h, AppRoute.print(AppRoute.Charts()), "Charts", route._tag === "Charts"),
        navLink(h, AppRoute.print(AppRoute.Themes()), "Themes", route._tag === "Themes"),
        navLink(h, AppRoute.print(AppRoute.Colors()), "Colors", route._tag === "Colors"),
        navLink(h, AppRoute.print(AppRoute.Create()), "Create", route._tag === "Create")
      ),
      h.div.class("ml-auto flex items-center gap-1").children(
        h.a
          .class(buttonVariants({ variant: "ghost", size: "icon" }), "size-8")
          .attrs({ href: GITHUB_URL, "aria-label": "GitHub", target: "_blank", rel: "noreferrer" })
          .children(GithubIcon(h)),
        ThemeToggle(h, {})
      )
    )
  )
