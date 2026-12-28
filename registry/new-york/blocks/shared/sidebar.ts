import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Icon, type IconData } from "@/registry/new-york/lib/icon"
import {
  AudioWaveformIcon,
  BadgeCheckIcon,
  BellIcon,
  BookOpenIcon,
  BotIcon,
  CheckIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CommandIcon,
  CreditCardIcon,
  FolderIcon,
  ForwardIcon,
  FrameIcon,
  GalleryVerticalEndIcon,
  LifeBuoyIcon,
  LogOutIcon,
  MapIcon,
  MoreHorizontalIcon,
  PieChartIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  Settings2Icon,
  SparklesIcon,
  SquareTerminalIcon,
  Trash2Icon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Avatar } from "@/registry/new-york/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/registry/new-york/ui/breadcrumb"
import { Collapsible, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "@/registry/new-york/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"
import { inputClass } from "@/registry/new-york/ui/input"
import { Separator } from "@/registry/new-york/ui/separator"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  type SidebarParts,
  SidebarTrigger
} from "@/registry/new-york/ui/sidebar"

// The data and the navigation pieces the sidebar blocks share.

export const user = { name: "shadcn", email: "m@example.com", avatar: "/avatars/shadcn.jpg" }

export const teams: ReadonlyArray<{ readonly name: string; readonly logo: IconData; readonly plan: string }> = [
  { name: "Acme Inc", logo: GalleryVerticalEndIcon, plan: "Enterprise" },
  { name: "Acme Corp.", logo: AudioWaveformIcon, plan: "Startup" },
  { name: "Evil Corp.", logo: CommandIcon, plan: "Free" }
]

export interface NavItem {
  readonly title: string
  readonly url: string
  readonly icon?: IconData | undefined
  readonly isActive?: boolean | undefined
  readonly items?: ReadonlyArray<{ readonly title: string; readonly url: string; readonly isActive?: boolean | undefined }> | undefined
}

export const platformNav: ReadonlyArray<NavItem> = [
  {
    title: "Playground",
    url: "#",
    icon: SquareTerminalIcon,
    isActive: true,
    items: [
      { title: "History", url: "#" },
      { title: "Starred", url: "#" },
      { title: "Settings", url: "#" }
    ]
  },
  {
    title: "Models",
    url: "#",
    icon: BotIcon,
    items: [
      { title: "Genesis", url: "#" },
      { title: "Explorer", url: "#" },
      { title: "Quantum", url: "#" }
    ]
  },
  {
    title: "Documentation",
    url: "#",
    icon: BookOpenIcon,
    items: [
      { title: "Introduction", url: "#" },
      { title: "Get Started", url: "#" },
      { title: "Tutorials", url: "#" },
      { title: "Changelog", url: "#" }
    ]
  },
  {
    title: "Settings",
    url: "#",
    icon: Settings2Icon,
    items: [
      { title: "General", url: "#" },
      { title: "Team", url: "#" },
      { title: "Billing", url: "#" },
      { title: "Limits", url: "#" }
    ]
  }
]

export const projects: ReadonlyArray<{ readonly name: string; readonly url: string; readonly icon: IconData }> = [
  { name: "Design Engineering", url: "#", icon: FrameIcon },
  { name: "Sales & Marketing", url: "#", icon: PieChartIcon },
  { name: "Travel", url: "#", icon: MapIcon }
]

export const secondaryNav: ReadonlyArray<NavItem> = [
  { title: "Support", url: "#", icon: LifeBuoyIcon },
  { title: "Feedback", url: "#", icon: SendIcon }
]

