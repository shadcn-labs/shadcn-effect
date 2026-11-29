import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "@/registry/new-york/ui/pagination"

const pageCount = 10

const PaginationDemoMessage = UiSchema.TaggedEnum({
  ClickedPage: { page: Schema.Number },
  ClickedPrevious: {},
  ClickedNext: {}
})

// The current page and its neighbours, kept within the first and last page.
const visiblePages = (page: number): ReadonlyArray<number> => {
  const first = Math.min(Math.max(page - 1, 1), pageCount - 2)
  return [first, first + 1, first + 2]
}

export const PaginationDemo = Html.component({
  name: "PaginationDemo",
  model: Schema.Struct({ page: Schema.Number }),
  message: PaginationDemoMessage
}).make({
  init: () => ({ page: 2 }),
  update: {
    ClickedPage: ($, { page }) => $.evolve({ page }),
    ClickedPrevious: ($) => $.evolve({ page: (page) => Math.max(page - 1, 1) }),
    ClickedNext: ($) => $.evolve({ page: (page) => Math.min(page + 1, pageCount) })
  },
  view: (h, model) => {
    const pages = visiblePages(model.page)
    return Pagination(h).children(
      PaginationContent(h).children(
        PaginationItem(h).children(
          PaginationPrevious(h)
            .attr("href", `#page-${Math.max(model.page - 1, 1)}`)
            .on("click", PaginationDemoMessage.ClickedPrevious(), { preventDefault: true })
        ),
        pages.map((page) =>
          PaginationItem(h).key(String(page)).children(
            PaginationLink(h, { isActive: page === model.page })
              .attr("href", `#page-${page}`)
              .on("click", PaginationDemoMessage.ClickedPage({ page }), { preventDefault: true })
              .children(String(page))
          )
        ),
        pages[pages.length - 1]! < pageCount ? PaginationItem(h).children(PaginationEllipsis(h)) : undefined,
        PaginationItem(h).children(
          PaginationNext(h)
            .attr("href", `#page-${Math.min(model.page + 1, pageCount)}`)
            .on("click", PaginationDemoMessage.ClickedNext(), { preventDefault: true })
        )
      )
    )
  }
})
