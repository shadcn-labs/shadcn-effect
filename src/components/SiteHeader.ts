import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { MoonIcon, SunIcon } from "@/registry/new-york/lib/icons"
import { docsComponents, docsSections, type NavLink } from "#site/components/DocsLayout"
import { GithubIcon, LogoMark } from "#site/components/BrandIcons"
import { ghostIconSm, ghostSm } from "#site/components/chrome"
import { LabsNav } from "#site/components/LabsNav"
import { SearchMenu } from "#site/components/SearchMenu"
import { AppRoute } from "#site/routes"
import { THEME_COLORS } from "#site/seo/config"
import { LINK, SITE, withUtm } from "#site/site"


const ThemeToggleMessage = UiSchema.TaggedEnum({ ClickedThemeToggle: {} })

// The mode lives on `<html>` and in localStorage, where the inline script in
// `index.html` reads it before the first paint. The icons follow `.dark`.
const ToggleMode = Command.make("ToggleMode", {}, () =>
  Effect.sync(() => {
    const dark = document.documentElement.classList.toggle("dark")
    localStorage.setItem("theme", dark ? "dark" : "light")
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? THEME_COLORS.dark : THEME_COLORS.light)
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
      .class(ghostIconSm)
      .attrs({ type: "button", "aria-label": "Toggle dark mode" })
      .on("click", ThemeToggleMessage.ClickedThemeToggle())
      .children(Icon(h, SunIcon, { class: "hidden size-4 dark:block" }), Icon(h, MoonIcon, { class: "size-4 dark:hidden" }))
})

const navLink = <Msg>(h: Html.H<Msg>, href: string, label: string, active: boolean) =>
  h.a.class(ghostSm, active ? "text-primary" : "").attr("href", href).children(label)

const GithubStarsMessage = UiSchema.TaggedEnum({ CompletedFetchStars: { stars: Schema.NullOr(Schema.Number) } })

// The count comes from GitHub's API in the browser, after hydration: the
// prerendered page shows the plain GitHub mark until it answers.
const FetchStars = Mount.make("FetchStars", {}, () =>
  Effect.tryPromise(() =>
    fetch(LINK.GITHUB_API, { headers: { Accept: "application/vnd.github+json" } }).then((response) =>
      response.ok ? response.json() : null
    )
  ).pipe(
    Effect.map((json: unknown) =>
      json !== null && typeof json === "object" && "stargazers_count" in json && typeof json.stargazers_count === "number"
        ? json.stargazers_count
        : null
    ),
    Effect.orElseSucceed(() => null)
  ))

const compact = new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "short" })

/** The repository link with its star count, as on every Shadcn Labs site. */
export const GithubStars = Html.component({
  name: "GithubStars",
  model: Schema.Struct({ stars: Schema.NullOr(Schema.Number) }),
  message: GithubStarsMessage
}).make({
  init: () => ({ stars: null }),
  update: { CompletedFetchStars: ($, { stars }) => $.evolve({ stars }) },
  view: (h, model) =>
    h.a
      .class(ghostSm)
      .attrs({
        href: withUtm(LINK.GITHUB),
        target: "_blank",
        rel: "noopener",
        title: model.stars === null ? undefined : `${model.stars.toLocaleString("en-US")} stars`
      })
      .onMount(FetchStars().pipe(Mount.map((stars) => GithubStarsMessage.CompletedFetchStars({ stars }))))
      .children(
        GithubIcon(h, { class: "-translate-y-px" }),
        model.stars === null
          ? h.span.class("sr-only").children("GitHub")
          : h.span.class("text-muted-foreground text-xs tabular-nums").children(compact.format(model.stars).toLowerCase())
      )
})

/** The page's footer, as on every Shadcn Labs site. */
export const SiteFooter = <Msg>(h: Html.H<Msg>) =>
  h.footer.children(
    h.div.class("w-full px-4 xl:px-6").children(
      h.div.class("flex h-14 items-center justify-between xl:h-24").children(
        h.div
          .class("text-muted-foreground w-full px-1 text-center text-xs leading-loose sm:text-sm [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4")
          .children(
            "Built by ",
            h.a.attrs({ href: withUtm(LINK.PORTFOLIO), target: "_blank", rel: "noreferrer" }).children(SITE.AUTHOR),
            ". The source code is available on ",
            h.a.attrs({ href: withUtm(LINK.GITHUB), target: "_blank", rel: "noreferrer" }).children("GitHub"),
            "."
          )
      )
    )
  )

