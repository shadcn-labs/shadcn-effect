import { Mount } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Effect, Queue, Stream } from "effect"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * Panels with handles between them that resize them, by dragging or with the
 * arrow keys. The sizes live in your Model as percentages that add up to 100:
 * the group reports new ones with `onResize`.
 *
 * ```ts
 * ResizablePanelGroup(h, { orientation: "horizontal", onResize: (sizes) => Message.Resized({ sizes }) }).children(
 *   ResizablePanel(h, { size: model.sizes[0]! }).children("One"),
 *   ResizableHandle(h, { index: 0, withHandle: true }),
 *   ResizablePanel(h, { size: model.sizes[1]! }).children("Two")
 * )
 * ```
 *
 * shadcn/ui wraps react-resizable-panels; this one is a few lines of pointer
 * tracking on the group.
 */

export type ResizableOrientation = "horizontal" | "vertical"

interface ClassOption {
  readonly class?: string | undefined
}

/** How far an arrow key moves a handle, in percent. */
const KEYBOARD_STEP = 5

const panelsOf = (group: HTMLElement): Array<HTMLElement> =>
  Array.from(group.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement && child.dataset["slot"] === "resizable-panel"
  )

const handleOf = (group: HTMLElement, target: EventTarget | null): HTMLElement | null => {
  const handle = target instanceof Element ? target.closest<HTMLElement>("[data-slot=resizable-handle]") : null
  return handle !== null && handle.parentElement === group ? handle : null
}

const minOf = (panel: HTMLElement) => Number(panel.dataset["minSize"] ?? "0")

/**
 * Moves the handle after panel `index` by `delta` percent and returns every
 * panel's size, in percent, or `null` when the handle can't move.
 */
const resize = (start: ReadonlyArray<number>, panels: ReadonlyArray<HTMLElement>, index: number, delta: number) => {
  const before = start[index]
  const after = start[index + 1]
  if (before === undefined || after === undefined) return null
  const pair = before + after
  const minBefore = minOf(panels[index]!)
  const minAfter = minOf(panels[index + 1]!)
  const next = Math.min(Math.max(before + delta, minBefore), pair - minAfter)
  const sizes = [...start]
  sizes[index] = next
  sizes[index + 1] = pair - next
  return sizes
}

const percentages = (panels: ReadonlyArray<HTMLElement>, horizontal: boolean) => {
  const lengths = panels.map((panel) => {
    const rect = panel.getBoundingClientRect()
    return horizontal ? rect.width : rect.height
  })
  const total = lengths.reduce((sum, length) => sum + length, 0)
  return { sizes: lengths.map((length) => (total === 0 ? 0 : (length / total) * 100)), total }
}

