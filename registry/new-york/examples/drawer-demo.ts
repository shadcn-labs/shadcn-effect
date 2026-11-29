import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { Button } from "@/registry/new-york/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from "@/registry/new-york/ui/drawer"
import { MinusIcon, PlusIcon } from "@/registry/new-york/lib/icons"

const data = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349]

const DrawerDemoMessage = UiSchema.TaggedEnum({
  RequestedOpenGoal: {},
  RequestedCloseGoal: {},
  ClickedDecrease: {},
  ClickedIncrease: {},
  ClickedSubmit: {}
})

const clamp = (goal: number) => Math.max(200, Math.min(400, goal))

export const DrawerDemo = Html.component({
  name: "DrawerDemo",
  model: Schema.Struct({ open: Schema.Boolean, goal: Schema.Number }),
  message: DrawerDemoMessage
}).make({
  init: () => ({ open: false, goal: 350 }),
  update: {
    RequestedOpenGoal: ($) => $.evolve({ open: true }),
    RequestedCloseGoal: ($) => $.evolve({ open: false }),
    ClickedDecrease: ($) => $.evolve({ goal: (goal) => clamp(goal - 10) }),
    ClickedIncrease: ($) => $.evolve({ goal: (goal) => clamp(goal + 10) }),
    ClickedSubmit: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Drawer(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => DrawerDemoMessage.RequestedOpenGoal(),
        RequestedClose: () => DrawerDemoMessage.RequestedCloseGoal(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div(
          Button(h, { variant: "outline", element: DrawerTrigger(h, drawer) }).children("Open Drawer"),
          DrawerContent(h, drawer).children(
            h.div.class("mx-auto w-full max-w-sm").children(
              DrawerHeader(h).children(
                DrawerTitle(h, drawer).children("Move Goal"),
                DrawerDescription(h, drawer).children("Set your daily activity goal.")
              ),
              h.div.class("p-4 pb-0").children(
                h.div.class("flex items-center justify-center space-x-2").children(
                  Button(h, {
                    variant: "outline",
                    size: "icon",
                    class: "h-8 w-8 shrink-0 rounded-full",
                    props: { disabled: model.goal <= 200 },
                    onPress: DrawerDemoMessage.ClickedDecrease()
                  }).children(Icon(h, MinusIcon), h.span.class("sr-only").children("Decrease")),
                  h.div.class("flex-1 text-center").children(
                    h.div.class("text-7xl font-bold tracking-tighter").children(String(model.goal)),
                    h.div.class("text-muted-foreground text-[0.70rem] uppercase").children("Calories/day")
                  ),
                  Button(h, {
                    variant: "outline",
                    size: "icon",
                    class: "h-8 w-8 shrink-0 rounded-full",
                    props: { disabled: model.goal >= 400 },
                    onPress: DrawerDemoMessage.ClickedIncrease()
                  }).children(Icon(h, PlusIcon), h.span.class("sr-only").children("Increase"))
                ),
                h.div.class("mt-3 flex h-[120px] items-end gap-1").attr("aria-hidden", "true").children(
                  data.map((goal, index) =>
                    h.div
                      .key(String(index))
                      .class("bg-foreground flex-1 opacity-90")
                      .attr("style", `height: ${(goal / 400) * 100}%`)
                  )
                )
              ),
              DrawerFooter(h).children(
                Button(h, { onPress: DrawerDemoMessage.ClickedSubmit() }).children("Submit"),
                Button(h, { variant: "outline", element: DrawerClose(h, drawer) }).children("Cancel")
              )
            )
          )
        )
    })
})
