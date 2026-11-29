import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { FileDrop } from "@effect/ui-kit"
import { cn } from "@/registry/new-york/lib/utils"

/**
 * The root: filters drops and picks by `accept` and `multiple`, tracks drag-over,
 * and emits `Picked` and `Rejected`. Draw the parts below in its `view`.
 */
export { FileDrop }

export type FileDropParts = Component.Headless.Parts<typeof FileDrop>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The dashed drop zone. It highlights while files are dragged over it.
 * Chain its content: `FileDropZone(h, fileDrop).children(Icon(h, Upload), ..., FileDropTrigger(h, fileDrop))`.
 */
export const FileDropZone = <Msg>(h: Html.H<Msg>, fileDrop: FileDropParts, options: ClassOption = {}) =>
  fileDrop
    .root(
      h.div.class(
        cn(
          "border-input text-muted-foreground flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm transition-colors",
          "data-[drag-over]:border-primary data-[drag-over]:bg-accent/60 data-[drag-over]:text-accent-foreground",
          "has-[[data-slot=file-drop-trigger]:focus-visible]:border-ring",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          options.class
        )
      )
    )
    .attr("data-slot", "file-drop")

/**
 * The button that opens the file picker, for keyboard and screen reader users.
 * Style it as a `Button` by passing it as the element:
 * `Button(h, { variant: "outline", size: "sm", element: FileDropTrigger(h, fileDrop) }).children("Browse files")`.
 */
export const FileDropTrigger = <Msg>(h: Html.H<Msg>, fileDrop: FileDropParts, options: ClassOption = {}) =>
  fileDrop.trigger(h.button.class(cn(options.class))).attr("data-slot", "file-drop-trigger")
