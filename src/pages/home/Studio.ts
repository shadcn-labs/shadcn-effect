import type { Html } from "effect/ui/html"
import { Icon } from "@/registry/new-york/lib/icon"
import { AlertCircleIcon, ArrowRightIcon, LockKeyholeIcon, PlusIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button, buttonVariants } from "@/registry/new-york/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/new-york/ui/empty"
import { Field, FieldGroup, FieldLabel } from "@/registry/new-york/ui/field"
import { inputClass } from "@/registry/new-york/ui/input"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/new-york/ui/item"
import { Separator } from "@/registry/new-york/ui/separator"

// A static input: these cards keep no state, so a plain `<input>` with the registry's look does.
const staticInput = <Msg>(h: Html.H<Msg>, attrs: Readonly<Record<string, string>>) =>
  h.input.class(inputClass).attrs({ "data-slot": "input", ...attrs })

export const AccountAccess = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardHeader(h).children(CardTitle(h).children("Account Access"), CardDescription(h).children("Update your credentials or re-authenticate.")),
    CardContent(h).children(
      FieldGroup(h).children(
        Field(h).children(
          FieldLabel(h).attr("for", "email-address").children("Email Address"),
          staticInput(h, { id: "email-address", type: "email", placeholder: "artist@studio.inc" })
        ),
        Field(h).children(
          h.div.class("flex items-center justify-between").children(
            FieldLabel(h).attr("for", "current-password").children("Current Password"),
            h.a
              .class("text-muted-foreground hover:text-foreground text-xs font-medium tracking-wider uppercase")
              .attr("href", "#")
              .children("Forgot?")
          ),
          staticInput(h, { id: "current-password", type: "password", placeholder: "••••••••••••••••••••••••" })
        )
      )
    ),
    CardFooter(h, { class: "flex-col gap-4" }).children(
      Button(h, { class: "w-full" }).children(Icon(h, LockKeyholeIcon), "Update Security"),
      Item(h, { variant: "muted", class: "w-full", element: h.a.attr("href", "#") }).children(
        ItemMedia(h, { variant: "icon" }).children(Icon(h, AlertCircleIcon, { class: "text-destructive" })),
        ItemContent(h).children(
          ItemTitle(h).children("Danger Zone"),
          ItemDescription(h, { class: "line-clamp-1" }).children("Archive account and remove catalog")
        ),
        Icon(h, ArrowRightIcon)
      )
    )
  )

/** A static 21×21 pattern drawn like a version-1 QR code. */
const QR_CELLS = [
  "111111100101101111111",
  "100000101001001000001",
  "101110101111101011101",
  "101110100100001011101",
  "101110101010101011101",
  "100000100111001000001",
  "111111101010101111111",
  "000000001101000000000",
  "101011111001111010110",
  "010100001110010101001",
  "111010111011101111010",
  "001101000101000010101",
  "110111101111010111011",
  "000000001001010001010",
  "111111101101111101001",
  "100000100010001001111",
  "101110101011101110100",
  "101110100110100010011",
  "101110101000111101110",
  "100000101101000011001",
  "111111101011101101111"
]

export const QrConnect = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardContent(h, { class: "flex justify-center pt-6" }).children(
      h.div.class("rounded-xl border bg-white p-4").children(
        h.svg
          .class("block size-40 text-black")
          .attrs({ viewBox: "0 0 21 21", role: "img", "aria-label": "Connect device QR code", "shape-rendering": "crispEdges" })
          .children(
            h.el("rect").attrs({ width: "21", height: "21", fill: "white" }),
            QR_CELLS.flatMap((row, y) =>
              [...row].flatMap((cell, x) =>
                cell === "1"
                  ? [h.el("rect").key(`${x}-${y}`).attrs({ x: String(x), y: String(y), width: "1", height: "1", fill: "currentColor" })]
                  : []
              )
            )
          )
      )
    ),
    CardHeader(h, { class: "text-center" }).children(
      CardTitle(h).children("Scan to connect your mobile device"),
      CardDescription(h, { class: "text-balance" }).children("Open the Ledger mobile app and scan this code to link your device.")
    )
  )

export const EmptyDistributeTrack = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardContent(h).children(
      Empty(h, { class: "p-4" }).children(
        EmptyHeader(h).children(
          EmptyMedia(h, { variant: "icon" }).children(Icon(h, PlusIcon)),
          EmptyTitle(h).children("Distribute Track"),
          EmptyDescription(h).children("Upload your first master to start reaching listeners on Spotify, Apple Music, and more.")
        ),
        EmptyContent(h).children(Button(h).children("Create Release"))
      )
    )
  )

const AREA_PATH = "M0 52L18 40L36 46L54 70L72 50L100 49V86H0Z"
const STROKE_PATH = "M0 52L18 40L36 46L54 70L72 50L100 49"

export const AnalyticsCard = <Msg>(h: Html.H<Msg>) =>
  Card(h, { size: "sm", class: "pb-0" }).children(
    CardHeader(h).children(
      CardTitle(h).children("Analytics"),
      CardDescription(h, { class: "flex items-center gap-2" }).children("418.2K Visitors ", Badge(h).children("+10%")),
      CardAction(h).children(h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "#").children("View Analytics"))
    ),
    h.svg
      .class("block aspect-[1/0.35] w-full text-(--chart-1)")
      .attrs({ viewBox: "0 0 100 86", preserveAspectRatio: "none", role: "img", "aria-label": "Visitor trend" })
      .children(
        h.el("path").attrs({ d: AREA_PATH, fill: "currentColor", opacity: "0.28" }),
        h.el("path").attrs({ d: STROKE_PATH, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "vector-effect": "non-scaling-stroke" })
      )
  )

const usage = [
  { hour: "6a", kw: 1.2 },
  { hour: "8a", kw: 2.8 },
  { hour: "10a", kw: 3.1 },
  { hour: "12p", kw: 2.4 },
  { hour: "2p", kw: 3.4 },
  { hour: "4p", kw: 2.9 },
  { hour: "6p", kw: 3.8 },
  { hour: "8p", kw: 3.2 }
]
const maxUsage = Math.max(...usage.map(({ kw }) => kw))

export const PowerUsage = <Msg>(h: Html.H<Msg>) =>
  Card(h).children(
    CardHeader(h).children(CardTitle(h).children("Power Usage"), CardDescription(h).children("Whole Home")),
    CardContent(h, { class: "flex flex-col gap-4" }).children(
      h.div.class("flex h-[140px] w-full items-end gap-2").attrs({ role: "img", "aria-label": "Power usage by hour" }).children(
        usage.map(({ hour, kw }) =>
          h.div.key(hour).class("flex h-full flex-1 flex-col justify-end gap-1.5").children(
            h.div.class("min-h-2 rounded-t bg-(--chart-2)").style({ height: `${(kw / maxUsage) * 100}%` }),
            h.span.class("text-muted-foreground text-center text-xs").children(hour)
          )
        )
      ),
      Separator(h),
      h.div.class("grid grid-cols-2 gap-4").children(
        [
          { label: "Currently Using", value: "3.4 kW" },
          { label: "Solar Gen", value: "+1.2 kW" }
        ].map((stat) =>
          h.div.key(stat.label).class(cn("flex flex-col gap-0.5")).children(
            h.span.class("text-muted-foreground text-sm").children(stat.label),
            h.span.class("text-lg font-semibold tabular-nums").children(stat.value)
          )
        )
      )
    )
  )
