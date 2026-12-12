import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowLeftIcon, CheckIcon, ChevronRightIcon, Loader2Icon, XIcon } from "@/registry/new-york/lib/icons"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { Input } from "@/registry/new-york/ui/input"
import { GithubIcon, LogoMark, ShadcnWeeklyIcon, XIcon as XBrandIcon } from "#site/components/BrandIcons"
import { LINK, SITE, withUtm } from "#site/site"

const PROMPT_DELAY_MS = 15_000
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000
const DISMISSED_KEY = "shadcn-effect:subscribe-prompt-dismissed"
const SOURCE = "shadcn-effect"
const EMAIL_FIELD_ID = "subscribe-prompt-email"
const WEEKLY_CARD_ID = "subscribe-prompt-weekly-card"
/*
 * The confirmation replaces the form (and its focused Subscribe button), so it
 * takes focus itself: screen readers announce it and the next Tab reaches
 * "Read the latest issue".
 */
const SUCCESS_TITLE_ID = "subscribe-prompt-weekly-title"

const wasRecentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISSED_KEY))
    return at > 0 && at <= Date.now() && Date.now() - at < DISMISS_MS
  } catch {
    return false
  }
}

const SubscribePromptMessage = UiSchema.TaggedEnum({
  ReachedPromptDelay: {},
  DismissedElsewhere: {},
  PressedEscape: {},
  ClickedDismiss: {},
  ClickedWeekly: {},
  ClickedBack: {},
  UpdatedEmail: { value: Schema.String },
  UpdatedWebsite: { value: Schema.String },
  SubmittedEmail: {},
  CompletedSubscribe: { ok: Schema.Boolean, message: Schema.String }
})

type Watched = "Delay" | "Escape" | "Elsewhere"

/**
 * After the delay, opens the prompt unless it was dismissed in the last week.
 * Also reports Escape, and a dismissal in another tab.
 */
const WatchPrompt = Mount.makeStream("WatchSubscribePrompt", {}, (node: HTMLElement) =>
  Stream.callback<Watched>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        // Recheck at open time: another tab may have dismissed the prompt while the timer was pending.
        const timer = wasRecentlyDismissed()
          ? undefined
          : window.setTimeout(() => {
              if (!wasRecentlyDismissed()) Queue.offerUnsafe(queue, "Delay")
            }, PROMPT_DELAY_MS)
        const onKeyDown = (event: KeyboardEvent) => {
          if (event.key !== "Escape" || event.defaultPrevented) return
          // an Escape meant for a search box or a menu elsewhere leaves the prompt alone
          const active = document.activeElement
          if (active && active !== document.body && !node.contains(active)) return
          Queue.offerUnsafe(queue, "Escape")
        }
        const onStorage = (event: StorageEvent) => {
          if (event.key === DISMISSED_KEY && wasRecentlyDismissed()) Queue.offerUnsafe(queue, "Elsewhere")
        }
        document.addEventListener("keydown", onKeyDown)
        window.addEventListener("storage", onStorage)
        return () => {
          window.clearTimeout(timer)
          document.removeEventListener("keydown", onKeyDown)
          window.removeEventListener("storage", onStorage)
        }
      }),
      (detach) => Effect.sync(detach)
    )
  ))

/** Hides the prompt for a week; storage can be unavailable, and then it only closes for this visit. */
const RememberDismissal = Command.make("RememberSubscribeDismissal", {}, () =>
  Effect.sync(() => {
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()))
    } catch {
      // Storage unavailable (private browsing).
    }
  }))

/** Focuses an element once the view that holds it is visible: the email field, or the card on the way back. */
const FocusElement = Command.make("FocusSubscribePromptElement", { args: { id: Schema.String } }, ({ id }) =>
  Effect.sync(() => {
    requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }))
  }))

/** Posts to `/api/subscribe`, which forwards to the central Shadcn Weekly API. */
const Subscribe = Command.make(
  "SubscribeToShadcnWeekly",
  { args: { email: Schema.String, website: Schema.String } },
  ({ email, website }) =>
    Effect.promise(async () => {
      try {
        const response = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, page: location.pathname, source: SOURCE, website })
        })
        const result = (await response.json().catch(() => null)) as { message?: string } | null
        return SubscribePromptMessage.CompletedSubscribe({
          ok: response.ok,
          message: result?.message ?? "Something went wrong. Please try again."
        })
      } catch {
        return SubscribePromptMessage.CompletedSubscribe({ ok: false, message: "Network error. Please try again." })
      }
    })
)

