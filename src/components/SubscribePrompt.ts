import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowUpRightIcon, CheckIcon, Loader2Icon, XIcon } from "@/registry/new-york/lib/icons"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { Input } from "@/registry/new-york/ui/input"
import { GithubIcon, ShadcnWeeklyIcon, XIcon as XBrandIcon } from "#site/components/BrandIcons"
import { LINK, withUtm } from "#site/site"

const PROMPT_DELAY_MS = 15_000
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000
const DISMISSED_KEY = "shadcn-effect:subscribe-prompt-dismissed"
const SOURCE = "shadcn-effect"

const wasRecentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISSED_KEY))
    return at > 0 && Date.now() - at < DISMISS_MS
  } catch {
    return false
  }
}

const SubscribePromptMessage = UiSchema.TaggedEnum({
  ReachedPromptDelay: {},
  DismissedElsewhere: {},
  PressedEscape: {},
  ClickedDismiss: {},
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
const WatchPrompt = Mount.makeStream("WatchSubscribePrompt", {}, (_node: HTMLElement) =>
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
          if (event.key === "Escape") Queue.offerUnsafe(queue, "Escape")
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

const outlineSm = buttonVariants({ variant: "outline", size: "sm" })

/**
 * The site-wide, non-modal Shadcn Weekly prompt, as on every Shadcn Labs site.
 * It slides in after a short delay; only the close button or Escape dismisses
 * it, which hides it for a week.
 */
export const SubscribePrompt = Html.component({
  name: "SubscribePrompt",
  model: Schema.Struct({
    open: Schema.Boolean,
    email: Schema.String,
    website: Schema.String,
    status: Schema.Literals(["idle", "loading", "success", "error"]),
    message: Schema.String
  }),
  message: SubscribePromptMessage
}).make({
  init: () => ({ open: false, email: "", website: "", status: "idle" as const, message: "" }),
  update: {
    ReachedPromptDelay: ($) => $.evolve({ open: true }),
    DismissedElsewhere: ($) => $.evolve({ open: false }),
    PressedEscape: ($) =>
      $.model.open ? $.evolve({ open: false }).run(RememberDismissal.make().pipe(Command.asNoop)) : $.model,
    ClickedDismiss: ($) => $.evolve({ open: false }).run(RememberDismissal.make().pipe(Command.asNoop)),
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
        ? $.evolve({ status: "success", message, email: "" }).run(RememberDismissal.make().pipe(Command.asNoop))
        : $.evolve({ status: "error", message })
  },
  view: (h, model) =>
    h.div
      .class("contents")
      .onMount(
        WatchPrompt().pipe(
          Mount.map((event) =>
            event === "Delay"
              ? SubscribePromptMessage.ReachedPromptDelay()
              : event === "Escape"
                ? SubscribePromptMessage.PressedEscape()
                : SubscribePromptMessage.DismissedElsewhere()
          )
        )
      )
      .children(
        model.open
          ? h.el("dialog")
              .attrs({
                class:
                  "bg-popover text-popover-foreground fixed right-4 bottom-4 left-auto z-50 m-0 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] flex-col gap-3 overflow-y-auto rounded-2xl border p-4 shadow-xl animate-in fade-in-0 slide-in-from-bottom-6 duration-300 motion-reduce:slide-in-from-bottom-0 sm:right-6 sm:bottom-6 sm:max-h-[calc(100dvh-3rem)] sm:w-[22rem] print:hidden",
                open: "",
                "aria-labelledby": "subscribe-prompt-title",
                "aria-describedby": "subscribe-prompt-description"
              })
              .children(
                h.div.class("flex items-center justify-between gap-3").children(
                  h.div.class("flex items-center gap-2").children(
                    ShadcnWeeklyIcon(h, { id: "subscribe-prompt", class: "size-9 shrink-0" }),
                    h.span.class("text-lg font-semibold tracking-tight").children("Shadcn Weekly")
                  ),
                  h.button
                    .class(
                      "text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:ring-ring -mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-full transition-colors outline-none focus-visible:ring-2"
                    )
                    .attrs({ type: "button", "aria-label": "Dismiss" })
                    .on("click", SubscribePromptMessage.ClickedDismiss())
                    .children(Icon(h, XIcon, { class: "size-4" }))
                ),
                h.div.class("flex flex-col gap-1").children(
                  h.h2
                    .class("text-[15px] font-semibold tracking-tight text-balance")
                    .attr("id", "subscribe-prompt-title")
                    .children("The best of shadcn, every Monday"),
                  h.p
                    .class("text-muted-foreground text-sm text-pretty")
                    .attr("id", "subscribe-prompt-description")
                    .children("News, tutorials, projects, and tools from the ecosystem. Free, every Monday, no spam.")
                ),
                h.a
                  .class("text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-xs font-medium transition-colors")
                  .attrs({ href: withUtm(LINK.SHADCN_WEEKLY_LATEST_ISSUE), target: "_blank", rel: "noreferrer" })
                  .children("Read the latest issue", Icon(h, ArrowUpRightIcon, { class: "size-3" })),
                model.status === "success"
                  ? h.el("output").attrs({ class: "bg-muted/60 flex flex-col gap-1 rounded-lg p-3" }).children(
                      h.p.class("flex items-center gap-1.5 text-sm font-medium").children(
                        Icon(h, CheckIcon, { class: "text-primary size-4" }),
                        "Check your inbox"
                      ),
                      h.p.class("text-muted-foreground text-sm").children(model.message)
                    )
                  : h.form
                      .class("flex flex-col gap-2")
                      .on("submit", () => SubscribePromptMessage.SubmittedEmail(), { preventDefault: true })
                      .children(
                        h.input
                          .class("hidden")
                          .attrs({ type: "text", name: "website", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" })
                          .value(model.website)
                          .on("input", ({ value }) => SubscribePromptMessage.UpdatedWebsite({ value })),
                        h.div
                          .class(
                            "border-input bg-background focus-within:border-ring focus-within:ring-ring/50 flex items-center gap-1 rounded-lg border p-1 transition-[color,box-shadow] focus-within:ring-[3px]"
                          )
                          .children(
                            Input(h, {
                              class: "h-8 border-0 bg-transparent px-2 shadow-none focus-visible:ring-0 dark:bg-transparent",
                              props: { value: model.email, disabled: model.status === "loading" },
                              onUpdate: ({ value }) => SubscribePromptMessage.UpdatedEmail({ value })
                            }).attrs({
                              type: "email",
                              name: "email",
                              required: "",
                              maxlength: "254",
                              autocomplete: "email",
                              inputmode: "email",
                              placeholder: "you@example.com",
                              "aria-label": "Email address",
                              "aria-invalid": model.status === "error" ? "true" : undefined
                            }),
                            h.button
                              .class(buttonVariants({ size: "sm" }), "shrink-0")
                              .attrs({ type: "submit", disabled: model.status === "loading" ? "" : undefined })
                              .children(
                                ...(model.status === "loading"
                                  ? [Icon(h, Loader2Icon, { class: "animate-spin" }), "Joining"]
                                  : ["Subscribe"])
                              )
                          ),
                        model.status === "error" && model.message !== ""
                          ? h.p.class("text-destructive text-xs").attr("role", "alert").children(model.message)
                          : null
                      ),
                h.div.class("flex gap-2").children(
                  h.a
                    .class(outlineSm, "flex-1 justify-center")
                    .attrs({
                      href: withUtm(LINK.X_SHADCN_LABS),
                      target: "_blank",
                      rel: "noreferrer",
                      "aria-label": "Follow Shadcn Labs on X"
                    })
                    .children(XBrandIcon(h, { class: "size-3.5" }), "Follow"),
                  h.a
                    .class(outlineSm, "flex-1 justify-center")
                    .attrs({
                      href: withUtm(LINK.GITHUB),
                      target: "_blank",
                      rel: "noreferrer",
                      "aria-label": "Star shadcn-effect on GitHub"
                    })
                    .children(GithubIcon(h, { class: "size-3.5" }), "Star")
                )
              )
          : null
      )
})