/** Tracks drags and arrow keys on the group's handles and reports the sizes. */
const TrackResize = Mount.makeStream("TrackResize", {}, (group: HTMLElement) =>
  Stream.callback<ReadonlyArray<number>>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const horizontal = () => group.dataset["orientation"] !== "vertical"
        const onPointerDown = (event: PointerEvent) => {
          const handle = handleOf(group, event.target)
          if (handle === null || event.button !== 0 || handle.dataset["disabled"] !== undefined) return
          event.preventDefault()
          const index = Number(handle.dataset["index"])
          const panels = panelsOf(group)
          const isHorizontal = horizontal()
          const { sizes: start, total } = percentages(panels, isHorizontal)
          const origin = isHorizontal ? event.clientX : event.clientY
          const rtl = isHorizontal && getComputedStyle(group).direction === "rtl"
          handle.setPointerCapture(event.pointerId)
          handle.dataset["dragging"] = ""
          const onMove = (move: PointerEvent) => {
            const moved = (isHorizontal ? move.clientX : move.clientY) - origin
            const delta = total === 0 ? 0 : ((rtl ? -moved : moved) / total) * 100
            const sizes = resize(start, panels, index, delta)
            if (sizes !== null) Queue.offerUnsafe(queue, sizes)
          }
          const onUp = () => {
            delete handle.dataset["dragging"]
            handle.removeEventListener("pointermove", onMove)
            handle.removeEventListener("pointerup", onUp)
            handle.removeEventListener("pointercancel", onUp)
          }
          handle.addEventListener("pointermove", onMove)
          handle.addEventListener("pointerup", onUp)
          handle.addEventListener("pointercancel", onUp)
        }
        const onKeyDown = (event: KeyboardEvent) => {
          const handle = handleOf(group, event.target)
          if (handle === null) return
          const isHorizontal = horizontal()
          const rtl = isHorizontal && getComputedStyle(group).direction === "rtl"
          const forward = isHorizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown"
          const backward = isHorizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp"
          const panels = panelsOf(group)
          const index = Number(handle.dataset["index"])
          const { sizes: start } = percentages(panels, isHorizontal)
          const delta = event.key === forward
            ? KEYBOARD_STEP
            : event.key === backward
            ? -KEYBOARD_STEP
            : event.key === "Home"
            ? -100
            : event.key === "End"
            ? 100
            : null
          if (delta === null) return
          event.preventDefault()
          const sizes = resize(start, panels, index, delta)
          if (sizes !== null) Queue.offerUnsafe(queue, sizes)
        }
        group.addEventListener("pointerdown", onPointerDown)
        group.addEventListener("keydown", onKeyDown)
        return () => {
          group.removeEventListener("pointerdown", onPointerDown)
          group.removeEventListener("keydown", onKeyDown)
        }
      }),
      (detach) => Effect.sync(detach)
    )
  ))

/**
 * The flex box around the panels. `orientation` is the way the panels run:
 * `"horizontal"` puts them side by side. `onResize` turns the new sizes into
 * your Message.
 */
export const ResizablePanelGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly orientation?: ResizableOrientation | undefined
    readonly onResize: (sizes: ReadonlyArray<number>) => Msg
  }
) => {
  const orientation = options.orientation ?? "horizontal"
  return h.div
    .class(cn("cn-resizable-panel-group flex h-full w-full aria-[orientation=vertical]:flex-col", options.class))
    .attrs({ "data-slot": "resizable-panel-group", "data-orientation": orientation, "aria-orientation": orientation })
    .onMount(TrackResize().pipe(Mount.map((sizes) => options.onResize(sizes))))
}

/**
 * A panel, `size` percent of the group. `minSize`, in percent, stops a handle
 * from shrinking it further.
 */
export const ResizablePanel = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly size: number; readonly minSize?: number | undefined }
) =>
  h.div
    .class(cn("min-h-0 min-w-0 overflow-hidden", options.class))
    .attrs({
      "data-slot": "resizable-panel",
      "data-size": String(options.size),
      "data-min-size": options.minSize === undefined ? undefined : String(options.minSize)
    })
    .style({ flexGrow: String(options.size), flexShrink: "1", flexBasis: "0px" })

/**
 * The handle between panel `index` and the next one. `withHandle` draws a
 * grip on it. Focus it and use the arrow keys, Home or End to move it.
 */
export const ResizableHandle = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly index: number
    readonly withHandle?: boolean | undefined
    /** The group's orientation; the handle runs across it. */
    readonly orientation?: ResizableOrientation | undefined
    readonly size?: number | undefined
    readonly label?: string | undefined
  }
) =>
  h.div
    .class(
      cn(
        "cn-resizable-handle relative flex w-px touch-none items-center justify-center bg-border ring-offset-background select-none after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90",
        options.orientation === "vertical" ? "cursor-row-resize" : "cursor-col-resize",
        options.class
      )
    )
    .attrs({
      "data-slot": "resizable-handle",
      "data-index": String(options.index),
      role: "separator",
      tabindex: "0",
      "aria-orientation": options.orientation === "vertical" ? "horizontal" : "vertical",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": options.size === undefined ? undefined : String(Math.round(options.size)),
      "aria-label": options.label ?? "Resize"
    })
    .children(options.withHandle === true ? h.div.class("cn-resizable-handle-icon z-10 flex shrink-0") : null)