/** The documentation sections of sidebar-01 to sidebar-06. */
export const docsNav: ReadonlyArray<NavItem> = [
  {
    title: "Getting Started",
    url: "#",
    items: [
      { title: "Installation", url: "#" },
      { title: "Project Structure", url: "#" }
    ]
  },
  {
    title: "Build Your Application",
    url: "#",
    items: [
      { title: "Routing", url: "#" },
      { title: "Data Fetching", url: "#", isActive: true },
      { title: "Rendering", url: "#" },
      { title: "Caching", url: "#" },
      { title: "Styling", url: "#" },
      { title: "Optimizing", url: "#" },
      { title: "Configuring", url: "#" },
      { title: "Testing", url: "#" },
      { title: "Authentication", url: "#" },
      { title: "Deploying", url: "#" },
      { title: "Upgrading", url: "#" },
      { title: "Examples", url: "#" }
    ]
  },
  {
    title: "API Reference",
    url: "#",
    items: [
      { title: "Components", url: "#" },
      { title: "File Conventions", url: "#" },
      { title: "Functions", url: "#" },
      { title: "next.config.js Options", url: "#" },
      { title: "CLI", url: "#" },
      { title: "Edge Runtime", url: "#" }
    ]
  },
  {
    title: "Architecture",
    url: "#",
    items: [
      { title: "Accessibility", url: "#" },
      { title: "Fast Refresh", url: "#" },
      { title: "Next.js Compiler", url: "#" },
      { title: "Supported Browsers", url: "#" },
      { title: "Turbopack", url: "#" }
    ]
  },
  {
    title: "Community",
    url: "#",
    items: [{ title: "Contribution Guide", url: "#" }]
  }
]

export const versions = ["1.0.1", "1.1.0-alpha", "2.0.0-beta1"]

const link = <Msg>(h: Html.H<Msg>, url: string) => h.a.attr("href", url)

const silent = () => undefined

/** The page's top bar: the trigger, a rule and a breadcrumb to `page`. */
export const PageHeader = <Msg>(
  h: Html.H<Msg>,
  sidebar: SidebarParts,
  options: { readonly parent?: string | undefined; readonly page: string; readonly class?: string | undefined }
) =>
  h.header.class(cn("flex h-16 shrink-0 items-center gap-2 border-b px-4", options.class)).children(
    SidebarTrigger(h, sidebar, { class: "-ml-1" }),
    Separator(h, { orientation: "vertical", class: "mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto" }),
    Breadcrumb(h).children(
      BreadcrumbList(h).children(
        options.parent === undefined
          ? null
          : [
            BreadcrumbItem(h, { class: "hidden md:block" }).key("parent").children(
              BreadcrumbLink(h).attr("href", "#").children(options.parent)
            ),
            BreadcrumbSeparator(h, { class: "hidden md:block" }).key("separator")
          ],
        BreadcrumbItem(h).children(BreadcrumbPage(h).children(options.page))
      )
    )
  )

/** The placeholder page: three cards over a tall panel. */
export const PageBody = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex flex-1 flex-col gap-4 p-4", options.class)).children(
    h.div.class("grid auto-rows-min gap-4 md:grid-cols-3").children(
      [0, 1, 2].map((index) => h.div.key(String(index)).class("bg-muted/50 aspect-video rounded-xl"))
    ),
    h.div.class("bg-muted/50 min-h-screen flex-1 rounded-xl md:min-h-min")
  )

/** A search input for the sidebar's header. */
export const SearchForm = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.form.class(cn(options.class)).children(
    SidebarGroup(h, { class: "py-0" }).children(
      SidebarGroupContent(h, { class: "relative" }).children(
        h.label.class("sr-only").attr("for", "search").children("Search"),
        h.input
          .class(cn(inputClass, "bg-background h-8 w-full shadow-none pl-8"))
          .attrs({ id: "search", type: "search", placeholder: "Search the docs...", "data-slot": "sidebar-input", "data-sidebar": "input" }),
        Icon(h, SearchIcon, { class: "pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" })
      )
    )
  )

