import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ArrowRightIcon,
  BlocksIcon,
  BookOpenIcon,
  ChevronUpIcon,
  DownloadIcon,
  FileTextIcon,
  PaletteIcon,
  PanelLeftIcon,
  SearchIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Avatar } from "@/registry/new-york/ui/avatar"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button, buttonVariants } from "@/registry/new-york/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { Checkbox } from "@/registry/new-york/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/new-york/ui/input-group"
import { Item, ItemContent, ItemFooter, ItemGroup } from "@/registry/new-york/ui/item"
import { Progress } from "@/registry/new-york/ui/progress"
import { RadioGroupItem, RadioGroupPrimitive, RadioGroupRoot } from "@/registry/new-york/ui/radio-group"
import { Separator } from "@/registry/new-york/ui/separator"
import { Switch } from "@/registry/new-york/ui/switch"
import { Textarea } from "@/registry/new-york/ui/textarea"
import { AppRoute } from "#site/routes"
import { silent } from "./shared"

const Draft = Schema.Struct({
  name: Schema.String,
  message: Schema.String,
  visibility: Schema.String,
  emailAlerts: Schema.Boolean,
  compact: Schema.Boolean
})
type Draft = typeof Draft.Type

const initialDraft: Draft = { name: "", message: "", visibility: "Private", emailAlerts: true, compact: true }

const sameDraft = (a: Draft, b: Draft) =>
  a.name === b.name && a.message === b.message && a.visibility === b.visibility && a.emailAlerts === b.emailAlerts &&
  a.compact === b.compact

const ComponentSamplerMessage = UiSchema.TaggedEnum({
  ClickedSave: {},
  ClickedSample: {},
  ClickedReset: {},
  UpdatedName: { value: Schema.String },
  UpdatedMessage: { value: Schema.String },
  PickedVisibility: { value: Schema.String },
  ToggledEmailAlerts: { checked: Schema.Boolean },
  ToggledCompact: { checked: Schema.Boolean },
  RequestedOpenDialog: {},
  RequestedCloseDialog: {},
  RequestedOpenActions: {},
  RequestedCloseActions: {},
  PickedAction: { value: Schema.String }
})

