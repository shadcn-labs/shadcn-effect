import { Mount, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { cn } from "@/registry/new-york/lib/utils"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, SquarePenIcon } from "@/registry/new-york/lib/icons"
import { DiscordIcon, XIcon } from "#site/components/BrandIcons"
import { componentDocs, guides } from "#site/docs/guides"
import { items } from "#site/registry"
import { AppRoute } from "#site/routes"
import { LINK } from "#site/site"

export interface NavLink {
  readonly title: string
  readonly href: string
}

const guideHref = (slug: string) => AppRoute.print(AppRoute.Doc({ params: { slug } }))
const componentsHref = AppRoute.print(AppRoute.Components())

const guideLinks: ReadonlyArray<NavLink> = guides.map((guide) => ({ title: guide.frontmatter.title, href: guideHref(guide.slug) }))
const componentsLink: NavLink = { title: "Components", href: componentsHref }

/** The sidebar's "Sections", as on shadcn-remix: the introduction, the component list, the other guides, then llms.txt. */
export const docsSections: ReadonlyArray<NavLink> = [
  ...guideLinks.slice(0, 1),
  componentsLink,
  ...guideLinks.slice(1),
  { title: "llms.txt", href: "/llms.txt" }
]

export const docsComponents: ReadonlyArray<NavLink> = items.map((item) => ({
  title: item.title,
  href: AppRoute.print(AppRoute.Component({ params: { name: item.name } }))
}))

/** Every docs page in reading order, for the previous and next links: the guides, the component list, each component. */
const pages: ReadonlyArray<NavLink> = [...guideLinks, componentsLink, ...docsComponents]

const hrefOf = (route: AppRoute) => AppRoute.print(route)

const SidebarGroup = <Msg>(h: Html.H<Msg>, label: string, links: ReadonlyArray<NavLink>, active: string) =>
  h.div.class("relative flex w-full min-w-0 flex-col p-2 first-of-type:pt-6").children(
    h.div.class("text-muted-foreground flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium").children(label),
    h.ul.class("flex w-full min-w-0 flex-col gap-1").children(
      links.map((link) =>
        h.li.key(link.href).class("relative").children(
          h.a
            .class(
              "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:border-site-accent data-[active=true]:bg-site-accent data-[active=true]:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring relative flex h-[30px] w-fit items-center gap-2 overflow-visible rounded-md border border-transparent p-2 text-left text-[0.8rem] font-medium outline-none after:absolute after:inset-x-0 after:-inset-y-1 after:z-0 after:rounded-md focus-visible:ring-2"
            )
            .attrs({
              href: link.href,
              "data-active": link.href === active ? "true" : "false",
              "aria-current": link.href === active ? "page" : undefined
            })
            .children(link.title)
        )
      )
    )
  )

/** The docs' navigation: the sections, then every component. */
const DocsNav = <Msg>(h: Html.H<Msg>, route: AppRoute) => {
  const active = hrefOf(route)
  return h.nav
    .class("flex flex-col")
    .attr("aria-label", "Docs")
    .children(SidebarGroup(h, "Sections", docsSections, active), SidebarGroup(h, "Components", docsComponents, active))
}

const fade = "from-background via-background/80 to-background/50 blur-xs"

const DocsSidebar = <Msg>(h: Html.H<Msg>, route: AppRoute) =>
  h.aside
    .class(
      "text-sidebar-foreground sticky top-[calc(var(--header-height)+0.6rem)] z-30 hidden h-[calc(100svh-10rem)] w-64 flex-col overscroll-none [--sidebar-menu-width:12rem] lg:flex"
    )
    .children(
      h.div.class("h-9"),
      h.div.class(cn("absolute top-8 z-10 h-8 w-(--sidebar-menu-width) shrink-0 bg-linear-to-b", fade)),
      h.div.class("via-border absolute top-12 right-2 bottom-0 h-full w-px bg-linear-to-b from-transparent to-transparent"),
      h.div
        .class("mx-auto flex min-h-0 w-(--sidebar-menu-width) flex-1 flex-col overflow-x-hidden overflow-y-auto px-2 [scrollbar-width:none]")
        .children(
          DocsNav(h, route),
          h.div.class(cn("sticky -bottom-1 z-10 h-16 shrink-0 bg-linear-to-t", fade))
        )
    )

