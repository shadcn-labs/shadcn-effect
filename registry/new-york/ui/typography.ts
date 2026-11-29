import type { Html } from "@effect/ui/html"
import { cn } from "@/registry/new-york/lib/utils"

interface ClassOption {
  readonly class?: string | undefined
}

/** The page title: `TypographyH1(h).children("Taxing Laughter")`. */
export const TypographyH1 = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.h1.class(cn("scroll-m-20 text-4xl font-extrabold tracking-tight text-balance", options.class))

/** A section heading, underlined: `TypographyH2(h).children("The King's Plan")`. */
export const TypographyH2 = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.h2.class(cn("scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0", options.class))

/** A subsection heading: `TypographyH3(h).children("The Joke Tax")`. */
export const TypographyH3 = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.h3.class(cn("scroll-m-20 text-2xl font-semibold tracking-tight", options.class))

/** A minor heading: `TypographyH4(h).children("People stopped telling jokes")`. */
export const TypographyH4 = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.h4.class(cn("scroll-m-20 text-xl font-semibold tracking-tight", options.class))

/** A paragraph, spaced from the one before it: `TypographyP(h).children("...")`. */
export const TypographyP = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.p.class(cn("leading-7 [&:not(:first-child)]:mt-6", options.class))

/** A quotation: `TypographyBlockquote(h).children("\"After all,\" he said...")`. */
export const TypographyBlockquote = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.blockquote.class(cn("mt-6 border-l-2 pl-6 italic", options.class))

/** A bulleted list: `TypographyList(h).children(h.li.key("a").children("..."), ...)`. */
export const TypographyList = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.ul.class(cn("my-6 ml-6 list-disc [&>li]:mt-2", options.class))

/** Code in running text: `TypographyInlineCode(h).children("@effect/ui-kit")`. */
export const TypographyInlineCode = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.code.class(
    cn("bg-muted relative rounded px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold", options.class)
  )

/** An introduction, larger and muted: `TypographyLead(h).children("...")`. */
export const TypographyLead = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.p.class(cn("text-muted-foreground text-xl", options.class))

/** Large, bold text: `TypographyLarge(h).children("Are you absolutely sure?")`. */
export const TypographyLarge = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("text-lg font-semibold", options.class))

/** Small print: `TypographySmall(h).children("Email address")`. */
export const TypographySmall = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.small.class(cn("text-sm leading-none font-medium", options.class))

/** Secondary text: `TypographyMuted(h).children("Enter your email address.")`. */
export const TypographyMuted = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.p.class(cn("text-muted-foreground text-sm", options.class))

/**
 * A table in a wrapper that scrolls when it's too wide. Chain the rows on the
 * result: `TypographyTable(h).children(h.thead.children(TypographyTr(h).children(TypographyTh(h).children("Name"))))`.
 */
export const TypographyTable = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.table
    .class(cn("w-full", options.class))
    .forward((table) => h.div.class("my-6 w-full overflow-y-auto").children(table))

/** A table row, striped. */
export const TypographyTr = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tr.class(cn("even:bg-muted m-0 border-t p-0", options.class))

/** A header cell. Set `align` to `center` or `right` to align it. */
export const TypographyTh = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.th.class(
    cn(
      "border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right",
      options.class
    )
  )

/** A body cell. Set `align` to `center` or `right` to align it. */
export const TypographyTd = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.td.class(
    cn("border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right", options.class)
  )
