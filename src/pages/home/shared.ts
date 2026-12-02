// Shared by the home page's showcase cards, ported from shadcn-remix's
// (and shadcn-cssinjs's) landing page. The cards are the registry's own
// components, so they follow the style and theme picked on the Create page.

export const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export const silent = () => undefined

/** A small uppercase label over a figure. */
export const kicker = "text-[0.625rem] uppercase tracking-[0.08em]"
