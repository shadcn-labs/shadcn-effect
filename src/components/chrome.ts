/**
 * The site's own button looks, for the header and the docs chrome. They're
 * fixed, as on every Shadcn Labs site: the registry's `buttonVariants` follow
 * the style the reader picks (Nova's `sm` is 12.8px), and the chrome must not.
 */

const ghost =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-all outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:hover:bg-accent/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

/** `ghost` `sm`: 32px high, 14px text. */
export const ghostSm = `${ghost} h-8 px-2.5 text-sm`

/** `ghost` `icon-sm`: a 32px square. */
export const ghostIconSm = `${ghost} size-8`