export interface TocEntry {
  readonly level: number
  readonly text: string
  readonly id: string
}

const TocEntrySchema = Schema.Struct({ level: Schema.Number, text: Schema.String, id: Schema.String })

/** Reports the heading nearest the top of the viewport. */
const WatchHeadings = Mount.makeStream("WatchTocHeadings", { args: { ids: Schema.Array(Schema.String) } }, (_node: HTMLElement, { ids }) =>
  Stream.callback<string>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) if (entry.isIntersecting) Queue.offerUnsafe(queue, entry.target.id)
          },
          { rootMargin: "0% 0% -80% 0%" }
        )
        for (const id of ids) {
          const heading = document.getElementById(id)
          if (heading !== null) observer.observe(heading)
        }
        return observer
      }),
      (observer) => Effect.sync(() => observer.disconnect())
    )
  ))

/** "On This Page", highlighting the heading nearest the top of the viewport. */
const DocsToc = Html.component({
  name: "DocsToc",
  props: Schema.Struct({ toc: Schema.Array(TocEntrySchema) }),
  model: Schema.Struct({ active: Schema.optional(Schema.String) }),
  message: Schema.Struct({ _tag: Schema.Literal("ScrolledToHeading"), id: Schema.String })
}).make({
  init: () => ({}),
  update: ($, { id }) => (id === $.model.active ? $.model : $.evolve({ active: id })),
  view: (h, model) =>
    h.div
      .class("flex flex-col gap-2 p-4 pt-0 text-sm")
      .onMount(
        WatchHeadings({ ids: h.props.toc.map((entry) => entry.id) }).pipe(
          Mount.map((id) => ({ _tag: "ScrolledToHeading" as const, id }))
        )
      )
      .children(
        h.p.class("text-muted-foreground bg-background sticky top-0 h-6 text-xs").children("On This Page"),
        h.props.toc.map((entry) =>
          h.a
            .key(entry.id)
            .class(
              "text-muted-foreground hover:text-foreground data-[active=true]:text-foreground text-[0.8rem] transition-colors data-[active=true]:font-medium data-[depth=3]:pl-4 data-[depth=4]:pl-6"
            )
            .attrs({
              href: `#${entry.id}`,
              "data-active": entry.id === model.active ? "true" : "false",
              "data-depth": String(entry.level)
            })
            .children(entry.text)
        )
      )
})

/** The file a docs page is written in, for "Edit this page". */
const sourceOf = (route: AppRoute) =>
  route._tag === "Doc"
    ? `src/docs/${route.params.slug}.md`
    : route._tag === "Component"
    ? componentDocs.has(route.params.name)
      ? `src/docs/components/${route.params.name}.md`
      : `registry/items/${route.params.name}.json`
    : "src/pages/docs/components/ComponentsPage.ts"

const tocFooterLink =
  "text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-[0.8rem] transition-colors [&_svg]:size-3"

const TableOfContents = <Msg>(h: Html.H<Msg>, route: AppRoute, toc: ReadonlyArray<TocEntry>) =>
  h.div
    .class(
      "sticky top-[calc(var(--header-height)+1px)] z-30 ml-auto hidden h-[calc(100svh-var(--footer-height)+2rem)] w-72 shrink-0 flex-col gap-4 overflow-hidden overscroll-none pb-8 xl:flex"
    )
    .children(
      h.div.class("h-(--top-spacing) shrink-0"),
      toc.length > 0 &&
        h.nav
          .class("mx-8 overflow-y-auto border-b [scrollbar-width:none]")
          .attr("aria-label", "On this page")
          .children(DocsToc(h, { key: hrefOf(route), props: { toc } })),
      h.div.class("mx-8 flex flex-col gap-2").children(
        h.a
          .class(tocFooterLink)
          .attrs({ href: `${LINK.GITHUB_EDIT}/${sourceOf(route)}`, target: "_blank", rel: "noopener noreferrer" })
          .children(Icon(h, SquarePenIcon), "Edit this page"),
        h.a
          .class(tocFooterLink)
          .attrs({ href: LINK.X_SHADCN_LABS, target: "_blank", rel: "noopener noreferrer" })
          .children(XIcon(h), "Follow @shadcnlabs"),
        h.a
          .class(tocFooterLink)
          .attrs({ href: LINK.DISCORD, target: "_blank", rel: "noopener noreferrer" })
          .children(DiscordIcon(h), "Join community")
      )
    )