/** Shadcn Weekly's brand blue, from its app icon. */
const weeklyCta =
  "border-0 bg-linear-to-b from-[#41a4ff] to-[#0082fb] text-white shadow-sm hover:brightness-110 focus-visible:ring-[#0082fb]/40"

const cornerButton =
  "text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring absolute top-3 z-10 grid size-8 place-items-center rounded-full transition-colors outline-none focus-visible:ring-2"

/*
 * Both views share one grid cell, so the card is always as tall as the taller
 * view and never resizes; the hidden one is invisible and inert. A view that
 * becomes active slides in from the direction of travel with a strong ease-out
 * (reduced motion only fades); the first open shows the main view as is.
 */
const viewEnter = {
  forward:
    "animate-in fade-in-0 slide-in-from-right-10 duration-[280ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:slide-in-from-right-0",
  back: "animate-in fade-in-0 slide-in-from-left-10 duration-[280ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:slide-in-from-left-0",
  instant: ""
} as const

const viewClass = (active: boolean, mode: keyof typeof viewEnter) =>
  `flex flex-col gap-3 p-4 [grid-area:1/1] ${active ? viewEnter[mode] : "invisible"}`

/**
 * Site-wide, non-modal "Liking shadcn-effect so far?" prompt, as on every
 * Shadcn Labs site. It slides in after a short delay. The main view puts the
 * project first (star the repo, follow Shadcn Labs on X) with a Shadcn Weekly
 * card below; the card moves the whole prompt to a signup view, and back
 * returns. Only the close button or Escape on the main view dismisses it,
 * which hides it for a week.
 */
