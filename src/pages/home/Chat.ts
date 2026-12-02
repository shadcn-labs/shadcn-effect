import { Command, Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ArrowUpIcon,
  GlobeIcon,
  ImageIcon,
  MessageCircleDashedIcon,
  PaperclipIcon,
  PlusIcon,
  RotateCwIcon,
  TelescopeIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/new-york/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupButton, inputGroupButtonVariants } from "@/registry/new-york/ui/input-group"
import { buttonVariants } from "@/registry/new-york/ui/button"
import { silent } from "./shared"

// A read-only chat that plays a scripted conversation, as on shadcn-remix's home page.
const TURNS = [
  {
    user: "I’m building a chat for our app and the scroll behavior is driving me nuts. Every time the AI streams a reply, the whole thread jumps around.",
    assistant:
      "That’s the classic streaming scroll problem. Wrap your message list in MessageScroller: the viewport pins to the bottom as tokens arrive, while preserving the reader’s position when they scroll up."
  },
  {
    user: "Okay, but when someone sends a new message the view still feels jarring — like the whole conversation reloads from the top.",
    assistant: "Turn anchoring fixes that. The latest exchange settles into view without snapping the entire conversation back to the document top."
  },
  {
    user: "And if they’ve scrolled up to re-read an older answer? I don’t want to yank them back down.",
    assistant:
      "Auto-scroll only runs while the viewport is already pinned to the bottom. Scrolling up deliberately opts out until the reader returns to the newest message."
  },
  {
    user: "Last one — does this work with assistive tech?",
    assistant: "Yes. New messages are exposed through a live log, and every scroll or send control remains a real keyboard-accessible button."
  }
]

const ChatMessage = Schema.Struct({ role: Schema.Literals(["user", "assistant"]), content: Schema.String })

const End = Html.ref("HomeChat.end", "div")

const MessageScrollerDemoMessage = UiSchema.TaggedEnum({
  SubmittedTurn: {},
  CompletedReply: { content: Schema.String },
  ClickedReset: {},
  RequestedOpenMenu: {},
  RequestedCloseMenu: {}
})

/** How long the assistant "thinks" before its scripted reply. */
const Reply = Command.make("HomeChatReply", { args: { content: Schema.String } }, ({ content }) =>
  Effect.sleep("600 millis").pipe(Effect.as(MessageScrollerDemoMessage.CompletedReply({ content }))))

const scrollToEnd = HtmlCommand.scrollIntoView(End, () => Component.noop, { behavior: "smooth", block: "end" })

const bubble = "rounded-xl px-3 py-2 text-sm"

