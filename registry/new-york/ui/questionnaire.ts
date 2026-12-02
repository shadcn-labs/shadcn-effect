import { type Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import type { VariantProps } from "class-variance-authority"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { buttonVariants } from "@/registry/new-york/ui/button"

/**
 * Questions asked one at a time, such as an agent's follow-ups: pick one,
 * pick several, or type an answer, with Previous, Skip, Next and Submit.
 * The number keys pick choices and Enter moves on. It owns the answers until
 * the last question, then emits `Submitted` with all of them.
 *
 * ```ts
 * Questionnaire(h, {
 *   props: { questions },
 *   onEmit: { Submitted: ({ answers }) => Message.SubmittedAnswers({ answers }) },
 *   view: (questionnaire) =>
 *     QuestionnaireRoot(h, questionnaire).children(
 *       QuestionnaireProgress(h, questionnaire),
 *       QuestionnaireItem(h, questionnaire),
 *       QuestionnaireActions(h).children(
 *         QuestionnairePrevious(h, questionnaire),
 *         QuestionnaireSkip(h, questionnaire),
 *         QuestionnaireNext(h, questionnaire)
 *       )
 *     )
 * })
 * ```
 */

export const QuestionnaireChoiceSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  description: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean)
})

export const QuestionnaireQuestion = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  description: Schema.optional(Schema.String),
  /** `single` picks one choice, `multiple` several, and `text` types an answer. */
  type: Schema.Literals(["single", "multiple", "text"]),
  choices: Schema.optional(Schema.Array(QuestionnaireChoiceSchema)),
  required: Schema.optional(Schema.Boolean),
  placeholder: Schema.optional(Schema.String)
})
export type QuestionnaireQuestion = typeof QuestionnaireQuestion.Type

const Answers = Schema.Record(Schema.String, Schema.Array(Schema.String))

const QuestionnaireMessage = UiSchema.TaggedEnum({
  ToggledChoice: { value: Schema.String, checked: Schema.Boolean },
  UpdatedText: { value: Schema.String },
  ClickedPrevious: {},
  ClickedSkip: {},
  ClickedNext: {},
  PressedKey: { key: Schema.String }
})

const QuestionnaireEvents = UiSchema.TaggedEnum({
  /** Every answer, by question id: the picked values, or the typed text. */
  Submitted: { answers: Answers }
})

