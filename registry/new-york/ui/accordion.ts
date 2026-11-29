import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Accordion, AccordionItem } from "@effect/ui-kit"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { ChevronDownIcon, ChevronUpIcon } from "@/registry/new-york/lib/icons"

/**
 * The root: owns which items are open, and shares it with the
 * `AccordionItem`s in its `view`. Draw `AccordionRoot` there.
 */
export { Accordion }

/**
 * One item: a headless child of `Accordion` that reads whether it is open.
 * Draw `AccordionItemRoot`, `AccordionTrigger` and `AccordionContent` in its `view`.
 */
export { AccordionItem }

export type AccordionParts = Component.Headless.Parts<typeof Accordion>
export type AccordionItemParts = Component.Headless.Parts<typeof AccordionItem>

interface ClassOption {
  readonly class?: string | undefined
}

/** The element around the items: `AccordionRoot(h, accordion).children(...items)`. */
export const AccordionRoot = <Msg>(h: Html.H<Msg>, accordion: AccordionParts, options: ClassOption = {}) =>
  accordion.root(h.div.class(cn("cn-accordion flex w-full flex-col", options.class))).attr("data-slot", "accordion")

/** The element around an item's trigger and content, with a rule below all but the last. */
export const AccordionItemRoot = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) =>
  item.root(h.div.class(cn("cn-accordion-item", options.class))).attr("data-slot", "accordion-item")

/**
 * The heading and its button, with a chevron that turns while the item is
 * open: `AccordionTrigger(h, item).children("Is it accessible?")`.
 */
export const AccordionTrigger = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) =>
  item
    .trigger(
      h.button.class(
        cn(
          "cn-accordion-trigger group/accordion-trigger relative flex flex-1 items-start justify-between border border-transparent transition-all outline-none aria-disabled:pointer-events-none aria-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
          options.class
        )
      )
    )
    .attr("data-slot", "accordion-trigger")
    .forward((trigger) =>
      item.header(h.h3.class("flex")).children(
        trigger.children(
          Icon(h, ChevronDownIcon, {
            class: "cn-accordion-trigger-icon pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
          }).attr("data-slot", "accordion-trigger-icon"),
          Icon(h, ChevronUpIcon, {
            class: "cn-accordion-trigger-icon pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
          }).attr("data-slot", "accordion-trigger-icon")
        )
      )
    )

/**
 * The item's panel. Its height animates from and to 0 with the kit's
 * `--accordion-panel-height`. It returns `undefined` once the item has
 * closed: `AccordionContent(h, item)?.children("Yes.")`.
 */
export const AccordionContent = <Msg>(h: Html.H<Msg>, item: AccordionItemParts, options: ClassOption = {}) => {
  const panel = item.panel(
    h.div.class(
      "cn-accordion-content h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0"
    )
  )
  if (panel === undefined) return undefined
  return h.div
    .class(cn("cn-accordion-content-inner [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4", options.class))
    .forward((content) => panel.attr("data-slot", "accordion-content").children(content))
}