export const MessageScrollerDemo = Html.component({
  name: "MessageScrollerDemo",
  model: Schema.Struct({ messages: Schema.Array(ChatMessage), busy: Schema.Boolean, menu: Schema.Boolean }),
  message: MessageScrollerDemoMessage
}).make({
  init: () => ({ messages: [], busy: false, menu: false }),
  update: {
    SubmittedTurn: ($) => {
      const turn = TURNS[$.model.messages.length / 2]
      if (turn === undefined || $.model.busy) return $.model
      return $.evolve({ messages: [...$.model.messages, { role: "user" as const, content: turn.user }], busy: true })
        .run(Reply.make({ content: turn.assistant }))
        .run(scrollToEnd)
    },
    CompletedReply: ($, { content }) =>
      $.model.busy
        ? $.evolve({ messages: [...$.model.messages, { role: "assistant" as const, content }], busy: false }).run(scrollToEnd)
        : $.model,
    ClickedReset: ($) => $.evolve({ messages: [], busy: false }),
    RequestedOpenMenu: ($) => $.evolve({ menu: true }),
    RequestedCloseMenu: ($) => $.evolve({ menu: false })
  },
  view: (h, model) => {
    const nextTurn = model.busy ? undefined : TURNS[model.messages.length / 2]
    const queued = TURNS[Math.floor(model.messages.length / 2)]
    return Card(h, { class: "mx-auto h-[35rem] w-full max-w-sm gap-0" }).children(
      CardHeader(h, { class: "border-b pb-(--card-spacing,1rem)" }).children(
        CardTitle(h).children("New Chat"),
        CardDescription(h).children("How can I help you today?"),
        CardAction(h).children(
          Button(h, { variant: "outline", size: "icon", props: { disabled: model.busy }, onPress: MessageScrollerDemoMessage.ClickedReset() })
            .attr("aria-label", "Reset conversation")
            .children(Icon(h, RotateCwIcon))
        )
      ),
      CardContent(h, { class: "flex-1 overflow-hidden p-0" }).children(
        model.messages.length === 0
          ? Empty(h, { class: "h-full" }).children(
            EmptyHeader(h).children(
              EmptyMedia(h, { variant: "icon" }).children(Icon(h, MessageCircleDashedIcon)),
              EmptyTitle(h).children("Morning, shadcn!"),
              EmptyDescription(h).children("What are we working on today? Press send to start a new conversation")
            )
          )
          : h.div
            .class("flex h-full flex-col gap-4 overflow-y-auto p-6")
            .attrs({ role: "log", "aria-live": "polite", "aria-busy": model.busy ? "true" : "false" })
            .children(
              model.messages.map((message, index) =>
                h.div
                  .key(String(index))
                  .class(cn(bubble, message.role === "user" ? "bg-primary text-primary-foreground ms-auto max-w-[85%]" : "bg-muted max-w-[90%]"))
                  .children(message.content)
              ),
              model.busy ? h.div.class(cn(bubble, "bg-muted text-muted-foreground max-w-[90%]")).children("Thinking…") : null,
              h.div.ref(End)
            )
      ),
      CardFooter(h, { class: "flex-col gap-2" }).children(
        h.form.class("w-full").on("submit", () => MessageScrollerDemoMessage.SubmittedTurn(), { preventDefault: true }).children(
          InputGroup(h).children(
            h.div.class("h-14 w-full px-3 py-2.5 text-sm").children(
              h.span
                .class(cn("line-clamp-2 overflow-hidden", model.busy ? "opacity-60" : "opacity-100"))
                .children(queued?.user ?? "No messages queued. Reset the conversation.")
            ),
            InputGroupAddon(h, { align: "block-end", class: "pt-1" }).children(
              DropdownMenu(h, {
                props: {
                  open: model.menu,
                  side: "top",
                  align: "start",
                  items: [
                    { value: "files", label: "Add Photos & Files" },
                    { value: "image", label: "Create Image" },
                    { value: "research", label: "Deep Research" },
                    { value: "search", label: "Web Search" }
                  ]
                },
                onEmit: {
                  RequestedOpen: () => MessageScrollerDemoMessage.RequestedOpenMenu(),
                  RequestedClose: () => MessageScrollerDemoMessage.RequestedCloseMenu(),
                  Picked: () => MessageScrollerDemoMessage.RequestedCloseMenu(),
                  Highlighted: silent,
                  RequestedQuery: silent,
                  Settled: silent
                },
                view: (menu) =>
                  h.div.children(
                    DropdownMenuTrigger(h, menu, {
                      class: cn(buttonVariants({ variant: "outline" }), inputGroupButtonVariants({ size: "icon-sm" }))
                    })
                      .attrs({ type: "button", "aria-label": "Add files" })
                      .children(Icon(h, PlusIcon)),
                    DropdownMenuContent(h, menu, { class: "w-44" }).children(
                      DropdownMenuItem(h, menu, { value: "files" }).children(Icon(h, PaperclipIcon), "Add Photos & Files"),
                      DropdownMenuSeparator(h, menu),
                      DropdownMenuItem(h, menu, { value: "image" }).children(Icon(h, ImageIcon), "Create Image"),
                      DropdownMenuItem(h, menu, { value: "research" }).children(Icon(h, TelescopeIcon), "Deep Research"),
                      DropdownMenuItem(h, menu, { value: "search" }).children(Icon(h, GlobeIcon), "Web Search")
                    )
                  )
              }),
              InputGroupButton(h, {
                variant: "default",
                size: "icon-sm",
                class: "ms-auto",
                props: { disabled: nextTurn === undefined },
                onPress: MessageScrollerDemoMessage.SubmittedTurn()
              })
                .attr("aria-label", "Send")
                .children(Icon(h, ArrowUpIcon))
            )
          )
        )
      )
    )
  }
})