export const Questionnaire = Html.component({
  name: "Questionnaire",
  props: Schema.Struct({ questions: Schema.Array(QuestionnaireQuestion) }),
  model: Schema.Struct({ step: Schema.Number, answers: Answers, error: Schema.NullOr(Schema.String), submitted: Schema.Boolean }),
  message: QuestionnaireMessage,
  events: QuestionnaireEvents
}).make({
  init: () => ({ step: 0, answers: {}, error: null, submitted: false }),
  update: ($, message) => {
    const questions = $.props.questions
    const question = questions[$.model.step]
    const answer = question === undefined ? [] : ($.model.answers[question.id] ?? [])
    const last = $.model.step >= questions.length - 1
    const answered = answer.some((value) => value.trim() !== "")
    const advance = () => {
      if (question === undefined) return $.model
      if (question.required === true && !answered) return $.evolve({ error: "Please answer this question." })
      return last
        ? $.evolve({ error: null, submitted: true }).emit(QuestionnaireEvents.Submitted({ answers: $.model.answers }))
        : $.evolve({ step: $.model.step + 1, error: null })
    }
    const pick = (value: string, checked: boolean) => {
      if (question === undefined) return $.model
      const next = question.type === "multiple"
        ? checked
          ? [...answer.filter((candidate) => candidate !== value), value]
          : answer.filter((candidate) => candidate !== value)
        : [value]
      return $.evolve({ answers: { ...$.model.answers, [question.id]: next }, error: null })
    }
    return QuestionnaireMessage.match(message, {
      ToggledChoice: ({ value, checked }) => pick(value, checked),
      UpdatedText: ({ value }) =>
        question === undefined ? $.model : $.evolve({ answers: { ...$.model.answers, [question.id]: [value] }, error: null }),
      ClickedPrevious: () => $.evolve({ step: Math.max(0, $.model.step - 1), error: null }),
      ClickedSkip: () =>
        last
          ? $.evolve({ error: null, submitted: true }).emit(QuestionnaireEvents.Submitted({ answers: $.model.answers }))
          : $.evolve({ step: $.model.step + 1, error: null }),
      ClickedNext: advance,
      PressedKey: ({ key }) => {
        if (key === "Enter") return advance()
        const index = Number(key) - 1
        const choice = question?.choices?.[index]
        if (question === undefined || question.type === "text" || choice === undefined || choice.disabled === true) return $.model
        return pick(choice.value, !answer.includes(choice.value))
      }
    })
  },
  parts: (p, model) => {
    const questions = p.props.questions
    const question = questions[model.step]
    const answer = question === undefined ? [] : (model.answers[question.id] ?? [])
    const last = model.step >= questions.length - 1
    return {
      question,
      step: model.step,
      total: questions.length,
      last,
      answer,
      error: model.error,
      submitted: model.submitted,
      // The number keys pick choices anywhere in the questionnaire; typing a text answer keeps them.
      root: p.part("div", (b) =>
        b.on(
          "keydown",
          ({ key }) => (question?.type !== "text" && /^[1-9]$/.test(key) ? QuestionnaireMessage.PressedKey({ key }) : undefined),
          { preventDefault: true }
        )),
      item: p.part("div", (b) =>
        b.attrs({ role: "group", "aria-labelledby": p.id("title"), "aria-describedby": question?.description === undefined ? undefined : p.id("description") })),
      title: p.part("div", (b) => b.id(p.id("title"))),
      description: p.part("p", (b) => b.id(p.id("description"))),
      choices: p.part("div", (b) => b.attr("role", question?.type === "single" ? "radiogroup" : "group")),
      choice: p.part("label", (b, value: string, index: number) => {
        const choice = question?.choices?.find((candidate) => candidate.value === value)
        return b.attrs({
          "data-type": question?.type === "multiple" ? "checkbox" : "radio",
          "data-checked": answer.includes(value) ? "" : undefined,
          "data-disabled": choice?.disabled === true ? "" : undefined,
          "data-shortcut": index < 9 ? String(index + 1) : undefined
        })
      }),
      choiceInput: p.part("input", (b, value: string) => {
        const choice = question?.choices?.find((candidate) => candidate.value === value)
        return b
          .attrs({
            type: question?.type === "multiple" ? "checkbox" : "radio",
            name: p.id("choice"),
            value,
            disabled: choice?.disabled === true ? "" : undefined
          })
          .checked(answer.includes(value))
          .on("change", ({ checked }) => QuestionnaireMessage.ToggledChoice({ value, checked }))
          .on("keydown", ({ key }) => (key === "Enter" ? QuestionnaireMessage.PressedKey({ key }) : undefined), { preventDefault: true })
      }),
      input: p.part("input", (b) =>
        b
          .attrs({ type: "text", "aria-labelledby": p.id("title"), placeholder: question?.placeholder })
          .value(answer[0] ?? "")
          .on("input", ({ value }) => QuestionnaireMessage.UpdatedText({ value }))
          .on("keydown", ({ key }) => (key === "Enter" ? QuestionnaireMessage.PressedKey({ key }) : undefined), { preventDefault: true })),
      errorText: p.part("p", (b) => b.attrs({ role: "alert", "aria-live": "polite" })),
      previous: p.part("button", (b) =>
        b.attrs({ type: "button", disabled: model.step === 0 ? "" : undefined }).on("click", () => QuestionnaireMessage.ClickedPrevious())),
      skip: p.part("button", (b) =>
        b.attrs({ type: "button", hidden: question?.required === true ? "" : undefined }).on("click", () => QuestionnaireMessage.ClickedSkip())),
      next: p.part("button", (b) => b.attr("type", "button").on("click", () => QuestionnaireMessage.ClickedNext()))
    }
  }
})

