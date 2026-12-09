import Link from "next/link";
import { QuestionList, SourceChip, TypeCountChips } from "@/components/AnswerSource";
import { questionList, questionTypeCounts } from "@/lib/frameworks/answerSource";
import { CATEGORY_WEIGHTS } from "@/lib/criteria";
import { SFPC, SFPC_LEVEL_WEIGHTS, SFPC_SOURCE } from "@/lib/frameworks/sfpc";
import type { RequirementKeyword } from "@/lib/frameworks/types";
import { PASS_COMPLIANCE, WARN_COMPLIANCE } from "@/lib/sfpc/check";
import { SFPC_DOC_HREF } from "@/lib/sfpc/docs";

const LINK = "text-cg-lightblue underline hover:text-cg-blue";
const H3 = "text-lg font-semibold text-gray-800";
const TEXT = "text-gray-700";
const TABLE = "min-w-full text-sm text-left border border-gray-200";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const SFPC_STANDARD_FILE = `${BASE_PATH}/frameworks/sfpc.cdx.json`;
export const SFPC_TEMPLATE_FILE = `${BASE_PATH}/frameworks/sfpc-declarations-template.yml`;

const LEVELS: RequirementKeyword[] = ["MUST", "SHOULD", "MAY"];

function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

function count(filter: (question: (typeof SFPC.questions)[number]) => boolean): number {
  return SFPC.questions.filter(filter).length;
}

