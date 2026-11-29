/**
 * Tells the components inside it which way the text runs, so arrow keys,
 * submenus and sliders follow it. Draw `dir` on the element around them:
 *
 * ```ts
 * DirectionProvider(h, {
 *   props: { direction: "rtl" },
 *   view: (directionProvider) => h.div.attr("dir", directionProvider.direction).children(...)
 * })
 * ```
 *
 * shadcn/ui's `direction` re-exports Base UI's provider; this one is `@effect/ui-kit`'s.
 */
export { DirectionProvider } from "@effect/ui-kit"