const mobileMenu: ReadonlyArray<NavLink> = [
  { title: "Home", href: AppRoute.print(AppRoute.Home()) },
  { title: "Docs", href: AppRoute.print(AppRoute.Doc({ params: { slug: "introduction" } })) },
  { title: "Components", href: AppRoute.print(AppRoute.Components()) },
  { title: "Sponsors", href: AppRoute.print(AppRoute.Sponsors()) }
]

const MobileNavGroup = <Msg>(h: Html.H<Msg>, title: string, links: ReadonlyArray<NavLink>) =>
  h.div.key(title).class("flex flex-col gap-4").children(
    h.div.class("text-muted-foreground text-sm font-medium").children(title),
    h.div.class("flex flex-col gap-3").children(
      links.map((link) => h.a.key(link.href).class("text-2xl font-medium").attr("href", link.href).children(link.title))
    )
  )

const bar =
  "bg-foreground absolute left-0 block h-0.5 w-4 transition-all duration-100 group-has-[:popover-open]:top-[0.4rem]"

/**
 * The small-screen menu, as on shadcn-remix: Menu, Sections and Components
 * filling the page under the header. It is a native popover, so it opens
 * before the page hydrates, and every link loads a new page, which closes it.
 * The two bars turn into a cross while it's open.
 */
const MobileNav = <Msg>(h: Html.H<Msg>) =>
  h.div.class("group mr-2 flex items-center lg:hidden").children(
    h.button
      .class(
        "relative flex h-8 touch-manipulation items-center justify-start gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
      )
      .attrs({ type: "button", popovertarget: "mobile-nav", "aria-label": "Toggle Menu" })
      .children(
        h.span.class("relative flex h-8 w-4 items-center justify-center").children(
          h.span.class("relative size-4").children(
            h.span.class(bar, "top-1 group-has-[:popover-open]:-rotate-45"),
            h.span.class(bar, "top-2.5 group-has-[:popover-open]:rotate-45")
          )
        )
      ),
    h.div
      .class(
        "bg-background/90 text-foreground fixed inset-0 top-14 m-0 h-[calc(100svh-3.5rem)] w-full max-w-none overflow-y-auto border-0 p-0 backdrop-blur-sm [scrollbar-width:none]"
      )
      .attrs({ id: "mobile-nav", popover: "auto", "aria-label": "Menu" })
      .children(
        h.div.class("flex flex-col gap-12 p-6").children(
          MobileNavGroup(h, "Menu", mobileMenu),
          MobileNavGroup(h, "Sections", docsSections),
          MobileNavGroup(h, "Components", docsComponents)
        )
      )
  )

export const SiteHeader = <Msg>(h: Html.H<Msg>, route: AppRoute) =>
  h.header.class("bg-background sticky top-0 z-50 w-full").children(
    h.div.class("relative flex h-14 w-full items-center gap-2 px-6").children(
      MobileNav(h),
      h.div.class("flex items-center").children(
        h.a
          .class(ghostIconSm, "hover:bg-transparent focus-visible:bg-transparent dark:hover:bg-transparent [&_svg]:size-5")
          .attr("href", AppRoute.print(AppRoute.Home()))
          .children(LogoMark(h, { id: "header" }), h.span.class("sr-only").children(SITE.NAME)),
        LabsNav(h)
      ),
      h.nav.class("hidden items-center gap-0.5 lg:flex").children(
        navLink(h, AppRoute.print(AppRoute.Doc({ params: { slug: "introduction" } })), "Docs", route._tag === "Doc"),
        navLink(h, AppRoute.print(AppRoute.Components()), "Components", route._tag === "Components" || route._tag === "Component"),
        navLink(h, AppRoute.print(AppRoute.Sponsors()), "Sponsors", route._tag === "Sponsors")
      ),
      h.div.class("ml-auto flex items-center gap-1 md:flex-1 md:justify-end md:gap-2").children(
        h.div.class("hidden w-full flex-1 md:flex md:w-auto md:flex-none").children(SearchMenu(h, {})),
        GithubStars(h, {}),
        ThemeToggle(h, {})
      )
    )
  )
