import Link from "next/link";
import { CATEGORY_WEIGHTS } from "@/lib/criteria";
import { QuestionList, SourceChip, TypeCountChips } from "@/components/AnswerSource";
import { questionList, questionTypeCounts } from "@/lib/frameworks/answerSource";
import { CSF } from "@/lib/frameworks/csf";
import { SOVEREIGNTY_PATH } from "@/lib/routes";
import { CSF_SOURCES } from "@/lib/ratingDocs";

const LINK = "text-cg-lightblue underline hover:text-cg-blue";
const H3 = "text-lg font-semibold text-gray-800";
const TEXT = "text-gray-700";
const TABLE = "min-w-full text-sm text-left border border-gray-200";

export const SOEVEREIN_URL = "https://www.digitaleoverheid.nl/nieuws/nieuwe-app-helpt-vergroten-digitale-autonomie/";

function percent(weight: number): string {
  return `${Math.round(weight * 100)}%`;
}

/** The objectives with at least one fully measured question: SOV-4 to SOV-7. */
function measuredObjectives(): string[] {
  return CSF.objectives
    .filter((objective) => CSF.questions.some((question) => question.objectiveId === objective.id && question.measurability === "measurable"))
    .map((objective) => objective.id);
}

/** The About section on sovereignty: the framework, Soeverein, what is measured and declared, and how it counts. */
export default function AboutSovereignty() {
  const total = questionTypeCounts(CSF.questions);
  const groups = questionList(CSF);
  return (
    <div className="space-y-4">
      <p className={TEXT}>
        Who can switch a component off, read its data or stop its development? A municipality wants to know before it
        builds on it. The European Commission wrote the EU Cloud Sovereignty Framework (CSF) to answer that. The
        checker rates every component on it, in the category Sovereignty (CSF).
      </p>

      <div className="space-y-2">
        <h3 className={H3}>Eight objectives, {CSF.questions.length} questions</h3>
        <p className={TEXT}>
          The framework has eight objectives. The calculator of June 2026 asks {CSF.questions.length} questions about
          them. Every question has four or five fixed answers. Every answer gives points and a SEAL level. The weights
          below are those of the 2026 calculator.
        </p>
        <div className="relative overflow-x-auto" role="region" aria-label="The eight CSF objectives" tabIndex={0}>
          <table className={TABLE}>
            <caption className="text-left text-gray-600 pb-1">The objectives, what they cover and how the checker answers their questions</caption>
            <thead className="bg-cg-gray">
              <tr>
                <th scope="col" className="px-2 py-1">Objective</th>
                <th scope="col" className="px-2 py-1">What it covers</th>
                <th scope="col" className="px-2 py-1">Weight</th>
                <th scope="col" className="px-2 py-1">Questions</th>
              </tr>
            </thead>
            <tbody>
              {CSF.objectives.map((objective) => (
                <tr key={objective.id} className="border-t border-gray-100 align-top">
                  <th scope="row" className="px-2 py-1 font-normal">
                    <Link href={`/docs/criteria/${objective.id.toLowerCase()}`} className={LINK}>
                      {objective.id} {objective.title}
                    </Link>
                  </th>
                  <td className="px-2 py-1 text-gray-700">{objective.description}</td>
                  <td className="px-2 py-1">{percent(objective.weight)}</td>
                  <td className="px-2 py-1">
                    <TypeCountChips counts={groups.find((group) => group.objective.id === objective.id)!.counts} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>What the checker measures, and what suppliers declare</h3>
        <p className={TEXT}>
          The checker answers {total.measured + total.signal} of the {CSF.questions.length} questions from the
          repository: {total.measured} in full and {total.signal} as a signal. Only {total.declared} rest on what the
          supplier declares.
        </p>
        <p className={TEXT}>
          The full measurements sit in {measuredObjectives().join(", ")}: operations, supply chain, technology and
          security. SOV-1, SOV-2, SOV-3 and SOV-8 are about the supplier and the hosting. A repository cannot show
          those, so there the checker has a signal at most.
        </p>
        <ul className="space-y-1 text-gray-700">
          <li>
            <SourceChip source="measured" count={total.measured} />{" "}
            The repository shows the answer. Where it is hosted, its licence, an SBOM and a security policy are
            examples.
          </li>
          <li>
            <SourceChip source="signal" count={total.signal} />{" "}
            The repository points to an answer but does not prove it. Contributor origin from email domains and public
            profile locations is an example. The checker picks the lowest answer the signal supports.
          </li>
          <li>
            <SourceChip source="declared" label="declared only" count={total.declared} />{" "}
            Only the supplier knows: where the company is based, who owns it, where support staff work, how much
            energy the data centre uses.
          </li>
        </ul>
        <p className={TEXT}>
          Suppliers answer in a{" "}
          <Link href="/docs/declarations" className={LINK}>
            declarations.yml
          </Link>{" "}
          in their repository: one dated answer per question, with evidence and a valid-until date. Where the checker
          fully measures a question, the measurement counts. A declaration that says otherwise stays visible as a
          contradiction. Where the checker only has a signal, the declaration counts and the signal shows next to it.
          The Standard for Public Code follows the same rule. An expired answer does not count.
        </p>
        <QuestionList groups={groups} summary={`Show all ${CSF.questions.length} questions and what the checker looks at`} />
        <p className={TEXT}>
          The checker can write the framework as a CycloneDX standard, and a component&apos;s measured and declared
          answers as a CycloneDX attestation against it. Tools that read CycloneDX can then use the answers without
          retyping them.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>SEAL levels and the weakest link</h3>
        <p className={TEXT}>
          SEAL stands for Sovereignty Effective Assurance Level. It runs from 0 to 4:
        </p>
        <ul className="list-disc pl-6 space-y-1 text-gray-700">
          {CSF.levels.map((level) => (
            <li key={level.id}>
              <strong>
                {level.id} {level.title}.
              </strong>{" "}
              {level.description}
            </li>
          ))}
        </ul>
        <p className={TEXT}>
          An objective gets the lowest SEAL of its answered questions. The component gets the lowest SEAL of its
          objectives. That is the weakest-link rule of the framework: one weak answer sets the level. The checker shows
          this overall SEAL as a pill on every component.
        </p>
        <p className={TEXT}>
          Next to the SEAL the framework has a score. Each objective earns its points as a share of its maximum. The
          weighted shares make the Sovereignty Score, from 0 to 1. The SEAL is a minimum; the score ranks offers that meet it.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>Set your own target, as the Soeverein app does</h3>
        <p className={TEXT}>
          On 7 December 2026 the Dutch government launched{" "}
          <a href={SOEVEREIN_URL} className={LINK} rel="noopener noreferrer">
            Soeverein
          </a>
          , an app by the Ministry of the Interior (BZK), DICTU and the Ministry of Economic Affairs (EZK). An
          organisation uses it to choose the SEAL level it needs per criterion and turn that into requirements for what
          it buys. The checker does not replace it. The{" "}
          <Link href={SOVEREIGNTY_PATH} className={LINK}>
            sovereignty matrix
          </Link>{" "}
          mirrors it: set a minimum SEAL per objective and see which components meet it. The address keeps your profile.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>How it counts</h3>
        <p className={TEXT}>
          The category rating is the Sovereignty Score on the 0.5 to 5.5 scale: 0.5 + 5 x score. It counts for{" "}
          {percent(CATEGORY_WEIGHTS["Sovereignty (CSF)"])} of the overall rating. The other categories keep their
          proportions in the rest. This weight is our proposal and can be changed. Sovereignty adds no condition to
          Suitable for Common Ground.
        </p>
        <p className={TEXT}>
          The Commission&apos;s calculator leaves an unanswered question out of the SEAL, and so does the checker. Every
          SEAL says how many questions it rests on, for example SEAL-2, 20 of 48 answered. An objective without answers
          is not assessed and the weakest-link rule skips it. Without any assessed objective the pill shows SEAL ?. In
          the rating an unanswered question still counts as 0 points, so answering pays off. SOV-1, SOV-2, SOV-3 and
          SOV-8 depend mostly on what a supplier declares, so a component without a declarations.yml has a SEAL on
          little coverage there until its supplier answers.
        </p>
      </div>

      <ul className="list-disc pl-6 space-y-1 text-sm">
        <li>
          <Link href="/docs/sovereignty-csf" className={LINK}>
            How the Sovereignty (CSF) category is rated
          </Link>
        </li>
        <li>
          <Link href={SOVEREIGNTY_PATH} className={LINK}>
            The sovereignty matrix with your target profile
          </Link>
        </li>
        {CSF_SOURCES.map((source) => (
          <li key={source.url}>
            <a href={source.url} className={LINK} rel="noopener noreferrer">
              {source.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
