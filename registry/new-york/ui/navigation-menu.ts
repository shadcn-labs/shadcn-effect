import type { Component } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { NavigationMenu } from "@effect/ui-kit"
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
    .root(h.nav.class(cn("cn-navigation-menu group/navigation-menu relative flex max-w-max flex-1 items-center justify-center", options.class)))
    .attr("data-slot", "navigation-menu")

export const NavigationMenuList = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu
    .list(h.ul.class(cn("cn-navigation-menu-list group flex flex-1 list-none items-center justify-center", options.class)))
    .attr("data-slot", "navigation-menu-list")

export const NavigationMenuItem = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu.item(h.li.class(cn("cn-navigation-menu-item relative", options.class))).attr("data-slot", "navigation-menu-item")

/** The look of a trigger, for a top-level link drawn like one: `navigationMenuTriggerStyle()`. */
export const navigationMenuTriggerStyle = cva(
  "cn-navigation-menu-trigger group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center outline-none disabled:pointer-events-none data-popup-open:bg-accent/50"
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
          class: "cn-navigation-menu-trigger-icon"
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
    .viewport(h.div.class(cn("cn-navigation-menu-content data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto transition-[opacity,transform,translate] duration-[0.35s] data-ending-style:opacity-0 data-starting-style:opacity-0 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none", options.class)))
    .attr("data-slot", "navigation-menu-viewport")
    .forward((viewport) =>
      navigationMenu.portal(h.div.class("overflow-visible border-0 bg-transparent p-0 text-inherit"))?.children(
        navigationMenu.positioner(h.div.class("cn-navigation-menu-positioner isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] data-instant:transition-none")).children(
          navigationMenu
            .popup(
              h.div.class(
                "cn-navigation-menu-popup cn-menu-target data-[ending-style]:easing-[ease] xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)]"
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
          "cn-navigation-menu-link",
          options.class
        )
      ),
      active: options.active
    })
    .attr("data-slot", "navigation-menu-link")