/** Buttons, inputs, badges, a radio group, a checkbox, a switch, a dialog and a menu, working together. */
export const ComponentSampler = Html.component({
  name: "ComponentSampler",
  model: Schema.Struct({
    draft: Draft,
    saved: Schema.NullOr(Draft),
    dialog: Schema.Boolean,
    actions: Schema.Boolean
  }),
  message: ComponentSamplerMessage
}).make({
  init: () => ({ draft: initialDraft, saved: null, dialog: false, actions: false }),
  update: {
    ClickedSave: ($) => $.evolve({ saved: $.model.draft }),
    ClickedSample: ($) =>
      $.evolve({ draft: { ...$.model.draft, name: "Alex Morgan", message: "Thanks for trying the component sampler!" } }),
    ClickedReset: ($) => $.evolve({ draft: initialDraft }),
    UpdatedName: ($, { value }) => $.evolve({ draft: { ...$.model.draft, name: value } }),
    UpdatedMessage: ($, { value }) => $.evolve({ draft: { ...$.model.draft, message: value } }),
    PickedVisibility: ($, { value }) => $.evolve({ draft: { ...$.model.draft, visibility: value } }),
    ToggledEmailAlerts: ($, { checked }) => $.evolve({ draft: { ...$.model.draft, emailAlerts: checked } }),
    ToggledCompact: ($, { checked }) => $.evolve({ draft: { ...$.model.draft, compact: checked } }),
    RequestedOpenDialog: ($) => $.evolve({ dialog: true }),
    RequestedCloseDialog: ($) => $.evolve({ dialog: false }),
    RequestedOpenActions: ($) => $.evolve({ actions: true }),
    RequestedCloseActions: ($) => $.evolve({ actions: false }),
    PickedAction: ($, { value }) =>
      value === "restore" && $.model.saved !== null
        ? $.evolve({ draft: $.model.saved, actions: false })
        : value === "clear"
        ? $.evolve({ draft: { ...$.model.draft, message: "" }, actions: false })
        : $.evolve({ actions: false })
  },
  view: (h, model) => {
    const { draft, saved } = model
    const isSaved = saved !== null && sameDraft(saved, draft)
    return Card(h).attrs({ role: "region", "aria-label": "Component sampler" }).children(
      CardContent(h, { class: "grid gap-4" }).children(
        h.div.class("flex flex-wrap items-center gap-2").children(
          Button(h, { size: "sm", onPress: ComponentSamplerMessage.ClickedSave() }).children("Save", Icon(h, ArrowRightIcon)),
          Button(h, { variant: "secondary", size: "sm", onPress: ComponentSamplerMessage.ClickedSample() }).children("Sample"),
          Button(h, { variant: "outline", size: "sm", onPress: ComponentSamplerMessage.ClickedReset() }).children("Reset")
        ),
        h.div.class("grid gap-3").children(
          InputGroup(h).children(
            InputGroupInput(h, {
              props: { value: draft.name },
              onUpdate: ({ value }) => ComponentSamplerMessage.UpdatedName({ value })
            }).attrs({ "aria-label": "Name", placeholder: "Name" }),
            InputGroupAddon(h, { align: "inline-end" }).attr("aria-hidden", "true").children(Icon(h, SearchIcon))
          ),
          Textarea(h, {
            class: "resize-none [field-sizing:fixed]",
            props: { value: draft.message },
            onUpdate: ({ value }) => ComponentSamplerMessage.UpdatedMessage({ value })
          }).attrs({ "aria-label": "Message", placeholder: "Message", rows: "2" })
        ),
        h.div.class("flex flex-wrap items-center gap-2").children(
          h.span.attr("role", "status").children(Badge(h).children(isSaved ? "Saved" : "Draft")),
          Badge(h, { variant: "secondary" }).children("Demo"),
          h.div.class("ms-auto flex items-center gap-2.5").children(
            RadioGroupPrimitive(h, {
              props: { value: draft.visibility, items: [{ value: "Private" }, { value: "Public" }] },
              onEmit: { Picked: ({ value }) => ComponentSamplerMessage.PickedVisibility({ value }) },
              view: (radioGroup) =>
                RadioGroupRoot(h, radioGroup, { class: "!flex !w-auto gap-2.5" }).attr("aria-label", "Message visibility").children(
                  RadioGroupItem(h, radioGroup, { value: "Private" }).attr("aria-label", "Private"),
                  RadioGroupItem(h, radioGroup, { value: "Public" }).attr("aria-label", "Public")
                )
            }),
            Checkbox(h, {
              key: "email-alerts",
              props: { checked: draft.emailAlerts },
              attrs: { "aria-label": "Email alerts" },
              onEmit: { Toggled: ({ checked }) => ComponentSamplerMessage.ToggledEmailAlerts({ checked }) }
            }),
            Switch(h, {
              size: "sm",
              props: { checked: draft.compact },
              onToggle: ({ checked }) => ComponentSamplerMessage.ToggledCompact({ checked })
            }).attr("aria-label", "Compact preview")
          )
        ),
        h.div.class("flex items-center justify-between gap-2").children(
          Dialog(h, {
            props: { open: model.dialog },
            onEmit: {
              RequestedOpen: () => ComponentSamplerMessage.RequestedOpenDialog(),
              RequestedClose: () => ComponentSamplerMessage.RequestedCloseDialog(),
              Settled: silent
            },
            view: (dialog) =>
              h.div.children(
                Button(h, { variant: "outline", size: "sm", element: DialogTrigger(h, dialog) }).children("Dialog"),
                DialogContent(h, dialog).children(
                  DialogHeader(h).children(
                    DialogTitle(h, dialog).children("Message preview"),
                    DialogDescription(h, dialog).children("This draft is only visible in this demo.")
                  ),
                  h.div.class(cn("bg-muted grid gap-2 rounded-(--radius) p-4 text-sm [overflow-wrap:anywhere]", draft.compact && "gap-1 p-2.5")).children(
                    h.strong(draft.name.trim() || "Unnamed draft"),
                    h.p.class("max-h-48 overflow-y-auto whitespace-pre-wrap").children(draft.message.trim() || "No message yet."),
                    h.p.class("text-muted-foreground").children(`${draft.visibility} · Email alerts ${draft.emailAlerts ? "on" : "off"}`)
                  ),
                  DialogFooter(h).children(Button(h, { variant: "outline", element: DialogClose(h, dialog) }).children("Done"))
                )
              )
          }),
          DropdownMenu(h, {
            props: {
              open: model.actions,
              side: "top",
              align: "end",
              items: [
                { value: "restore", label: "Restore saved draft", disabled: saved === null || isSaved },
                { value: "clear", label: "Clear message", disabled: draft.message === "" }
              ]
            },
            onEmit: {
              RequestedOpen: () => ComponentSamplerMessage.RequestedOpenActions(),
              RequestedClose: () => ComponentSamplerMessage.RequestedCloseActions(),
              Picked: ({ value }) => ComponentSamplerMessage.PickedAction({ value }),
              Highlighted: silent,
              RequestedQuery: silent,
              Settled: silent
            },
            view: (menu) =>
              h.div.children(
                DropdownMenuTrigger(h, menu, { class: cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2.5 pe-0") }).children(
                  "Quick actions",
                  h.span.class("grid w-8 self-stretch place-items-center border-s").children(Icon(h, ChevronUpIcon))
                ),
                DropdownMenuContent(h, menu).children(
                  DropdownMenuLabel(h, menu).children("Draft actions"),
                  DropdownMenuSeparator(h, menu),
                  DropdownMenuItem(h, menu, { value: "restore" }).children("Restore saved draft"),
                  DropdownMenuItem(h, menu, { value: "clear" }).children("Clear message")
                )
              )
          })
        )
      )
    )
  }
})

const navGroups = [
  {
    label: "Explore",
    links: [
      { label: "Overview", href: AppRoute.print(AppRoute.Doc({ params: { slug: "introduction" } })), icon: BookOpenIcon },
      { label: "Components", href: AppRoute.print(AppRoute.Components()), icon: BlocksIcon },
      { label: "Theming", href: AppRoute.print(AppRoute.Doc({ params: { slug: "theming" } })), icon: PaletteIcon }
    ]
  },
  {
    label: "Guides",
    links: [
      { label: "Installation", href: AppRoute.print(AppRoute.Doc({ params: { slug: "installation" } })), icon: DownloadIcon },
      { label: "Sidebar", href: AppRoute.print(AppRoute.Component({ params: { name: "sidebar" } })), icon: PanelLeftIcon },
      { label: "Fields", href: AppRoute.print(AppRoute.Component({ params: { name: "field" } })), icon: FileTextIcon }
    ]
  }
]

/** Shortcuts into the docs. */
export const ShowcaseNavigation = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardContent(h, { class: "grid gap-3" }).children(
      h.div.class("flex items-center gap-2").children(
        h.span.attr("aria-hidden", "true").children(Avatar(h, { key: "brand", props: {}, fallback: "SE" })),
        h.div.children(CardTitle(h).children("Shadcn Effect"), CardDescription(h).children("Documentation"))
      ),
      Separator(h),
      h.nav.class("grid grid-cols-2 gap-2").attr("aria-label", "Documentation shortcuts").children(
        navGroups.map((group) =>
          h.div.key(group.label).class("bg-muted grid min-w-0 gap-1 rounded-(--radius) p-1").children(
            h.div.class("text-muted-foreground px-1.5 text-xs font-medium").children(group.label),
            h.ul.attr("role", "list").children(
              group.links.map((link) =>
                h.li.key(link.href).children(
                  h.a
                    .class(cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-full justify-start gap-1.5 px-1.5 text-xs [&>svg]:size-3.5"))
                    .attr("href", link.href)
                    .children(Icon(h, link.icon), link.label)
                )
              )
            )
          )
        )
      )
    )
  )

const savingsGoals = [
  { label: "Retirement", target: "$420,000", saved: "$273,000", percent: 65 },
  { label: "Real Estate", target: "$85,000", saved: "$27,200", percent: 32 }
]

export const SavingsTargets = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardHeader(h).children(
      CardTitle(h).children(h.h3("Savings Targets")),
      CardDescription(h).children("Track progress on your active savings goals.")
    ),
    CardContent(h).children(
      ItemGroup(h, { class: "gap-3" }).children(
        savingsGoals.map((goal) =>
          Item(h, { variant: "muted", size: "sm", class: "flex-col items-stretch gap-3" }).key(goal.label).attr("role", "listitem").children(
            ItemContent(h, { class: "gap-2.5" }).children(
              h.span.class("text-muted-foreground text-xs font-medium tracking-wider uppercase").children(goal.label),
              h.span.class("text-[1.75rem] leading-[1.1] font-semibold tabular-nums").children(goal.target),
              Progress(h, { key: goal.label, props: { value: goal.percent }, attrs: { "aria-label": `${goal.label} savings progress` } })
            ),
            ItemFooter(h).children(
              h.span.class("text-muted-foreground").children(`${goal.percent}% achieved`),
              h.span.class("font-medium tabular-nums").children(goal.saved)
            )
          )
        )
      )
    ),
    CardFooter(h, { class: "justify-center text-center" }).children(
      CardDescription(h).children("You have not met your targets for this year.")
    )
  )
