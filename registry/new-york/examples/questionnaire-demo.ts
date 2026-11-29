import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  type QuestionnaireQuestion,
  QuestionnaireQuestionView,
  QuestionnaireRoot,
  QuestionnaireSkip
} from "@/registry/new-york/ui/questionnaire"

const questions: ReadonlyArray<QuestionnaireQuestion> = [
  {
    id: "framework",
    title: "Which framework should the app use?",
    description: "Pick the one your team knows best.",
    type: "single",
    required: true,
    choices: [
      { value: "effect-ui", label: "Effect UI", description: "Typed, testable, server rendered." },
      { value: "react", label: "React" },
      { value: "svelte", label: "Svelte" }
    ]
  },
  {
    id: "features",
    title: "What should it include?",
    type: "multiple",
    choices: [
      { value: "auth", label: "Authentication" },
      { value: "billing", label: "Billing" },
      { value: "dashboard", label: "Dashboard" },
      { value: "docs", label: "Documentation" }
    ]
  },
  { id: "name", title: "What's the project called?", type: "text", placeholder: "my-app" }
]

const QuestionnaireDemoMessage = UiSchema.TaggedEnum({
  SubmittedAnswers: { answers: Schema.Record(Schema.String, Schema.Array(Schema.String)) }
})

/** Three questions, one at a time; the answers show once submitted. */
export const QuestionnaireDemo = Html.component({
  name: "QuestionnaireDemo",
  model: Schema.Struct({ answers: Schema.NullOr(Schema.Record(Schema.String, Schema.Array(Schema.String))) }),
  message: QuestionnaireDemoMessage
}).make({
  init: () => ({ answers: null }),
  update: { SubmittedAnswers: ($, { answers }) => $.evolve({ answers }) },
  view: (h, model) =>
    h.div.class("w-full max-w-md rounded-xl border p-6").children(
      model.answers !== null
        ? h.pre.class("text-sm").children(JSON.stringify(model.answers, null, 2))
        : Questionnaire(h, {
          props: { questions },
          onEmit: { Submitted: ({ answers }) => QuestionnaireDemoMessage.SubmittedAnswers({ answers }) },
          view: (questionnaire) =>
            QuestionnaireRoot(h, questionnaire, { class: "gap-4" }).children(
              QuestionnaireProgress(h, questionnaire, { class: "text-sm" }),
              QuestionnaireItem(h, questionnaire, { class: "flex flex-col gap-3" }).children(QuestionnaireQuestionView(h, questionnaire)),
              QuestionnaireActions(h, { class: "gap-2" }).children(
                QuestionnairePrevious(h, questionnaire),
                QuestionnaireSkip(h, questionnaire),
                QuestionnaireNext(h, questionnaire)
              )
            )
        })
    )
})