/** Static links, such as Support and Feedback, at the bottom of the content. */
export const NavSecondary = <Msg>(
  h: Html.H<Msg>,
  options: { readonly items: ReadonlyArray<NavItem>; readonly class?: string | undefined }
) =>
  SidebarGroup(h, { class: options.class }).children(
    SidebarGroupContent(h).children(
      SidebarMenu(h).children(
        options.items.map((item) =>
          SidebarMenuItem(h).key(item.title).children(
            SidebarMenuButton(h, { element: link(h, item.url), size: "sm" }).children(
              item.icon === undefined ? null : Icon(h, item.icon),
              h.span(item.title)
            )
          )
        )
      )
    )
  )

/** Documentation sections as plain groups of links. */
export const NavSections = <Msg>(h: Html.H<Msg>, options: { readonly items: ReadonlyArray<NavItem> }) =>
  options.items.map((section) =>
    SidebarGroup(h).key(section.title).children(
      SidebarGroupLabel(h).children(section.title),
      SidebarGroupContent(h).children(
        SidebarMenu(h).children(
          (section.items ?? []).map((item) =>
            SidebarMenuItem(h).key(item.title).children(
              SidebarMenuButton(h, { element: link(h, item.url), isActive: item.isActive }).children(item.title)
            )
          )
        )
      )
    )
  )

/** Sections with their pages as always-open submenus, as sidebar-03 shows. */
export const NavTree = <Msg>(
  h: Html.H<Msg>,
  options: { readonly items: ReadonlyArray<NavItem>; readonly menuClass?: string; readonly subClass?: string }
) =>
  SidebarMenu(h, { class: options.menuClass }).children(
    options.items.map((section) =>
      SidebarMenuItem(h).key(section.title).children(
        SidebarMenuButton(h, { element: link(h, section.url), class: "font-medium" }).children(section.title),
        section.items === undefined || section.items.length === 0
          ? null
          : SidebarMenuSub(h, { class: options.subClass }).children(
            section.items.map((item) =>
              SidebarMenuSubItem(h).key(item.title).children(
                SidebarMenuSubButton(h, { isActive: item.isActive }).attr("href", item.url).children(item.title)
              )
            )
          )
      )
    )
  )

const VersionSwitcherMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  PickedVersion: { value: Schema.String }
})

/** The "Documentation" menu at the top of the docs sidebars, which picks a version. */
export const VersionSwitcher = Html.component({
  name: "VersionSwitcher",
  model: Schema.Struct({ open: Schema.Boolean, selected: Schema.String }),
  message: VersionSwitcherMessage
}).make({
  init: () => ({ open: false, selected: versions[0]! }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: true }),
    RequestedClose: ($) => $.evolve({ open: false }),
    PickedVersion: ($, { value }) => $.evolve({ selected: value, open: false })
  },
  view: (h, model) =>
    SidebarMenu(h).children(
      SidebarMenuItem(h).children(
        DropdownMenu(h, {
          props: { open: model.open, items: versions.map((version) => ({ value: version, label: version })), align: "start" },
          onEmit: {
            RequestedOpen: () => VersionSwitcherMessage.RequestedOpen(),
            RequestedClose: () => VersionSwitcherMessage.RequestedClose(),
            Picked: ({ value }) => VersionSwitcherMessage.PickedVersion({ value }),
            Highlighted: silent,
            RequestedQuery: silent,
            Settled: silent
          },
          view: (menu) =>
            h.div.children(
              SidebarMenuButton(h, {
                element: DropdownMenuTrigger(h, menu),
                size: "lg",
                class: "data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              }).children(
                h.div
                  .class("bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg")
                  .children(Icon(h, GalleryVerticalEndIcon, { class: "size-4" })),
                h.div.class("flex flex-col gap-0.5 leading-none").children(
                  h.span.class("font-medium").children("Documentation"),
                  h.span(`v${model.selected}`)
                ),
                Icon(h, ChevronsUpDownIcon, { class: "ml-auto" })
              ),
              DropdownMenuContent(h, menu, { class: "w-(--anchor-width)" }).children(
                versions.map((version) =>
                  DropdownMenuItem(h, menu, { value: version }).key(version).children(
                    `v${version}`,
                    version === model.selected ? Icon(h, CheckIcon, { class: "ml-auto" }) : null
                  )
                )
              )
            )
        })
      )
    )
})

const TeamSwitcherMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  PickedTeam: { value: Schema.String }
})

/** The team menu at the top of sidebar-07. */
export const TeamSwitcher = Html.component({
  name: "TeamSwitcher",
  model: Schema.Struct({ open: Schema.Boolean, active: Schema.String }),
  message: TeamSwitcherMessage
}).make({
  init: () => ({ open: false, active: teams[0]!.name }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: true }),
    RequestedClose: ($) => $.evolve({ open: false }),
    PickedTeam: ($, { value }) =>
      teams.some((team) => team.name === value) ? $.evolve({ active: value, open: false }) : $.evolve({ open: false })
  },
  view: (h, model) => {
    const active = teams.find((team) => team.name === model.active) ?? teams[0]!
    return SidebarMenu(h).children(
      SidebarMenuItem(h).children(
        DropdownMenu(h, {
          props: {
            open: model.open,
            items: [...teams.map((team) => ({ value: team.name, label: team.name })), { value: "add-team", label: "Add team" }],
            align: "start",
            side: "right",
            sideOffset: 4
          },
          onEmit: {
            RequestedOpen: () => TeamSwitcherMessage.RequestedOpen(),
            RequestedClose: () => TeamSwitcherMessage.RequestedClose(),
            Picked: ({ value }) => TeamSwitcherMessage.PickedTeam({ value }),
            Highlighted: silent,
            RequestedQuery: silent,
            Settled: silent
          },
          view: (menu) =>
            h.div.children(
              SidebarMenuButton(h, {
                element: DropdownMenuTrigger(h, menu),
                size: "lg",
                class: "data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              }).children(
                h.div
                  .class("bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg")
                  .children(Icon(h, active.logo, { class: "size-4" })),
                h.div.class("grid flex-1 text-left text-sm leading-tight").children(
                  h.span.class("truncate font-medium").children(active.name),
                  h.span.class("truncate text-xs").children(active.plan)
                ),
                Icon(h, ChevronsUpDownIcon, { class: "ml-auto" })
              ),
              DropdownMenuContent(h, menu, { class: "w-fit min-w-56" }).children(
                DropdownMenuGroup(h, menu, { group: "teams" }).children(
                  DropdownMenuLabel(h, menu, { group: "teams", class: "text-muted-foreground text-xs" }).children("Teams"),
                  teams.map((team, index) =>
                    DropdownMenuItem(h, menu, { value: team.name, class: "gap-2 p-2" }).key(team.name).children(
                      h.div.class("flex size-6 items-center justify-center rounded-md border").children(
                        Icon(h, team.logo, { class: "size-3.5 shrink-0" })
                      ),
                      team.name,
                      DropdownMenuShortcut(h).children(`⌘${index + 1}`)
                    )
                  )
                ),
                DropdownMenuSeparator(h, menu),
                DropdownMenuItem(h, menu, { value: "add-team", class: "gap-2 p-2" }).children(
                  h.div.class("flex size-6 items-center justify-center rounded-md border bg-transparent").children(
                    Icon(h, PlusIcon, { class: "size-4" })
                  ),
                  h.div.class("text-muted-foreground font-medium").children("Add team")
                )
              )
            )
        })
      )
    )
  }
})

const NavMainMessage = UiSchema.TaggedEnum({ ToggledItem: { title: Schema.String, open: Schema.Boolean } })

