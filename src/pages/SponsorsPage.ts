import { Head, Mount, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { Icon } from "#site/components/icon"
import { ExternalLinkIcon, HeartIcon, PlusIcon, StarIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { GITHUB, LINK, SITE, withUtm } from "#site/site"

interface Sponsor {
  readonly name: string
  readonly href: string
  readonly logo?: string
}

interface Tier {
  readonly name: string
  readonly slots: number
  readonly sponsors: ReadonlyArray<Sponsor>
  readonly colors: { readonly bg: string; readonly border: string; readonly slotBg: string; readonly slotBorder: string; readonly text: string }
}

/** Sponsor tiers, as on the other Shadcn Labs sites. Add sponsors to a tier's `sponsors`. */
const TIERS: ReadonlyArray<Tier> = [
  {
    name: "Gold",
    slots: 3,
    sponsors: [],
    colors: {
      bg: "linear-gradient(145deg, #d4a84b 0%, #f5d98a 30%, #c9952e 60%, #e8c55a 100%)",
      border: "#c9952e",
      slotBg: "rgba(212, 168, 75, 0.08)",
      slotBorder: "rgba(201, 149, 46, 0.25)",
      text: "#5c3d0e"
    }
  },
  {
    name: "Silver",
    slots: 3,
    sponsors: [],
    colors: {
      bg: "linear-gradient(145deg, #a8a8a8 0%, #d4d4d4 30%, #8a8a8a 60%, #c0c0c0 100%)",
      border: "#8a8a8a",
      slotBg: "rgba(168, 168, 168, 0.06)",
      slotBorder: "rgba(138, 138, 138, 0.2)",
      text: "#2a2a2a"
    }
  },
  {
    name: "Bronze",
    slots: 3,
    sponsors: [],
    colors: {
      bg: "linear-gradient(145deg, #b5745a 0%, #d4956e 30%, #8c5a3e 60%, #c98a68 100%)",
      border: "#8c5a3e",
      slotBg: "rgba(181, 116, 90, 0.06)",
      slotBorder: "rgba(140, 90, 62, 0.2)",
      text: "#3d1e0e"
    }
  }
]

const description = "Support shadcn-effect — shadcn/ui for Effect UI. Sponsor tiers, stargazers, and how to contribute."

/** pdfcn's `container`: a centred 1400px column. */
const container = "mx-auto w-full max-w-[1400px] px-4 lg:px-8"
const narrow = "flex max-w-2xl flex-col"
const note = "text-muted-foreground text-sm text-balance"

/** The site's own button looks: fixed, whatever style the components are shown in. */
const button =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
const primary = cn(button, "bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4")
const outline = cn(button, "bg-background hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 h-9 border px-4 shadow-xs")

const Stargazer = Schema.Struct({ login: Schema.String, avatar_url: Schema.String })
type Stargazer = typeof Stargazer.Type

/** GitHub pages of 100 stargazers fetched at most, like the other Shadcn Labs sponsors pages. */
const STARGAZER_PAGES = 5

const isStargazer = (value: unknown): value is Stargazer =>
  value !== null && typeof value === "object" && "login" in value && typeof value.login === "string" &&
  "avatar_url" in value && typeof value.avatar_url === "string"

// The page is prerendered, so the stargazers come from GitHub in the browser, once mounted.
const FetchStargazers = Mount.make("FetchStargazers", {}, () =>
  Effect.promise(async (): Promise<ReadonlyArray<Stargazer>> => {
    const list: Array<Stargazer> = []
    try {
      for (let page = 1; page <= STARGAZER_PAGES; page += 1) {
        const response = await fetch(`${LINK.GITHUB_API}/stargazers?per_page=100&page=${page}`, {
          headers: { Accept: "application/vnd.github+json" }
        })
        if (!response.ok) break
        const data: unknown = await response.json()
        if (!Array.isArray(data)) break
        list.push(...data.filter(isStargazer).map(({ login, avatar_url }) => ({ login, avatar_url })))
        if (data.length < 100) break
      }
    } catch {
      // A network error or the rate limit: keep the pages fetched so far.
    }
    return list.filter((user) => user.login !== GITHUB.user)
  }))

const SponsorsPageMessage = UiSchema.TaggedEnum({ CompletedFetchStargazers: { stargazers: Schema.Array(Stargazer) } })

const SponsorTier = <Msg>(h: Html.H<Msg>, tier: Tier) => {
  const { colors } = tier
  const empty = Math.max(0, tier.slots - tier.sponsors.length)
  const rivet = `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.5), transparent 50%), ${colors.bg}`
  const rivetClass =
    "absolute top-1/2 size-2 -translate-y-1/2 rounded-full border border-black/15 shadow-[inset_0_1px_2px_rgba(0,0,0,0.3),inset_0_-1px_1px_rgba(255,255,255,0.2),0_1px_1px_rgba(255,255,255,0.15)]"
  return h.div.key(tier.name).class("flex flex-col gap-3 py-6 first-of-type:pt-0").children(
    h.div
      .class(
        "relative flex items-center justify-center rounded-[calc(var(--radius)-2px)] px-8 py-2.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),inset_0_-1px_2px_rgba(0,0,0,0.15),0_1px_3px_rgba(0,0,0,0.12)]"
      )
      .style({ background: colors.bg })
      .children(
        h.span.class(rivetClass).style({ left: "0.625rem", background: rivet }),
        h.span.class(rivetClass).style({ right: "0.625rem", background: rivet }),
        h.h3.class("text-xs font-extrabold tracking-[0.2em] uppercase").style({ color: colors.text }).children(tier.name)
      ),
    h.div
      .class("grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[repeat(var(--slots),minmax(0,1fr))]")
      .style({ "--slots": String(Math.min(tier.slots, 4)) })
      .children(
        tier.sponsors.map((sponsor) =>
          h.a
            .key(sponsor.href)
            .class("group flex items-center justify-center rounded-[calc(var(--radius)-2px)] border p-6 transition-all hover:scale-[1.02]")
            .attrs({ href: sponsor.href, target: "_blank", rel: "noopener noreferrer" })
            .style({ backgroundColor: colors.slotBg, borderColor: colors.slotBorder })
            .children(
              sponsor.logo === undefined
                ? h.span.class("text-sm font-medium").children(sponsor.name)
                : h.img.class("h-8 w-auto opacity-60 transition-opacity group-hover:opacity-100").attrs({ src: sponsor.logo, alt: sponsor.name })
            )
        ),
        Array.from({ length: empty }, (_, index) =>
          h.a
            .key(`empty-${index}`)
            .class(
              "flex items-center justify-center rounded-[calc(var(--radius)-2px)] border border-dashed p-8 transition-all hover:scale-[1.02] [&_svg]:size-5 [&_svg]:opacity-50"
            )
            .attrs({ href: LINK.SPONSOR, target: "_blank", rel: "noopener noreferrer", "aria-label": `Become a ${tier.name} sponsor` })
            .style({ borderColor: colors.slotBorder, color: colors.border })
            .children(Icon(h, PlusIcon))
        )
      )
  )
}

export const SponsorsPage = Html.component({
  name: "SponsorsPage",
  model: Schema.Struct({ stargazers: Schema.Array(Stargazer) }),
  message: SponsorsPageMessage
}).make({
  init: () => ({ stargazers: [] }),
  update: { CompletedFetchStargazers: ($, { stargazers }) => $.evolve({ stargazers }) },
  head: () => [Head.title("Sponsors"), HtmlHead.meta({ name: "description", content: description })],
  view: (h, model) =>
    h.main
      .class("flex flex-1 flex-col")
      .onMount(FetchStargazers().pipe(Mount.map((stargazers) => SponsorsPageMessage.CompletedFetchStargazers({ stargazers }))))
      .children(
        h.section.class("mx-auto w-full px-2").children(
          h.div.class(cn(container, narrow, "items-center gap-4 py-16 text-center md:py-20 lg:py-24")).children(
            h.h1
              .class(
                "from-foreground via-foreground to-foreground/65 bg-linear-to-b bg-clip-text text-4xl leading-[1.1] font-bold tracking-tight text-transparent sm:text-5xl sm:leading-none md:text-6xl"
              )
              .children("Support the project"),
            h.p.class("text-muted-foreground text-base text-balance").children(
              `${SITE.NAME} is an open registry of shadcn/ui components for Effect UI. Every component is free and that’s not changing.`
            ),
            h.p.class(note).children(
              `I’m not going to paywall features or gate components behind a sponsorship tier. But if ${SITE.NAME} made your project better, or you just like that this exists in the open, sponsoring is a nice way to say so. It helps me justify spending real time on it instead of treating it like a side-of-desk thing.`
            ),
            h.p.class(note).children(
              "Any amount is genuinely appreciated. And if money’s not your thing, starring the repo or sharing something you liked works too."
            ),
            h.a
              .class(cn(button, "bg-primary text-primary-foreground hover:bg-primary/90 mt-4 h-10 px-6 [&_svg:last-child]:size-3.5 [&_svg:last-child]:opacity-60"))
              .attrs({ href: LINK.SPONSOR, target: "_blank", rel: "noopener noreferrer" })
              .children(Icon(h, HeartIcon), "Sponsor on GitHub", Icon(h, ExternalLinkIcon))
          )
        ),
        h.section.class("mx-auto w-full px-2").children(h.div.class(cn(container, narrow)).children(TIERS.map((tier) => SponsorTier(h, tier)))),
        model.stargazers.length > 0
          ? h.section.class("mx-auto w-full px-2").children(
            h.div.class(cn(container, narrow, "pt-6")).children(
              h.div.class("bg-card text-card-foreground flex flex-col gap-4 rounded-xl border py-4").children(
                h.div.class("flex items-center gap-3 px-4").children(
                  h.h3.class("text-xs font-bold tracking-wide uppercase").children("Stargazers"),
                  h.span.class("text-muted-foreground text-xs tabular-nums").children(String(model.stargazers.length))
                ),
                h.div.class("flex flex-wrap justify-center px-4").children(
                  model.stargazers.map((user) =>
                    h.a
                      .key(user.login)
                      .class("group hover:bg-accent/50 rounded-full p-1.5 transition-colors")
                      .attrs({ href: `https://github.com/${user.login}`, target: "_blank", rel: "noopener noreferrer", title: user.login })
                      .children(
                        h.img
                          .class("ring-border group-hover:ring-foreground/30 size-9 rounded-full ring-1 transition-all group-hover:scale-110")
                          .attrs({ src: `${user.avatar_url}&s=72`, alt: user.login, width: "36", height: "36", loading: "lazy" })
                      )
                  )
                )
              )
            )
          )
          : null,
        h.section.class("mx-auto w-full px-2").children(
          h.div.class(cn(container, "flex flex-col items-center gap-4 py-16 md:py-20 lg:py-24")).children(
            h.div.class("flex flex-col items-center gap-2 text-center").children(
              h.h2.class("text-lg font-bold tracking-tight").children("Want to back the project?"),
              h.p.class(cn(note, "max-w-sm")).children(
                "Every bit helps — whether it’s a sponsorship, a star, or sharing something you found useful."
              )
            ),
            h.div.class("flex flex-wrap items-center justify-center gap-3").children(
              h.a.class(primary).attrs({ href: LINK.SPONSOR, target: "_blank", rel: "noopener noreferrer" }).children(Icon(h, HeartIcon), "Become a Sponsor"),
              h.a.class(outline).attrs({ href: withUtm(LINK.GITHUB), target: "_blank", rel: "noopener noreferrer" }).children(Icon(h, StarIcon), "Star on GitHub")
            )
          )
        )
      )
})