export type QuestionnaireParts = Component.Headless.Parts<typeof Questionnaire>

interface ClassOption {
  readonly class?: string | undefined
}

type ButtonLook = ClassOption & Pick<VariantProps<typeof buttonVariants>, "size" | "variant">

export const QuestionnaireRoot = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  questionnaire.root(h.div.class(cn("gap-4 flex w-full min-w-0 flex-col", options.class))).attr("data-slot", "questionnaire")

/** "Question 2 of 5". */
export const QuestionnaireProgress = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  h.div
    .class(cn("text-xs text-muted-foreground min-h-[1lh] w-fit min-w-[14ch] font-medium tabular-nums", options.class))
    .attrs({ "data-slot": "questionnaire-progress", "aria-live": "polite" })
    .children(`Question ${Math.min(questionnaire.step + 1, questionnaire.total)} of ${questionnaire.total}`)

/** The box around the current question. */
export const QuestionnaireItem = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  questionnaire.item(h.div.class(cn("flex flex-col gap-4 min-w-0 border-0 p-0 outline-none", options.class))).attr("data-slot", "questionnaire-item")

/** The current question's title. Its text defaults to the question's. */
export const QuestionnaireTitle = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  questionnaire
    .title(h.div.class(cn("text-base leading-snug font-medium [&:not(:has(~[data-slot=questionnaire-description]))]:mb-4 text-pretty", options.class)))
    .attr("data-slot", "questionnaire-title")
    .children(questionnaire.question?.title ?? "")

export const QuestionnaireDescription = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  questionnaire.question?.description === undefined
    ? null
    : questionnaire
      .description(h.p.class(cn("text-muted-foreground text-sm text-muted-foreground text-pretty", options.class)))
      .attr("data-slot", "questionnaire-description")
      .children(questionnaire.question.description)

/** The current question's choices, each drawn with `QuestionnaireChoice`. */
export const QuestionnaireChoices = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  questionnaire
    .choices(h.div.class(cn("gap-2 group/questionnaire-choices grid min-w-0", options.class)))
    .attr("data-slot", "questionnaire-choices")
    .children(
      (questionnaire.question?.choices ?? []).map((choice, index) =>
        QuestionnaireChoice(h, questionnaire, { value: choice.value, index }).key(choice.value).children(
          h.span.children(choice.label),
          choice.description === undefined ? null : QuestionnaireChoiceDescription(h).children(choice.description)
        )
      )
    )

/** One choice: an indicator, its label, and its number-key shortcut. */
export const QuestionnaireChoice = <Msg>(
  h: Html.H<Msg>,
  questionnaire: QuestionnaireParts,
  options: ClassOption & { readonly value: string; readonly index: number }
) => {
  const label = h.span
    .class("gap-0.5 flex min-w-0 flex-1 flex-col leading-snug")
    .attr("data-slot", "questionnaire-choice-label")
  return label.forward((content) =>
    questionnaire
      .choice(
        h.label.class(
          cn(
            "border-input dark:bg-input/20 hover:bg-muted/50 data-checked:border-primary/40 data-checked:bg-muted dark:data-checked:bg-muted data-invalid:border-destructive has-[>input:focus-visible]:border-ring has-[>input:focus-visible]:ring-ring/50 gap-2.5 rounded-lg border bg-transparent px-3 py-2.5 text-sm has-[>input:focus-visible]:ring-3 group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start text-start transition-colors outline-none select-none",
            "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
            options.class
          )
        ),
        options.value,
        options.index
      )
      .attr("data-slot", "questionnaire-choice")
      .children(
        questionnaire
          .choiceInput(h.input.class("absolute inset-0 z-10 size-full cursor-pointer opacity-0"), options.value)
          .attr("data-slot", "questionnaire-choice-input"),
        h.span
          .class("border-input dark:bg-input/30 group-data-checked/questionnaire-choice:bg-primary dark:group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground group-data-checked/questionnaire-choice:border-primary size-4 translate-y-[--spacing(0.45)] group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 rounded-[4px] pointer-events-none relative flex shrink-0 items-center justify-center border group-data-[type=radio]/questionnaire-choice:rounded-full")
          .attrs({ "aria-hidden": "true", "data-slot": "questionnaire-choice-indicator" })
          .children(
            h.span.class("bg-primary-foreground size-2 hidden rounded-full group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"),
            Icon(h, CheckIcon, {
              class: "size-3.5 hidden group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"
            })
          ),
        content,
        options.index < 9
          ? h.kbd
            .class("border-input bg-background text-muted-foreground size-5 translate-y-[--spacing(0.45)] group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 items-center justify-center rounded-md border font-mono text-[0.625rem] font-medium leading-none pointer-events-none ms-auto hidden shrink-0 group-data-[shortcut]/questionnaire-choice:inline-flex")
            .attr("aria-hidden", "true")
            .children(String(options.index + 1))
          : null
      )
  )
}

