import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  TypographyBlockquote,
  TypographyH1,
  TypographyH2,
  TypographyH3,
  TypographyLead,
  TypographyList,
  TypographyP,
  TypographyTable,
  TypographyTd,
  TypographyTh,
  TypographyTr
} from "@/registry/new-york/ui/typography"

const treasury = [
  ["Empty", "Overflowing"],
  ["Modest", "Satisfied"],
  ["Full", "Ecstatic"]
] as const

export const TypographyDemo = Html.component({
  name: "TypographyDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.children(
      TypographyH1(h).children("Taxing Laughter: The Joke Tax Chronicles"),
      TypographyLead(h, { class: "leading-7 [&:not(:first-child)]:mt-6" }).children(
        "Once upon a time, in a far-off land, there was a very lazy king who spent all day lounging on his throne. One day, his advisors came to him with a problem: the kingdom was running out of money."
      ),
      TypographyH2(h, { class: "mt-10 transition-colors" }).children("The King's Plan"),
      TypographyP(h).children(
        "The king thought long and hard, and finally came up with ",
        h.a.class("text-primary font-medium underline underline-offset-4").attr("href", "#").children(
          "a brilliant plan"
        ),
        ": he would tax the jokes in the kingdom."
      ),
      TypographyBlockquote(h).children(
        "\"After all,\" he said, \"everyone enjoys a good joke, so it's only fair that they should pay for the privilege.\""
      ),
      TypographyH3(h, { class: "mt-8" }).children("The Joke Tax"),
      TypographyP(h).children(
        "The king's subjects were not amused. They grumbled and complained, but the king was firm:"
      ),
      TypographyList(h).children(
        h.li.children("1st level of puns: 5 gold coins"),
        h.li.children("2nd level of jokes: 10 gold coins"),
        h.li.children("3rd level of one-liners : 20 gold coins")
      ),
      TypographyP(h).children(
        "As a result, people stopped telling jokes, and the kingdom fell into a gloom. But there was one person who refused to let the king's foolishness get him down: a court jester named Jokester."
      ),
      TypographyH3(h, { class: "mt-8" }).children("Jokester's Revolt"),
      TypographyP(h).children(
        "Jokester began sneaking into the castle in the middle of the night and leaving jokes all over the place: under the king's pillow, in his soup, even in the royal toilet. The king was furious, but he couldn't seem to stop Jokester."
      ),
      TypographyP(h).children(
        "And then, one day, the people of the kingdom discovered that the jokes left by Jokester were so funny that they couldn't help but laugh. And once they started laughing, they couldn't stop."
      ),
      TypographyH3(h, { class: "mt-8" }).children("The People's Rebellion"),
      TypographyP(h).children(
        "The people of the kingdom, feeling uplifted by the laughter, started to tell jokes and puns again, and soon the entire kingdom was in on the joke."
      ),
      TypographyTable(h).children(
        h.thead.children(
          TypographyTr(h).children(
            TypographyTh(h).children("King's Treasury"),
            TypographyTh(h).children("People's happiness")
          )
        ),
        h.tbody.children(
          treasury.map(([treasury, happiness]) =>
            TypographyTr(h).key(treasury).children(
              TypographyTd(h).children(treasury),
              TypographyTd(h).children(happiness)
            )
          )
        )
      ),
      TypographyP(h).children(
        "The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax. Jokester was declared a hero, and the kingdom lived happily ever after."
      ),
      TypographyP(h).children(
        "The moral of the story is: never underestimate the power of a good laugh and always be careful of bad ideas."
      )
    )
})