export const SubscribePrompt = Html.component({
  name: "SubscribePrompt",
  model: Schema.Struct({
    open: Schema.Boolean,
    view: Schema.Literals(["main", "weekly"]),
    viewMode: Schema.Literals(["forward", "back", "instant"]),
    email: Schema.String,
    website: Schema.String,
    status: Schema.Literals(["idle", "loading", "success", "error"]),
    message: Schema.String
  }),
  message: SubscribePromptMessage
}).make({
  init: () => ({
    open: false,
    view: "main" as const,
    viewMode: "instant" as const,
    email: "",
    website: "",
    status: "idle" as const,
    message: ""
  }),
  update: {
    ReachedPromptDelay: ($) => $.evolve({ open: true }),
    DismissedElsewhere: ($) => $.evolve({ open: false }),
    PressedEscape: ($) => {
      if (!$.model.open) return $.model
      if ($.model.view === "weekly") {
        // stay on the signup while it is sending, so its confirmation is seen
        if ($.model.status === "loading") return $.model
        return $.evolve({
          view: "main",
          viewMode: "back",
          ...($.model.status === "error" ? { status: "idle" as const, message: "" } : {})
        }).run(FocusElement.make({ id: WEEKLY_CARD_ID }).pipe(Command.asNoop))
      }
      return $.evolve({ open: false }).run(RememberDismissal.make().pipe(Command.asNoop))
    },
    ClickedDismiss: ($) => $.evolve({ open: false }).run(RememberDismissal.make().pipe(Command.asNoop)),
    ClickedWeekly: ($) =>
      $.evolve({ view: "weekly", viewMode: "forward" }).run(
        FocusElement.make({ id: $.model.status === "success" ? SUCCESS_TITLE_ID : EMAIL_FIELD_ID }).pipe(
          Command.asNoop
        )
      ),
    ClickedBack: ($) =>
      $.model.status === "loading"
        ? $.model
        : $.evolve({
            view: "main",
            viewMode: "back",
            ...($.model.status === "error" ? { status: "idle" as const, message: "" } : {})
          }).run(FocusElement.make({ id: WEEKLY_CARD_ID }).pipe(Command.asNoop)),
    UpdatedEmail: ($, { value }) =>
      $.model.status === "error" ? $.evolve({ email: value, status: "idle", message: "" }) : $.evolve({ email: value }),
    UpdatedWebsite: ($, { value }) => $.evolve({ website: value }),
    SubmittedEmail: ($) => {
      const email = $.model.email.trim()
      if (email === "") return $.evolve({ status: "error", message: "Enter your email address." })
      return $.evolve({ status: "loading", message: "" }).run(Subscribe.make({ email, website: $.model.website }))
    },
    CompletedSubscribe: ($, { ok, message }) =>
      ok
        ? $.evolve({ status: "success", message, email: "" }).run(
            RememberDismissal.make().pipe(Command.asNoop),
            FocusElement.make({ id: SUCCESS_TITLE_ID }).pipe(Command.asNoop)
          )
        : $.evolve({ status: "error", message })
  },
  view: (h, model) => {
    const onMain = model.view === "main"

    const main = h.div
      .class(viewClass(onMain, model.viewMode))
      .attrs({ inert: onMain ? undefined : "" })
      .children(
        LogoMark(h, { id: "subscribe-prompt", class: "size-6" }),
        h.div.class("flex flex-col gap-1").children(
          h.h2
            .class("text-[17px] font-semibold tracking-tight text-balance")
            .attr("id", "subscribe-prompt-main-title")
            .children(`Liking ${SITE.NAME} so far?`),
          h.p
            .class("text-muted-foreground text-sm text-pretty")
            .attr("id", "subscribe-prompt-main-description")
            .children("Star the repo and follow Shadcn Labs on X for new components and releases.")
        ),
        h.div.class("grid grid-cols-2 gap-2").children(
          h.a
            .class(buttonVariants(), "justify-center")
            .attrs({
              href: withUtm(LINK.GITHUB),
              target: "_blank",
              rel: "noreferrer",
              "aria-label": `Star ${SITE.NAME} on GitHub`
            })
            .children(GithubIcon(h, { class: "size-4" }), "Star"),
          h.a
            .class(buttonVariants({ variant: "outline" }), "justify-center")
            .attrs({
              href: withUtm(LINK.X_SHADCN_LABS),
              target: "_blank",
              rel: "noreferrer",
              "aria-label": "Follow Shadcn Labs on X"
            })
            .children(XBrandIcon(h, { class: "size-3.5" }), "Follow")
        ),
        h.button
          .class(
            weeklyCta,
            "flex w-full items-center gap-3 rounded-xl p-1.5 pr-2.5 text-left transition-[filter,scale] duration-150 ease-out outline-none focus-visible:ring-[3px] active:scale-[0.97]"
          )
          .attrs({ type: "button", id: WEEKLY_CARD_ID })
          .on("click", SubscribePromptMessage.ClickedWeekly())
          .children(
            h.span
              .class("grid size-10 shrink-0 place-items-center rounded-lg bg-white/15")
              .children(ShadcnWeeklyIcon(h, { id: "subscribe-prompt-card", class: "size-6 rounded-md ring-1 ring-white/30" })),
            h.span.class("flex min-w-0 flex-1 flex-col").children(
              h.span.class("text-[15px] leading-tight font-semibold").children("Get Shadcn Weekly"),
              h.span.class("text-[13px] leading-snug text-white/80").children("The best of shadcn, every Monday")
            ),
            Icon(h, ChevronRightIcon, { class: "size-4 shrink-0" })
          )
      )

    const signup = [
      h.div.class("flex flex-col gap-1").children(
        h.h2
          .class("text-[17px] font-semibold tracking-tight text-balance")
          .attr("id", "subscribe-prompt-weekly-title")
          .children("The best of shadcn, every Monday"),
        h.p
          .class("text-muted-foreground text-sm text-pretty")
          .attr("id", "subscribe-prompt-weekly-description")
          .children(
            "News, tutorials and tools from the ecosystem. See the ",
            h.a
              .class("font-medium underline underline-offset-4")
              .attrs({ href: withUtm(LINK.SHADCN_WEEKLY_LATEST_ISSUE), target: "_blank", rel: "noreferrer" })
              .children("latest issue"),
            "."
          )
      ),
      h.form
        .class("flex flex-col gap-2")
        .on("submit", () => SubscribePromptMessage.SubmittedEmail(), { preventDefault: true })
        .children(
          h.input
            .class("hidden")
            .attrs({ type: "text", name: "website", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" })
            .value(model.website)
            .on("input", ({ value }) => SubscribePromptMessage.UpdatedWebsite({ value })),
          Input(h, {
            class: "h-9",
            props: { value: model.email, disabled: model.status === "loading" },
            onUpdate: ({ value }) => SubscribePromptMessage.UpdatedEmail({ value })
          }).attrs({
            id: EMAIL_FIELD_ID,
            type: "email",
            name: "email",
            required: "",
            maxlength: "254",
            autocomplete: "email",
            inputmode: "email",
            placeholder: "you@example.com",
            "aria-label": "Email address for Shadcn Weekly",
            "aria-invalid": model.status === "error" ? "true" : undefined
          }),
          h.button
            .class(buttonVariants(), weeklyCta, "w-full")
            .attrs({ type: "submit", disabled: model.status === "loading" ? "" : undefined })
            .children(
              ...(model.status === "loading"
                ? [Icon(h, Loader2Icon, { class: "animate-spin" }), "Subscribing"]
                : ["Subscribe"])
            ),
          // The central API's message (already subscribed, rate limited) takes the helper's place.
          model.status === "error" && model.message !== ""
            ? h.p.class("text-destructive -mt-1 text-center text-xs").attr("role", "alert").children(model.message)
            : h.p.class("text-muted-foreground -mt-1 text-center text-xs").children("Free, no spam, unsubscribe anytime.")
        )
    ]

    // The confirmation takes over the view, centred in the space the form used.
    const success = h.div.class("flex flex-1 flex-col items-center justify-center gap-4 text-center").children(
      h.span
        .class("grid size-10 place-items-center rounded-full bg-[#0082fb]/10 text-[#0082fb]")
        .children(Icon(h, CheckIcon, { class: "size-5 [stroke-width:2.5]" })),
      h.el("output").attrs({ class: "flex flex-col gap-1" }).children(
        h.h2
          .class("text-[17px] font-semibold tracking-tight text-balance outline-none")
          .attrs({ id: SUCCESS_TITLE_ID, tabindex: "-1" })
          .children("Thanks for subscribing!"),
        h.span
          .class("text-muted-foreground text-sm text-balance")
          .attr("id", "subscribe-prompt-weekly-description")
          .children(
            "We've sent you an email to ",
            h.strong.class("text-foreground font-medium").children("confirm your address"),
            ". If you don't see it, check your spam."
          )
      ),
      h.a
        .class(buttonVariants({ variant: "outline" }), "w-full")
        .attrs({ href: withUtm(LINK.SHADCN_WEEKLY_LATEST_ISSUE), target: "_blank", rel: "noreferrer" })
        .children("Read the latest issue")
    )

    const weekly = h.div
      .class(viewClass(!onMain, model.viewMode))
      .attrs({ inert: onMain ? "" : undefined })
      .children(
        h.div.class("flex h-6 items-center justify-center gap-2").children(
          ShadcnWeeklyIcon(h, { id: "subscribe-prompt-header", class: "size-5 shrink-0" }),
          h.span.class("text-sm font-semibold tracking-tight").children("Shadcn Weekly")
        ),
        ...(model.status === "success" ? [success] : signup)
      )

    return h.div
      .class("contents")
      .onMount(
        WatchPrompt().pipe(
          Mount.map((event) => {
            if (event === "Delay") return SubscribePromptMessage.ReachedPromptDelay()
            if (event === "Escape") return SubscribePromptMessage.PressedEscape()
            return SubscribePromptMessage.DismissedElsewhere()
          })
        )
      )
      .children(
        model.open
          ? h.el("dialog")
              .attrs({
                class:
                  "bg-popover text-popover-foreground fixed right-4 bottom-4 left-auto z-50 m-0 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-x-hidden overflow-y-auto rounded-2xl border p-0 shadow-xl animate-in fade-in-0 slide-in-from-bottom-6 duration-[350ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:slide-in-from-bottom-0 sm:right-6 sm:bottom-6 sm:max-h-[calc(100dvh-3rem)] sm:w-[22rem] print:hidden",
                open: "",
                "aria-labelledby": `subscribe-prompt-${model.view}-title`,
                "aria-describedby": `subscribe-prompt-${model.view}-description`
              })
              .children(
                onMain
                  ? null
                  : h.button
                      .class(cornerButton, "left-3 disabled:opacity-50")
                      .attrs({
                        type: "button",
                        "aria-label": "Back",
                        disabled: model.status === "loading" ? "" : undefined
                      })
                      .on("click", SubscribePromptMessage.ClickedBack())
                      .children(Icon(h, ArrowLeftIcon, { class: "size-4" })),
                h.button
                  .class(cornerButton, "right-3")
                  .attrs({ type: "button", "aria-label": "Dismiss" })
                  .on("click", SubscribePromptMessage.ClickedDismiss())
                  .children(Icon(h, XIcon, { class: "size-4" })),
                h.div.class("relative grid overflow-hidden").children(main, weekly)
              )
          : null
      )
  }
})