/** The site's `secondary` button: fixed, whatever style the components are shown in. */
const secondary =
  "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:ring-ring/50 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

const NavIconLink = <Msg>(h: Html.H<Msg>, link: NavLink, direction: "previous" | "next") =>
  h.a
    .class(cn(secondary, "size-8 md:size-7"))
    .attrs({ href: link.href, title: `${direction === "previous" ? "Previous" : "Next"} page: ${link.title}` })
    .children(
      Icon(h, direction === "previous" ? ArrowLeftIcon : ArrowRightIcon),
      h.span.class("sr-only").children(direction === "previous" ? "Previous" : "Next")
    )

/** The secondary badge, for a page's links to its kit component. */
const badgeLink =
  "bg-secondary text-secondary-foreground hover:bg-secondary/90 inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors [&_svg]:pointer-events-none [&_svg]:size-3"

export interface DocsLayoutOptions<C> {
  readonly route: AppRoute
  readonly title: string
  readonly description?: string | undefined
  /** External links under the description, as secondary badges. */
  readonly links?: ReadonlyArray<NavLink> | undefined
  readonly toc: ReadonlyArray<TocEntry>
  readonly children: C
}

/** The docs' columns: navigation, the page, and its table of contents, as on shadcn-remix. */
export const DocsLayout = <Msg, C extends View.Children<Msg>>(h: Html.H<Msg>, options: DocsLayoutOptions<C>) => {
  const index = pages.findIndex((page) => page.href === hrefOf(options.route))
  const previous = index > 0 ? pages[index - 1] : undefined
  const next = index >= 0 ? pages[index + 1] : undefined
  return h.main.class("flex flex-1 flex-col").children(
    h.div.class("mx-auto flex w-full flex-1 flex-col px-2").children(
      h.div
        .class(
          "flex min-h-min flex-1 items-start [--top-spacing:0px] lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:[--top-spacing:1rem]"
        )
        .children(
          DocsSidebar(h, options.route),
          h.div.class("h-full w-full").children(
            h.div.class("flex items-stretch text-[1.05rem] sm:text-[15px] xl:w-full").attr("data-slot", "docs").children(
              h.div.class("flex min-w-0 flex-1 flex-col").children(
                h.div.class("h-(--top-spacing) shrink-0"),
                h.div
                  .class("text-(--docs-foreground) mx-auto flex w-full max-w-2xl min-w-0 flex-1 flex-col gap-8 px-4 py-6 md:px-0 lg:py-8")
                  .children(
                    h.div.class("flex flex-col gap-2").children(
                      h.div.class("flex items-center justify-between").children(
                        h.h1
                          .class("scroll-m-20 text-4xl font-semibold tracking-tight sm:text-3xl xl:text-4xl")
                          .children(options.title),
                        h.div.class("ml-auto flex gap-2").children(
                          previous !== undefined && NavIconLink(h, previous, "previous"),
                          next !== undefined && NavIconLink(h, next, "next")
                        )
                      ),
                      options.description !== undefined &&
                        h.p.class("text-muted-foreground text-[1.05rem] text-balance sm:text-base").children(options.description),
                      options.links !== undefined && options.links.length > 0 &&
                        h.div.class("flex items-center gap-2 pt-4").children(
                          options.links.map((link) =>
                            h.a
                              .key(link.href)
                              .class(badgeLink)
                              .attrs({ href: link.href, target: "_blank", rel: "noopener noreferrer" })
                              .children(link.title, Icon(h, ArrowUpRightIcon))
                          )
                        )
                    ),
                    h.div.class("w-full flex-1").children(options.children)
                  ),
                h.div.class("mx-auto hidden h-16 w-full max-w-2xl items-center gap-2 px-4 sm:flex md:px-0").children(
                  previous !== undefined &&
                    h.a.class(cn(secondary, "h-8 px-3")).attr("href", previous.href).children(Icon(h, ArrowLeftIcon), previous.title),
                  next !== undefined &&
                    h.a.class(cn(secondary, "ml-auto h-8 px-3")).attr("href", next.href).children(next.title, Icon(h, ArrowRightIcon))
                )
              ),
              TableOfContents(h, options.route, options.toc)
            )
          )
        )
    )
  )
}
