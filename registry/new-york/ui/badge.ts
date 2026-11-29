import type { Html } from "@effect/ui/html"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/new-york/lib/utils"

export const badgeVariants = cva(
  "cn-badge group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "cn-badge-variant-default",
        secondary: "cn-badge-variant-secondary",
        destructive: "cn-badge-variant-destructive",
        outline: "cn-badge-variant-outline",
        ghost: "cn-badge-variant-ghost",
        link: "cn-badge-variant-link"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
)

export type BadgeVariants = VariantProps<typeof badgeVariants>

/**
 * A small label: `Badge(h, { variant: "secondary" }).children("New")`.
 *
 * For a link that looks like a badge, use the classes on their own:
 * `h.a.class(badgeVariants({ variant: "outline" })).attr("href", "/changelog")`.
 */
export const Badge = <Msg>(h: Html.H<Msg>, options: BadgeVariants & { readonly class?: string | undefined } = {}) =>
  h.span
    .class(cn(badgeVariants({ variant: options.variant }), options.class))
    .attrs({ "data-slot": "badge", "data-variant": options.variant ?? "default" })
