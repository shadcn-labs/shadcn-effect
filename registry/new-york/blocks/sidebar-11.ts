import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronRightIcon, FileIcon, FolderIcon } from "@/registry/new-york/lib/icons"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/registry/new-york/ui/breadcrumb"
import { Collapsible, CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "@/registry/new-york/ui/collapsible"
import { Separator } from "@/registry/new-york/ui/separator"
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarProvider, SidebarRail, SidebarTrigger, SidebarWrapper } from "@/registry/new-york/ui/sidebar"
import { PageBody } from "./shared/sidebar"

const silent = () => undefined

interface Folder {
  readonly name: string
  readonly children: ReadonlyArray<Tree>
}

type Tree = string | Folder

const dir = (name: string, ...children: ReadonlyArray<Tree>): Folder => ({ name, children })

const changes = [
  { file: "README.md", state: "M" },
  { file: "api/hello/route.ts", state: "U" },
  { file: "app/layout.tsx", state: "M" }
]

const tree: ReadonlyArray<Tree> = [
  dir("app", dir("api", dir("hello", "route.ts")), "page.tsx", "layout.tsx", dir("blog", "page.tsx")),
  dir("components", dir("ui", "button.tsx", "card.tsx"), "header.tsx", "footer.tsx"),
  dir("lib", "util.ts"),
  dir("public", "favicon.ico", "vercel.svg"),
  ".eslintrc.json",
  ".gitignore",
  "next.config.js",
  "tailwind.config.js",
  "package.json",
  "README.md"
]

/** A file, or a folder that opens its children below it. */
const treeNode = <Msg>(
  h: Html.H<Msg>,
  open: ReadonlyArray<string>,
  item: Tree,
  parent: string
): Html.Element<Msg, any, any, any, any> => {
  if (typeof item === "string") {
    return SidebarMenuButton(h, { isActive: item === "button.tsx", class: "data-active:bg-transparent" })
      .key(item)
      .children(Icon(h, FileIcon), item)
  }
  const { name, children } = item
  const path = `${parent}/${name}`
  return SidebarMenuItem(h).key(name).children(
    Collapsible(h, {
      key: path,
      props: { open: open.includes(path) },
      onEmit: { Toggled: ({ open }) => Sidebar11Message.ToggledFolder({ path, open }) as never, Settled: silent },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible, { class: "group/collapsible [&[data-open]>button>svg:first-child]:rotate-90" }).children(
          SidebarMenuButton(h, { element: CollapsibleTrigger(h, collapsible) }).children(
            Icon(h, ChevronRightIcon, { class: "transition-transform" }),
            Icon(h, FolderIcon),
            name
          ),
          CollapsibleContent(h, collapsible)?.children(SidebarMenuSub(h).children(children.map((child) => treeNode(h, open, child, path))))
        )
    })
  )
}

const Sidebar11Message = UiSchema.TaggedEnum({ ToggledFolder: { path: Schema.String, open: Schema.Boolean } })

/** A sidebar with a collapsible file tree. */
export const Sidebar11 = Html.component({
  name: "Sidebar11",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Sidebar11Message
}).make({
  init: () => ({ open: ["/components", "/components/ui"] }),
  update: {
    ToggledFolder: ($, { path, open }) =>
      $.evolve({ open: open ? [...$.model.open, path] : $.model.open.filter((candidate) => candidate !== path) })
  },
  view: (h, model) =>
    SidebarProvider(h, {
      props: {},
      onEmit: { Changed: silent },
      view: (sidebar) =>
        SidebarWrapper(h, sidebar).children(
          Sidebar(h, sidebar).children(
            SidebarContent(h).children(
              SidebarGroup(h).children(
                SidebarGroupLabel(h).children("Changes"),
                SidebarGroupContent(h).children(
                  SidebarMenu(h).children(
                    changes.map((change) =>
                      SidebarMenuItem(h).key(change.file).children(
                        SidebarMenuButton(h).children(Icon(h, FileIcon), change.file),
                        SidebarMenuBadge(h).children(change.state)
                      )
                    )
                  )
                )
              ),
              SidebarGroup(h).children(
                SidebarGroupLabel(h).children("Files"),
                SidebarGroupContent(h).children(SidebarMenu(h).children(tree.map((item) => treeNode(h, model.open, item, ""))))
              )
            ),
            SidebarRail(h, sidebar)
          ),
          SidebarInset(h).children(
            h.header.class("flex h-16 shrink-0 items-center gap-2 border-b px-4").children(
              SidebarTrigger(h, sidebar, { class: "-ml-1" }),
              Separator(h, { orientation: "vertical", class: "mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto" }),
              Breadcrumb(h).children(
                BreadcrumbList(h).children(
                  BreadcrumbItem(h, { class: "hidden md:block" }).children(BreadcrumbLink(h).attr("href", "#").children("components")),
                  BreadcrumbSeparator(h, { class: "hidden md:block" }),
                  BreadcrumbItem(h, { class: "hidden md:block" }).children(BreadcrumbLink(h).attr("href", "#").children("ui")),
                  BreadcrumbSeparator(h, { class: "hidden md:block" }),
                  BreadcrumbItem(h).children(BreadcrumbPage(h).children("button.tsx"))
                )
              )
            ),
            PageBody(h)
          )
        )
    })
})
