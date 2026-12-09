/** Every framework a declarations.yml section can answer, by id. */
import { CSF } from "./csf";
import { DOCS } from "./docs";
import { SFPC } from "./sfpc";
import type { Framework, FrameworkAnswer, FrameworkQuestion } from "./types";

export type { Framework, FrameworkAnswer, FrameworkLevel, FrameworkObjective, FrameworkQuestion, Measurability, RequirementKeyword } from "./types";

export const FRAMEWORKS: Record<string, Framework> = {
  [CSF.id]: CSF,
  [SFPC.id]: SFPC,
  [DOCS.id]: DOCS,
};

export function getFramework(id: string): Framework | undefined {
  return Object.prototype.hasOwnProperty.call(FRAMEWORKS, id) ? FRAMEWORKS[id] : undefined;
}

export function findQuestion(framework: Framework, questionId: string): FrameworkQuestion | undefined {
  return framework.questions.find((question) => question.id === questionId);
}

export function findAnswer(question: FrameworkQuestion, answerId: string): FrameworkAnswer | undefined {
  return question.answers.find((answer) => answer.id === answerId);
}