/** The "Platform" group: each entry opens its pages below it. */
export const NavMain = Html.component({
  name: "NavMain",
  props: Schema.Struct({ label: Schema.optional(Schema.String) }),
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: NavMainMessage
}).make({
  init: () => ({ open: platformNav.filter((item) => item.isActive === true).map((item) => item.title) }),
  update: {
    ToggledItem: ($, { title, open }) =>
      $.evolve({ open: open ? [...$.model.open, title] : $.model.open.filter((candidate) => candidate !== title) })
  },
  view: (h, model) =>
    SidebarGroup(h).children(
      SidebarGroupLabel(h).children(h.props.label ?? "Platform"),
      SidebarMenu(h).children(
        platformNav.map((item) =>
          SidebarMenuItem(h).key(item.title).children(
            Collapsible(h, {
              key: item.title,
              props: { open: model.open.includes(item.title) },
              onEmit: { Toggled: ({ open }) => NavMainMessage.ToggledItem({ title: item.title, open }), Settled: silent },
              view: (collapsible) =>
                CollapsibleRoot(h, collapsible, { class: "group/collapsible" }).children(
                  SidebarMenuButton(h, { element: CollapsibleTrigger(h, collapsible), tooltip: item.title }).children(
                    item.icon === undefined ? null : Icon(h, item.icon),
                    h.span(item.title),
                    Icon(h, ChevronRightIcon, {
                      class: "ml-auto transition-transform duration-200 group-data-[open]/collapsible:rotate-90"
                    })
                  ),
                  CollapsibleContent(h, collapsible)?.children(
                    SidebarMenuSub(h).children(
                      (item.items ?? []).map((sub) =>
                        SidebarMenuSubItem(h).key(sub.title).children(
                          SidebarMenuSubButton(h).attr("href", sub.url).children(h.span(sub.title))
                        )
                      )
                    )
                  )
                )
            })
          )
        )
      )
    )
})

const NavProjectsMessage = UiSchema.TaggedEnum({
  RequestedOpen: { name: Schema.String },
  RequestedClose: {}
})

const projectActions = [
  { value: "view", label: "View Project" },
  { value: "share", label: "Share Project" },
  { value: "delete", label: "Delete Project" }
]

/** The "Projects" group, each with a menu of actions. Hidden while collapsed to icons. */
export const NavProjects = Html.component({
  name: "NavProjects",
  model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
  message: NavProjectsMessage
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpen: ($, { name }) => $.evolve({ open: name }),
    RequestedClose: ($) => $.evolve({ open: null })
  },
  view: (h, model) =>
    SidebarGroup(h, { class: "group-data-[collapsible=icon]:hidden" }).children(
      SidebarGroupLabel(h).children("Projects"),
      SidebarMenu(h).children(
        projects.map((project) =>
          SidebarMenuItem(h).key(project.name).children(
            SidebarMenuButton(h, { element: link(h, project.url) }).children(Icon(h, project.icon), h.span(project.name)),
            DropdownMenu(h, {
              key: project.name,
              props: { open: model.open === project.name, items: projectActions, side: "right", align: "start" },
              onEmit: {
                RequestedOpen: () => NavProjectsMessage.RequestedOpen({ name: project.name }),
                RequestedClose: () => NavProjectsMessage.RequestedClose(),
                Picked: () => NavProjectsMessage.RequestedClose(),
                Highlighted: silent,
                RequestedQuery: silent,
                Settled: silent
              },
              view: (menu) =>
                h.div.children(
                  DropdownMenuTrigger(h, menu, {
                    class: cn(
                      "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute top-1.5 right-1 aspect-square w-5 rounded-md p-0 peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 focus-visible:ring-2 [&>svg]:size-4 flex items-center justify-center outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 md:after:hidden [&>svg]:shrink-0",
                      "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-popup-open:opacity-100 data-popup-open:bg-muted md:opacity-0"
                    )
                  })
                    .attrs({ "data-slot": "sidebar-menu-action", "data-sidebar": "menu-action" })
                    .children(Icon(h, MoreHorizontalIcon), h.span.class("sr-only").children("More")),
                  DropdownMenuContent(h, menu, { class: "w-fit min-w-48" }).children(
                    DropdownMenuItem(h, menu, { value: "view" }).children(Icon(h, FolderIcon, { class: "text-muted-foreground" }), h.span("View Project")),
                    DropdownMenuItem(h, menu, { value: "share" }).children(Icon(h, ForwardIcon, { class: "text-muted-foreground" }), h.span("Share Project")),
                    DropdownMenuSeparator(h, menu),
                    DropdownMenuItem(h, menu, { value: "delete" }).children(Icon(h, Trash2Icon, { class: "text-muted-foreground" }), h.span("Delete Project"))
                  )
                )
            })
          )
        ),
        SidebarMenuItem(h).children(
          SidebarMenuButton(h, { class: "text-sidebar-foreground/70" }).children(
            Icon(h, MoreHorizontalIcon, { class: "text-sidebar-foreground/70" }),
            h.span("More")
          )
        )
      )
    )
})

