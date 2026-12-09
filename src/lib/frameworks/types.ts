/**
 * A framework of questions a component can be assessed against, such as the
 * EU Cloud Sovereignty Framework. Each question has fixed answers; an answer
 * carries points and, when the framework has levels, a level.
 */

/** How far the checker can answer a question from the public repository. */
export type Measurability = "measurable" | "partly" | "declaration";

export interface FrameworkLevel {
  /** For example "SEAL-2" */
  id: string;
  value: number;
  title: string;
  description: string;
}

export interface FrameworkObjective {
  /** For example "SOV-6" */
  id: string;
  title: string;
  description: string;
  /** Share of the framework's score, 0 to 1 */
  weight: number;
}

export interface FrameworkAnswer {
  /** Position of the answer in the published scale, "1" to "5" */
  id: string;
  /** The answer as published; empty for an intermediate level the source gives no text for */
  text: string;
  points: number;
  /** The level this answer reaches, when the framework has levels */
  seal?: number;
}

export interface FrameworkQuestion {
  /** Stable id, for example "SOV-6.3" */
  id: string;
  objectiveId: string;
  title: string;
  text: string;
  answers: FrameworkAnswer[];
  maxPoints: number;
  /** False when every answer allows the highest level, so no answer can lower it */
  limitsSeal?: boolean;
  measurability: Measurability;
  /** What the checker looks at, for a question it measures or has a signal for */
  measures?: string;
  /** The RFC 2119 level of a requirement, for a framework of requirements such as the Standard for Public Code */
  level?: RequirementKeyword;
}

/** MUST (also MUST NOT, REQUIRED, SHALL), SHOULD (also SHOULD NOT, RECOMMENDED) or MAY (also OPTIONAL). */
export type RequirementKeyword = "MUST" | "SHOULD" | "MAY";

export interface FrameworkSource {
  title: string;
  publisher: string;
  url: string;
  /** Publication date, YYYY-MM-DD */
  published: string;
}

export interface Framework {
  /** Key of the framework's section in declarations.yml, for example "csf" */
  id: string;
  name: string;
  /** Version of the framework the questions come from, for example "2026-06" */
  version: string;
  description: string;
  /** Path of the docs page that explains it */
  docsHref: string;
  sources: FrameworkSource[];
  /** What the framework calls an objective and a question, when not "objective" and "question" */
  terms?: { objective: string; question: string };
  /** How the question ids were made, when the source publishes none */
  idNote?: string;
  levels: FrameworkLevel[];
  objectives: FrameworkObjective[];
  questions: FrameworkQuestion[];
}