/** The About section on the Standard for Public Code: what it is, how the checker answers and scores it, and how it counts. */
export default function AboutStandardForPublicCode() {
  const total = questionTypeCounts(SFPC.questions);
  return (
    <div className="space-y-4">
      <p className={TEXT}>
        The Foundation for Public Code wrote the Standard for Public Code. It says what code that public organisations
        can reuse, audit and maintain together looks like. Several criteria of the checklist already follow from it.
        Since checklist 2026.3 the checker also rates every component on the Standard as a whole, in the category
        Standard for Public Code.
      </p>

      <div className="space-y-2">
        <h3 className={H3}>
          Version {SFPC.version}: {SFPC.objectives.length} criteria, {SFPC.questions.length} requirements
        </h3>
        <p className={TEXT}>
          The checker uses version {SFPC.version}, released {SFPC_SOURCE.published}. It has {SFPC.objectives.length}{" "}
          criteria, such as code in the open, welcome contributors and document the code. Each criterion is a list of
          requirements. A requirement has a level from RFC 2119: MUST, SHOULD or MAY. The Standard numbers no
          requirements, so the checker calls the n-th requirement of a criterion &lt;criterion&gt;.&lt;n&gt;, for example
          code-in-the-open.3.
        </p>
        <div className="relative overflow-x-auto" role="region" aria-label="Requirements of the Standard by level" tabIndex={0}>
          <table className={TABLE}>
            <caption className="text-left text-gray-600 pb-1">Requirements by level, and how the checker answers them</caption>
            <thead className="bg-cg-gray">
              <tr>
                <th scope="col" className="px-2 py-1">Level</th>
                <th scope="col" className="px-2 py-1">Requirements</th>
                <th scope="col" className="px-2 py-1">Weight</th>
                <th scope="col" className="px-2 py-1">How the checker answers them</th>
              </tr>
            </thead>
            <tbody>
              {LEVELS.map((level) => (
                <tr key={level} className="border-t border-gray-100">
                  <th scope="row" className="px-2 py-1 font-normal">{level}</th>
                  <td className="px-2 py-1">{count((question) => question.level === level)}</td>
                  <td className="px-2 py-1">{SFPC_LEVEL_WEIGHTS[level]}</td>
                  <td className="px-2 py-1">
                    <TypeCountChips counts={questionTypeCounts(SFPC.questions.filter((question) => question.level === level))} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>How the checker answers each requirement</h3>
        <p className={TEXT}>
          Every requirement gets one answer: met, partly met or not met. The checker answers{" "}
          {total.measured + total.signal} of the {SFPC.questions.length} requirements from the repository:{" "}
          {total.measured} in full and {total.signal} as a signal. Only {total.declared} rest on what the supplier
          declares.
        </p>
        <ul className="space-y-1 text-gray-700">
          <li>
            <SourceChip source="measured" count={total.measured} />{" "}
            The repository, its forge or another criterion shows the answer. An open licence, a public issue tracker
            and CI that runs the tests are examples.
          </li>
          <li>
            <SourceChip source="signal" count={total.signal} />{" "}
            The repository gives a hint, not proof. A README in plain English or a style guide named in the contribution
            guidelines are examples.
          </li>
          <li>
            <SourceChip source="declared" label="declared only" count={total.declared} />{" "}
            Only the supplier knows, for example whether policy and code are published together or how reviews are done.
          </li>
        </ul>
        <p className={TEXT}>
          One precedence rule applies, the same as for the CSF. A measurement counts over a declaration. A declaration
          that says otherwise stays visible as a contradiction. A declaration counts over a signal, and the signal shows
          next to it. An expired declaration counts as no declaration. A requirement nobody answers counts as not met.
        </p>
        <QuestionList
          groups={questionList(SFPC)}
          summary={`Show all ${SFPC.questions.length} requirements and what the checker looks at`}
          showObjectiveId={false}
        />
      </div>

      <div className="space-y-2">
        <h3 className={H3}>How it is scored</h3>
        <ul className="list-disc pl-6 space-y-1 text-gray-700">
          <li>Met counts 1, partly met 0.5, not met and unknown 0.</li>
          <li>
            A MUST weighs {SFPC_LEVEL_WEIGHTS.MUST}, a SHOULD {SFPC_LEVEL_WEIGHTS.SHOULD} and a MAY{" "}
            {SFPC_LEVEL_WEIGHTS.MAY}. A MAY shows, but never counts. A requirement declared not applicable is left out.
          </li>
          <li>
            A criterion&apos;s compliance is the weighted share of its requirements that is met. Its rating is 0.5 + 5 x
            compliance, on the scale of 0.5 to 5.5.
          </li>
          <li>
            A criterion passes when every MUST is met and compliance is {percent(PASS_COMPLIANCE)} or more. From{" "}
            {percent(WARN_COMPLIANCE)} it warns; below that it fails.
          </li>
          <li>
            The category rating is the mean of the criteria that apply. The SfPC pill on a component shows the mean
            compliance, green from {percent(PASS_COMPLIANCE)}.
          </li>
        </ul>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>How it counts</h3>
        <p className={TEXT}>
          The category counts for {percent(CATEGORY_WEIGHTS["Standard for Public Code"])} of the overall rating, as
          much as Sovereignty (CSF). The other categories keep their proportions in the rest. This weight is our
          proposal and can be changed. The Standard adds no condition to Suitable for Common Ground.
        </p>
        <p className={TEXT}>
          Many requirements are answered from criteria of other categories: the licence, CI, the security policy, the
          documentation. Those criteria keep their own weight, so one finding can count twice: once in its own
          category and once here. The category does not repeat their ratings. It scores how many of the Standard&apos;s
          requirements are met, and its {percent(CATEGORY_WEIGHTS["Standard for Public Code"])} weight keeps the
          overlap small.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>What a supplier declares, and the CycloneDX export</h3>
        <p className={TEXT}>
          Suppliers answer the requirements the checker cannot measure in the sfpc section of a{" "}
          <Link href="/docs/declarations#sfpc" className={LINK}>
            declarations.yml
          </Link>{" "}
          in their repository: met, partly, not-met or not-applicable, with evidence links and a valid-until date. A{" "}
          <a href={SFPC_TEMPLATE_FILE} className={LINK} download>
            template with every requirement
          </a>{" "}
          is ready to fill in.
        </p>
        <p className={TEXT}>
          The checker publishes the Standard as a{" "}
          <a href={SFPC_STANDARD_FILE} className={LINK}>
            CycloneDX standard
          </a>
          , and a component&apos;s measured and declared answers as a CycloneDX attestation against it, at
          /components/&lt;owner&gt;/&lt;repo&gt;/sfpc.cdx.json. A contradiction between a measurement and a
          declaration becomes a counter claim. Tools that read CycloneDX can use the answers without retyping them.
        </p>
      </div>

      <ul className="list-disc pl-6 space-y-1 text-sm">
        <li>
          <Link href={SFPC_DOC_HREF} className={LINK}>
            How the Standard for Public Code category is rated
          </Link>
        </li>
        <li>
          <a href={SFPC_SOURCE.url} className={LINK} rel="noopener noreferrer">
            {SFPC_SOURCE.title}
          </a>
        </li>
      </ul>
    </div>
  );
}