export const QuestionnaireChoiceDescription = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("text-muted-foreground", options.class)).attr("data-slot", "questionnaire-choice-description")

/** The text answer of a `text` question. */
export const QuestionnaireInput = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  h.div.class("w-full group/questionnaire-input relative min-w-0").attr("data-slot", "questionnaire-input-wrapper").children(
    questionnaire
      .input(
        h.input.class(
          cn(
            "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base focus-visible:ring-3 aria-invalid:ring-3 md:text-sm min-h-11 w-full min-w-0 transition-[color,box-shadow,background-color] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0",
            "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground",
            options.class
          )
        )
      )
      .attr("data-slot", "questionnaire-input")
  )

/** The current question: its title, description, and choices or input. */
export const QuestionnaireQuestionView = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts) => [
  QuestionnaireTitle(h, questionnaire).key("title"),
  QuestionnaireDescription(h, questionnaire)?.key("description") ?? null,
  questionnaire.question?.type === "text"
    ? QuestionnaireInput(h, questionnaire).key(`input-${questionnaire.question.id}`)
    : QuestionnaireChoices(h, questionnaire).key(`choices-${questionnaire.question?.id ?? ""}`),
  QuestionnaireError(h, questionnaire)?.key("error") ?? null
]

export const QuestionnaireError = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ClassOption = {}) =>
  questionnaire.error === null
    ? null
    : questionnaire
      .errorText(h.p.class(cn("mt-2 text-sm text-destructive", options.class)))
      .attr("data-slot", "questionnaire-error")
      .children(questionnaire.error)

export const QuestionnaireActions = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("gap-2 sm:min-h-8 grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center", options.class))
    .attr("data-slot", "questionnaire-actions")

export const QuestionnairePrevious = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ButtonLook = {}) =>
  questionnaire
    .previous(
      h.button.class(
        cn(
          buttonVariants({ size: options.size ?? "default", variant: options.variant ?? "outline" }),
          "col-start-1 row-start-1 min-h-11 justify-self-start sm:min-h-0",
          options.class
        )
      )
    )
    .attr("data-slot", "questionnaire-previous")
    .children("Previous")

export const QuestionnaireSkip = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ButtonLook = {}) =>
  questionnaire
    .skip(
      h.button.class(
        cn(
          buttonVariants({ size: options.size ?? "default", variant: options.variant ?? "outline" }),
          "col-start-2 row-start-1 min-h-11 justify-self-end sm:min-h-0",
          options.class
        )
      )
    )
    .attr("data-slot", "questionnaire-skip")
    .children("Skip")

/** Next, or Submit on the last question. */
export const QuestionnaireNext = <Msg>(h: Html.H<Msg>, questionnaire: QuestionnaireParts, options: ButtonLook = {}) =>
  questionnaire
    .next(
      h.button.class(
        cn(
          buttonVariants({ size: options.size ?? "default", variant: options.variant ?? "default" }),
          questionnaire.last ? "" : "",
          "col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0",
          options.class
        )
      )
    )
    .attr("data-slot", questionnaire.last ? "questionnaire-submit" : "questionnaire-next")
    .children(questionnaire.last ? "Submit" : "Next")
