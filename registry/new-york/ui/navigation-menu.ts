import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { NavigationMenu } from "effect/ui/kit"
import { cva } from "class-variance-authority"
import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { ChevronDownIcon } from "@/registry/new-york/lib/icons"

/**
 * The root: owns which panel is open (in your Model, as `value`), the
 * hover timing, the arrow keys and the popup. Draw the parts below in its
 * `view`, and the open item's panel inside `NavigationMenuContent`.
 */
export { NavigationMenu }

export type NavigationMenuParts = Component.Headless.Parts<typeof NavigationMenu>

interface ClassOption {
  readonly class?: string | undefined
}

/** The `<nav>` landmark. Name it with `aria-label`. */
export const NavigationMenuRoot = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu
    .root(h.nav.class(cn("max-w-max group/navigation-menu relative flex max-w-max flex-1 items-center justify-center", options.class)))
    .attr("data-slot", "navigation-menu")

export const NavigationMenuList = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu
    .list(h.ul.class(cn("gap-0 group flex flex-1 list-none items-center justify-center", options.class)))
    .attr("data-slot", "navigation-menu-list")

export const NavigationMenuItem = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu.item(h.li.class(cn("relative", options.class))).attr("data-slot", "navigation-menu-item")

/** The look of a trigger, for a top-level link drawn like one: `navigationMenuTriggerStyle()`. */
export const navigationMenuTriggerStyle = cva(
  "hover:bg-muted focus:bg-muted data-open:hover:bg-muted data-open:focus:bg-muted data-open:bg-muted/50 focus-visible:ring-ring/50 data-popup-open:bg-muted/50 data-popup-open:hover:bg-muted rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all focus-visible:ring-3 focus-visible:outline-1 disabled:opacity-50 group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center outline-none disabled:pointer-events-none data-popup-open:bg-accent/50"
)

/** The button that opens an item's panel: `NavigationMenuTrigger(h, navigationMenu, { value: "docs" }).children("Docs")`. */
export const NavigationMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption & { readonly value: string; readonly disabled?: boolean | undefined }
) =>
  navigationMenu
    .trigger({
      element: h.button.class(cn(navigationMenuTriggerStyle(), options.class)),
      value: options.value,
      disabled: options.disabled
    })
    .attr("data-slot", "navigation-menu-trigger")
    .forward((trigger) =>
      trigger.children(
        Icon(h, ChevronDownIcon, {
          class: "relative top-px ml-1 size-3 transition duration-300 group-data-open/navigation-menu-trigger:rotate-180 group-data-popup-open/navigation-menu-trigger:rotate-180"
        })
      )
    )

/**
 * The shared popup, under the open trigger, sized to the panel. It renders
 * nothing while no panel shows. Chain the open item's panel on the result:
 * `NavigationMenuContent(h, navigationMenu)?.children(navigationMenu.value === "docs" && DocsPanel(h))`.
 */
export const NavigationMenuContent = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu
    .viewport(h.div.class(cn("data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:data-open:animate-in group-data-[viewport=false]/navigation-menu:data-closed:animate-out group-data-[viewport=false]/navigation-menu:data-closed:zoom-out-95 group-data-[viewport=false]/navigation-menu:data-open:zoom-in-95 group-data-[viewport=false]/navigation-menu:data-open:fade-in-0 group-data-[viewport=false]/navigation-menu:data-closed:fade-out-0 group-data-[viewport=false]/navigation-menu:ring-foreground/10 p-1 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[viewport=false]/navigation-menu:rounded-lg group-data-[viewport=false]/navigation-menu:shadow group-data-[viewport=false]/navigation-menu:ring-1 group-data-[viewport=false]/navigation-menu:duration-300 data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto transition-[opacity,transform,translate] duration-[0.35s] data-ending-style:opacity-0 data-starting-style:opacity-0 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none", options.class)))
    .attr("data-slot", "navigation-menu-viewport")
    .forward((viewport) =>
      navigationMenu.portal(h.div.class("overflow-visible border-0 bg-transparent p-0 text-inherit"))?.children(
        navigationMenu.positioner(h.div.class("transition-[top,left,right,bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[side=bottom]:before:top-[-10px] data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0 isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] data-instant:transition-none")).children(
          navigationMenu
            .popup(
              h.div.class(
                "bg-popover text-popover-foreground ring-foreground/10 rounded-lg shadow ring-1 transition-all ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-90 data-starting-style:opacity-0 data-[ending-style]:easing-[ease] xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)]"
              )
            )
            .attr("data-slot", "navigation-menu-content")
            .children(viewport)
        )
      ) ?? h.el("template")
    )

/**
 * A link, in the list or in a panel. `active` marks the page being shown.
 * `NavigationMenuLink(h, navigationMenu).attr("href", "/docs").children("Docs")`
 */
export const NavigationMenuLink = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption & { readonly active?: boolean | undefined } = {}
) =>
  navigationMenu
    .link({
      element: h.a.class(
        cn(
          "data-active:focus:bg-muted data-active:hover:bg-muted data-active:bg-muted/50 focus-visible:ring-ring/50 hover:bg-muted focus:bg-muted flex items-center gap-2 rounded-lg p-2 text-sm transition-all outline-none focus-visible:ring-3 focus-visible:outline-1 in-data-[slot=navigation-menu-content]:rounded-md [&_svg:not([class*='size-'])]:size-4",
          options.class
        )
      ),
      active: options.active
    })
    .attr("data-slot", "navigation-menu-link")
