import { Component, Mount, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { Effect, Queue, Schema, Stream } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { buttonVariants } from "@/registry/new-york/ui/button"

/**
 * A scrolling conversation that sticks to its end while new messages come
 * in, unless you scroll up to read, and shows a button back to the end.
 *
 * ```ts
 * MessageScroller(h, {
 *   props: {},
 *   view: (scroller) =>
 *     MessageScrollerRoot(h, scroller).children(
 *       MessageScrollerViewport(h, scroller).children(
 *         MessageScrollerContent(h, scroller).children(messages.map(...))
 *       ),
 *       MessageScrollerButton(h, scroller)
 *     )
 * })
 * ```
 */

const MessageScrollerMessage = UiSchema.TaggedEnum({
  ScrolledViewport: { atStart: Schema.Boolean, atEnd: Schema.Boolean },
  ClickedScroll: { direction: Schema.Literals(["start", "end"]) }
})

const Start = Html.ref("MessageScroller.start", "div")
const End = Html.ref("MessageScroller.end", "div")

const silent = () => Component.noop

/** How close to an edge counts as being at it, in px. */
const EDGE = 8

/**
 * Reports whether the viewport is at its start or end, and keeps it at the
 * end while the content grows, if it was there.
 */
const TrackScroll = Mount.makeStream("TrackScroll", {}, (viewport: HTMLElement) =>
  Stream.callback<{ readonly atStart: boolean; readonly atEnd: boolean }>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const edges = () => ({
          atStart: viewport.scrollTop <= EDGE,
          atEnd: viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= EDGE
        })
        let stuck = true
        const onScroll = () => {
          const now = edges()
          stuck = now.atEnd
          Queue.offerUnsafe(queue, now)
        }
        const onResize = () => {
          if (stuck) viewport.scrollTop = viewport.scrollHeight
          Queue.offerUnsafe(queue, edges())
        }
        const observer = new ResizeObserver(onResize)
        observer.observe(viewport)
        for (const child of Array.from(viewport.children)) observer.observe(child)
        viewport.addEventListener("scroll", onScroll, { passive: true })
        viewport.scrollTop = viewport.scrollHeight
        Queue.offerUnsafe(queue, edges())
        return () => {
          observer.disconnect()
          viewport.removeEventListener("scroll", onScroll)
        }
      }),
      (detach) => Effect.sync(detach)
    )
  ))

export const MessageScroller = Html.component({
  name: "MessageScroller",
  props: Schema.Struct({}),
  model: Schema.Struct({ atStart: Schema.Boolean, atEnd: Schema.Boolean }),
  message: MessageScrollerMessage
}).make({
  init: () => ({ atStart: true, atEnd: true }),
  update: ($, message) =>
    MessageScrollerMessage.match(message, {
      ScrolledViewport: ({ atStart, atEnd }) => $.evolve({ atStart, atEnd }),
      ClickedScroll: ({ direction }) =>
        $.evolve({}).run(
          HtmlCommand.scrollIntoView(direction === "end" ? End : Start, silent, {
            behavior: "smooth",
            block: direction === "end" ? "end" : "start"
          })
        )
    }),
  parts: (p, model) => ({
    atStart: model.atStart,
    atEnd: model.atEnd,
    viewport: p.part("div", (b) =>
      b.onMount(TrackScroll().pipe(Mount.map((edges) => MessageScrollerMessage.ScrolledViewport(edges))))),
    start: p.part("div", (b) => b.ref(Start).attr("aria-hidden", "true")),
    end: p.part("div", (b) => b.ref(End).attr("aria-hidden", "true")),
    button: p.part("button", (b, direction: "start" | "end") =>
      b.attrs({
        type: "button",
        "data-direction": direction,
        "data-active": String(direction === "end" ? !model.atEnd : !model.atStart),
        tabindex: (direction === "end" ? model.atEnd : model.atStart) ? "-1" : undefined
      }).on("click", () => MessageScrollerMessage.ClickedScroll({ direction })))
  })
})

export type MessageScrollerParts = Component.Headless.Parts<typeof MessageScroller>

interface ClassOption {
  readonly class?: string | undefined
}

export const MessageScrollerRoot = <Msg>(h: Html.H<Msg>, _scroller: MessageScrollerParts, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-message-scroller group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden", options.class))
    .attr("data-slot", "message-scroller")

/** The scrolling area. Chain a `MessageScrollerContent` on it. */
export const MessageScrollerViewport = <Msg>(h: Html.H<Msg>, scroller: MessageScrollerParts, options: ClassOption = {}) =>
  scroller
    .viewport(
      h.div.class(
        cn(
          "cn-message-scroller-viewport scroll-fade-b scrollbar-thin scrollbar-gutter-stable size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain contain-content",
          options.class
        )
      )
    )
    .attr("data-slot", "message-scroller-viewport")

/** The messages, between the markers the buttons scroll to. */
export const MessageScrollerContent = <Msg>(h: Html.H<Msg>, scroller: MessageScrollerParts, options: ClassOption = {}) =>
  h.div
    .class("contents")
    .forward((items) =>
      h.div
        .class(cn("cn-message-scroller-content flex h-max min-h-full flex-col", options.class))
        .attr("data-slot", "message-scroller-content")
        .children(scroller.start(h.div), items, scroller.end(h.div))
    )

/** One message. Its offscreen rendering is skipped until it scrolls into view. */
export const MessageScrollerItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("cn-message-scroller-item min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]", options.class))
    .attr("data-slot", "message-scroller-item")

/** The button back to the end (or, with `direction: "start"`, the start). It shows while you're away from it. */
export const MessageScrollerButton = <Msg>(
  h: Html.H<Msg>,
  scroller: MessageScrollerParts,
  options: ClassOption & { readonly direction?: "start" | "end" | undefined } = {}
) => {
  const direction = options.direction ?? "end"
  return scroller
    .button(
      h.button.class(
        cn(
          buttonVariants({ variant: "secondary", size: "icon-sm" }),
          "cn-message-scroller-button absolute inset-s-1/2 -translate-x-1/2 border-border bg-background text-foreground transition-[translate,scale,opacity] duration-200 hover:bg-muted hover:text-foreground data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0 data-[active=false]:duration-400 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[direction=end]:bottom-4 data-[direction=end]:data-[active=false]:translate-y-full data-[direction=start]:top-4 data-[direction=start]:data-[active=false]:-translate-y-full rtl:translate-x-1/2 data-[direction=start]:[&_svg]:rotate-180",
          options.class
        )
      ),
      direction
    )
    .attr("data-slot", "message-scroller-button")
    .children(Icon(h, ArrowDownIcon), h.span.class("sr-only").children(direction === "end" ? "Scroll to end" : "Scroll to start"))
}