const NavUserMessage = UiSchema.TaggedEnum({ RequestedOpen: {}, RequestedClose: {} })

const userActions = [
  { value: "upgrade", label: "Upgrade to Pro" },
  { value: "account", label: "Account" },
  { value: "billing", label: "Billing" },
  { value: "notifications", label: "Notifications" },
  { value: "logout", label: "Log out" }
]

const userCard = <Msg>(h: Html.H<Msg>, place: "trigger" | "label") => [
  Avatar(h, { key: `avatar-${place}`, props: { src: user.avatar }, alt: user.name, fallback: "CN", class: "size-8 rounded-lg" }),
  h.div.key("name").class("grid flex-1 text-left text-sm leading-tight").children(
    h.span.class("truncate font-medium").children(user.name),
    h.span.class("truncate text-xs").children(user.email)
  )
]

/** The signed-in user at the bottom of the sidebar, with an account menu. */
export const NavUser = Html.component({
  name: "NavUser",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: NavUserMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpen: ($) => $.evolve({ open: true }),
    RequestedClose: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    SidebarMenu(h).children(
      SidebarMenuItem(h).children(
        DropdownMenu(h, {
          props: { open: model.open, items: userActions, side: "right", align: "end", sideOffset: 4 },
          onEmit: {
            RequestedOpen: () => NavUserMessage.RequestedOpen(),
            RequestedClose: () => NavUserMessage.RequestedClose(),
            Picked: () => NavUserMessage.RequestedClose(),
            Highlighted: silent,
            RequestedQuery: silent,
            Settled: silent
          },
          view: (menu) =>
            h.div.children(
              SidebarMenuButton(h, {
                element: DropdownMenuTrigger(h, menu),
                size: "lg",
                class: "data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              }).children(userCard(h, "trigger"), Icon(h, ChevronsUpDownIcon, { class: "ml-auto size-4" })),
              DropdownMenuContent(h, menu, { class: "w-fit min-w-56" }).children(
                DropdownMenuLabel(h, menu, { class: "p-0 font-normal" }).children(
                  h.div.class("flex items-center gap-2 px-1 py-1.5 text-left text-sm").children(userCard(h, "label"))
                ),
                DropdownMenuSeparator(h, menu),
                DropdownMenuGroup(h, menu, { group: "pro" }).children(
                  DropdownMenuLabel(h, menu, { group: "pro", class: "sr-only" }).children("Upgrade"),
                  DropdownMenuItem(h, menu, { value: "upgrade" }).children(Icon(h, SparklesIcon), "Upgrade to Pro")
                ),
                DropdownMenuSeparator(h, menu),
                DropdownMenuGroup(h, menu, { group: "account" }).children(
                  DropdownMenuLabel(h, menu, { group: "account", class: "sr-only" }).children("Account"),
                  DropdownMenuItem(h, menu, { value: "account" }).children(Icon(h, BadgeCheckIcon), "Account"),
                  DropdownMenuItem(h, menu, { value: "billing" }).children(Icon(h, CreditCardIcon), "Billing"),
                  DropdownMenuItem(h, menu, { value: "notifications" }).children(Icon(h, BellIcon), "Notifications")
                ),
                DropdownMenuSeparator(h, menu),
                DropdownMenuItem(h, menu, { value: "logout" }).children(Icon(h, LogOutIcon), "Log out")
              )
            )
        })
      )
    )
})
