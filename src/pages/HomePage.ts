import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowRightIcon, CheckIcon, CopyIcon, LayoutGridIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { SITE_URL } from "@/registry/meta"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { items } from "#site/registry"
import { AppRoute } from "#site/routes"
import { STATIC_PAGES } from "#site/seo/config"
import { breadcrumbs, pageHead } from "#site/seo/head"
import { MessageScrollerDemo } from "./home/Chat"
import { CommandBox } from "./home/CommandBox"
import { ClaimableBalance, ContributionHistory, DividendIncome, NewMilestone, PayoutThreshold } from "./home/Finance"
import { NotificationSettings, PaymentMethods } from "./home/Payments"
import { ComponentSampler, SavingsTargets, ShowcaseNavigation } from "./home/Sampler"
import { AccountAccess, AnalyticsCard, EmptyDistributeTrack, PowerUsage, QrConnect } from "./home/Studio"

const registry = `${SITE_URL}/r/`

/** Every installable component, alphabetical, for the command box to cycle through. */
const names = items.map((item) => item.name).toSorted((a, b) => a.localeCompare(b, "en"))

const prompt =
  `Use the shadcn-effect registry (${SITE_URL}/r/registry.json) to add Effect UI components to my app. ` +
  `Install with \`npx shadcn@latest add ${registry}<name>.json\`; components land in components/ui as plain TypeScript on effect/ui, ` +
  "and need effect@^4.2.0."

const CopyPromptMessage = UiSchema.TaggedEnum({ ClickedCopy: {}, SucceededCopy: {}, ClearedCopied: {} })

const CopyPrompt = Command.make("CopyPrompt", {}, () =>
  Effect.tryPromise(() => navigator.clipboard.writeText(prompt)).pipe(
    Effect.as(CopyPromptMessage.SucceededCopy()),
    Effect.orElseSucceed(() => CopyPromptMessage.ClearedCopied())
  ))

const ClearCopied = Command.make("ClearCopiedPrompt", {}, () => Effect.sleep("2 seconds").pipe(Effect.as(CopyPromptMessage.ClearedCopied())))

/** Copies a prompt that teaches a coding agent to use the registry. */
const CopyPromptButton = Html.component({
  name: "CopyPromptButton",
  model: Schema.Struct({ copied: Schema.Boolean }),
  message: CopyPromptMessage
}).make({
  init: () => ({ copied: false }),
  update: {
    ClickedCopy: ($) => $.run(CopyPrompt.make()),
    SucceededCopy: ($) => $.evolve({ copied: true }).run(ClearCopied.make()),
    ClearedCopied: ($) => $.evolve({ copied: false })
  },
  view: (h, model) =>
    h.button
      .class("text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors [&_svg]:size-3.5")
      .attrs({ type: "button" })
      .on("click", CopyPromptMessage.ClickedCopy())
      .children(Icon(h, model.copied ? CheckIcon : CopyIcon), model.copied ? "Copied" : "Copy prompt for your agent")
})

const stack = "flex flex-col gap-(--gap)"

export const HomePage = Html.component({
  name: "HomePage",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [...pageHead({ description: STATIC_PAGES.home.description, path: STATIC_PAGES.home.path }), breadcrumbs([{ name: "Home", path: "/" }])],
  view: (h) =>
    h.main.class("flex flex-1 flex-col").children(
      h.section.class("relative mx-auto w-full max-w-screen-2xl px-6").children(
        h.div.class("flex flex-col items-center gap-4 py-8 text-center md:py-16 lg:py-20").children(
          h.h1
            .class(
              "from-foreground via-foreground to-foreground/65 max-w-4xl bg-linear-to-b bg-clip-text text-3xl leading-tight font-semibold tracking-tight text-balance text-transparent lg:leading-[1.1] xl:text-5xl xl:tracking-tighter"
            )
            .children("The Foundation for your Design System"),
          h.p.class("text-foreground max-w-3xl text-base text-balance sm:text-lg").children(
            "A set of beautifully designed components that you can customize, extend, and build on. Start here then make it your own. Open Source. Open Code."
          ),
          h.div.class("mt-4 flex w-full justify-center").children(CommandBox(h, { props: { registry, names } })),
          h.div.class("mt-4 flex flex-wrap items-center justify-center gap-4").children(
            h.a
              .class(cn(buttonVariants({ size: "lg" }), "max-sm:[&_svg]:hidden"))
              .attr("href", AppRoute.print(AppRoute.Doc({ params: { slug: "installation" } })))
              .children("Get Started", Icon(h, ArrowRightIcon)),
            h.a
              .class(cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:[&_svg]:hidden"))
              .attr("href", AppRoute.print(AppRoute.Components()))
              .children(Icon(h, LayoutGridIcon), "Browse Components")
          ),
          CopyPromptButton(h, {})
        )
      ),
      // A muted band of working cards, cut off under a fade, in the picked style and font.
      h.section
        .class(
          "bg-muted dark:bg-background relative flex w-full flex-col overflow-hidden p-12 pb-0 [--gap:2rem] lg:p-6 lg:pb-0 lg:[--gap:1.5rem] min-[118.75rem]:p-12 min-[118.75rem]:pb-0 min-[118.75rem]:[--gap:2.5rem]"
        )
        .attr("aria-label", "Component showcase")
        .children(
          h.div
            .class("from-background via-muted pointer-events-none absolute inset-x-0 top-0 z-1 h-[30rem] bg-linear-to-b to-transparent dark:hidden")
            .attr("aria-hidden", "true"),
          h.div
            .class(
              "relative z-10 mx-auto grid w-full grid-cols-1 gap-(--gap) md:max-w-3xl md:grid-cols-2 lg:max-w-none lg:grid-cols-3 xl:max-w-[1600px] min-[87.5rem]:grid-cols-4 2xl:max-w-[1900px] min-[118.75rem]:grid-cols-5"
            )
            .children(
              h.div.class(stack).children(ComponentSampler(h, {}), ShowcaseNavigation(h), SavingsTargets(h)),
              h.div.class(cn(stack, "max-lg:hidden")).children(ContributionHistory(h, {}), ClaimableBalance(h), DividendIncome(h)),
              h.div.class(cn(stack, "max-[87.5rem]:hidden")).children(NewMilestone(h, {}), PayoutThreshold(h, {}), AccountAccess(h)),
              h.div.class(cn(stack, "max-md:hidden")).children(QrConnect(h), MessageScrollerDemo(h, {}), PaymentMethods(h, {})),
              h.div
                .class(cn(stack, "max-[118.75rem]:hidden"))
                .children(EmptyDistributeTrack(h), AnalyticsCard(h), NotificationSettings(h, {}), PowerUsage(h))
            ),
          h.div
            .class(
              "from-background via-muted/80 dark:via-background/80 pointer-events-none absolute inset-x-0 bottom-0 z-20 h-48 bg-linear-to-t to-transparent lg:h-80 xl:h-64"
            )
            .attr("aria-hidden", "true")
        )
    )
})
