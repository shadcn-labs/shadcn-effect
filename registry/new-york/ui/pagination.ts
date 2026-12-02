import type { Html } from "effect/ui/html"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { type ButtonVariants, buttonVariants } from "@/registry/new-york/ui/button"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "@/registry/new-york/lib/icons"

interface ClassOption {
  readonly class?: string | undefined
}

/** The pagination landmark: `Pagination(h).children(PaginationContent(h).children(...))`. */
export const Pagination = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.nav
    .class(cn("mx-auto flex w-full justify-center", options.class))
    .attrs({ role: "navigation", "aria-label": "pagination", "data-slot": "pagination" })

/** The row of items. */
export const PaginationContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.ul.class(cn("gap-0.5 flex items-center", options.class)).attr("data-slot", "pagination-content")

/** One entry: `PaginationItem(h).children(PaginationLink(h).attr("href", "?page=1").children("1"))`. */
export const PaginationItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.li.class(options.class).attr("data-slot", "pagination-item")

export interface PaginationLinkOptions extends ClassOption {
  /** Marks the current page, drawn as an outline button. */
  readonly isActive?: boolean | undefined
  readonly size?: ButtonVariants["size"]
}

/** A link to a page, styled as a ghost button, or outline while `isActive`. */
export const PaginationLink = <Msg>(h: Html.H<Msg>, options: PaginationLinkOptions = {}) =>
  h.a
    .class(
      cn(buttonVariants({ variant: options.isActive ? "outline" : "ghost", size: options.size ?? "icon" }), "", options.class)
    )
    .attrs({
      "aria-current": options.isActive ? "page" : undefined,
      "data-slot": "pagination-link",
      "data-active": options.isActive ? "true" : undefined
    })

/** The link to the previous page: `PaginationPrevious(h).attr("href", "?page=1")`. */
export const PaginationPrevious = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  PaginationLink(h, { size: "default", class: cn("pl-1.5!", options.class) })
    .attr("aria-label", "Go to previous page")
    .children(Icon(h, ChevronLeftIcon, { class: "rtl:rotate-180" }), h.span.class("hidden sm:block").children("Previous"))

/** The link to the next page: `PaginationNext(h).attr("href", "?page=3")`. */
export const PaginationNext = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  PaginationLink(h, { size: "default", class: cn("pr-1.5!", options.class) })
    .attr("aria-label", "Go to next page")
    .children(h.span.class("hidden sm:block").children("Next"), Icon(h, ChevronRightIcon, { class: "rtl:rotate-180" }))

/** Three dots standing for the pages left out. */
export const PaginationEllipsis = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span
    .class(cn("size-8 items-center justify-center [&_svg:not([class*='size-'])]:size-4 flex items-center justify-center", options.class))
    .attrs({ "aria-hidden": "true", "data-slot": "pagination-ellipsis" })
    .children(Icon(h, MoreHorizontalIcon), h.span.class("sr-only").children("More pages"))
