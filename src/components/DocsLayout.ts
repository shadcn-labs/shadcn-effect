import type { View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"
import { guides } from "#site/docs/guides"
import { items } from "#site/registry"
import { AppRoute } from "#site/routes"

const SidebarLink = <Msg>(h: Html.H<Msg>, href: string, label: string, active: boolean) =>
  h.a
    .key(href)
    .class(
      cn(
        "flex h-8 items-center rounded-md px-2 text-sm transition-colors",
        active ? "bg-accent text-accent-foreground font-medium" : "text-foreground/70 hover:bg-accent/60 hover:text-foreground"
      )
    )
    .attr("href", href)
    .attr("aria-current", active ? "page" : undefined)
    .children(label)

const SidebarSection = <Msg, C extends View.Children<Msg>>(h: Html.H<Msg>, title: string, children: C) =>
  h.div.class("flex flex-col gap-0.5").children(
    h.p.class("text-muted-foreground px-2 pb-1 text-xs font-medium").children(title),
    children
  )

/** The docs' navigation: the guides, then every component. */
export const DocsNav = <Msg>(h: Html.H<Msg>, route: AppRoute) =>
  h.nav.class("flex flex-col gap-6").attr("aria-label", "Docs").children(
    SidebarSection(
      h,
      "Getting Started",
      guides.map((guide) =>
        SidebarLink(
          h,
          AppRoute.print(AppRoute.Doc({ params: { slug: guide.slug } })),
          guide.frontmatter.title,
          route._tag === "Doc" && route.params.slug === guide.slug
        )
      )
    ),
    SidebarSection(h, "Components", [
      SidebarLink(h, AppRoute.print(AppRoute.Components()), "Overview", route._tag === "Components"),
      ...items.map((item) =>
        SidebarLink(
          h,
          AppRoute.print(AppRoute.Component({ params: { name: item.name } })),
          item.title,
          route._tag === "Component" && route.params.name === item.name
        )
      )
    ])
  )

const DocsSidebar = <Msg>(h: Html.H<Msg>, route: AppRoute) =>
  h.aside
    .class("sticky top-14 hidden h-[calc(100svh-3.5rem)] w-56 shrink-0 overflow-y-auto py-6 pr-2 md:block")
    .children(DocsNav(h, route))

export interface TocEntry {
  readonly level: number
  readonly text: string
  readonly id: string
}

const TableOfContents = <Msg>(h: Html.H<Msg>, toc: ReadonlyArray<TocEntry>) =>
  h.aside.class("sticky top-14 hidden h-[calc(100svh-3.5rem)] w-56 shrink-0 py-8 xl:block").children(
    toc.length > 0 &&
      h.nav.class("flex flex-col gap-2 text-sm").attr("aria-label", "On this page").children(
        h.p.class("text-muted-foreground text-xs font-medium").children("On This Page"),
        toc.map((entry) =>
          h.a
            .key(entry.id)
            .class(cn("text-foreground/70 hover:text-foreground transition-colors", entry.level === 3 && "pl-3"))
            .attr("href", `#${entry.id}`)
            .children(entry.text)
        )
      )
  )

/** The docs' three columns: navigation, the page, and its table of contents. */
export const DocsLayout = <Msg, C extends View.Children<Msg>>(
  h: Html.H<Msg>,
  options: { readonly route: AppRoute; readonly toc: ReadonlyArray<TocEntry>; readonly children: C }
) =>
  h.div.class("mx-auto flex w-full max-w-screen-2xl gap-10 px-4 md:px-6").children(
    DocsSidebar(h, options.route),
    h.main.class("min-w-0 flex-1 py-8").children(h.div.class("mx-auto w-full max-w-3xl").children(options.children)),
    TableOfContents(h, options.toc)
  )
