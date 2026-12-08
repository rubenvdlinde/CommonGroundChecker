import { SFPC } from "./frameworks/sfpc";

/** The Standard for Public Code of the Foundation for Public Code. */
export const STANDARD_FOR_PUBLIC_CODE_URL = "https://standard.publiccode.net/";

export type SfpcCriterionId =
  | "code-in-the-open"
  | "bundle-policy-and-source-code"
  | "make-the-codebase-reusable-and-portable"
  | "welcome-contributors"
  | "make-contributing-easy"
  | "maintain-version-control"
  | "require-review-of-contributions"
  | "document-codebase-objectives"
  | "document-the-code"
  | "use-plain-english"
  | "use-open-standards"
  | "use-continuous-integration"
  | "publish-with-an-open-license"
  | "make-the-codebase-findable"
  | "use-a-coherent-style"
  | "document-codebase-maturity";

export interface SfpcCriterion {
  id: SfpcCriterionId;
  title: string;
}

/** The sixteen criteria of the Standard for Public Code, in the order of the standard. */
export const SFPC_CRITERIA: SfpcCriterion[] = SFPC.objectives.map((criterion) => ({
  id: criterion.id as SfpcCriterionId,
  title: criterion.title,
}));

/** The page of one criterion on standard.publiccode.net. */
export function sfpcCriterionUrl(id: SfpcCriterionId): string {
  return `${STANDARD_FOR_PUBLIC_CODE_URL}criteria/${id}.html`;
}

export function findSfpcCriterion(id: SfpcCriterionId): SfpcCriterion {
  const criterion = SFPC_CRITERIA.find((candidate) => candidate.id === id);
  if (!criterion) throw new Error(`no Standard for Public Code criterion ${id}`);
  return criterion;
}

/** How the checker covers the Standard: every requirement measured, signalled or declared, as a sentence. */
export function sfpcCoverageText(): string {
  const count = (measurability: string) => SFPC.questions.filter((question) => question.measurability === measurability).length;
  return `The checker covers all ${SFPC.questions.length} requirements of version ${SFPC.version}: it measures ${count("measurable")}, sees a signal for ${count("partly")} and reads ${count("declaration")} from the supplier's declarations.yml.`;
}
