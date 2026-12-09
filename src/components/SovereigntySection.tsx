import Link from "next/link";
import { ProvenanceLines, SourceChip, SourceCountChips } from "@/components/AnswerSource";
import AspectBar from "@/components/AspectBar";
import RatingBadge from "@/components/RatingBadge";
import SealPill, { SEAL_CLASSES, UNKNOWN_SEAL_CLASS } from "@/components/SealPill";
import { criterionDocHref } from "@/lib/criteria";
import { answerSourceCounts, answerSourceOf, provenanceLines } from "@/lib/frameworks/answerSource";
import { CSF, csfLimitsSeal } from "@/lib/frameworks/csf";
import { coverageOf, sealCoverageText, sovereigntySummaryOf } from "@/lib/sovereignty/summary";
import { SOVEREIGNTY_PATH } from "@/lib/routes";
import type { CheckResult, SovereigntyQuestionResult } from "@/lib/types";

const LINK_CLASS =
  "inline-flex min-h-[44px] items-center lg:min-h-0 text-cg-lightblue underline hover:text-cg-blue rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cg-blue";

function QuestionSeal({ seal, unanswered, limits }: { seal: number | null; unanswered: boolean; limits: boolean }) {
  if (unanswered) return <span className="text-gray-600">left out</span>;
  if (seal === null) return <span className="text-gray-600">n/a</span>;
  if (!limits) return <span className="text-gray-600">no limit, every answer allows SEAL-4</span>;
  return (
    <span className={`inline-flex rounded-full border px-1.5 text-xs font-semibold ${SEAL_CLASSES[seal] ?? UNKNOWN_SEAL_CLASS}`}>
      SEAL-{seal}
    </span>
  );
}

/** "3. Mostly EU" for a CSF answer id, "not applicable" for not-applicable. */
export function csfAnswerLabel(questionId: string, answerId: string): string {
  if (answerId === "not-applicable") return "not applicable";
  const text = CSF.questions.find((question) => question.id === questionId)?.answers.find((answer) => answer.id === answerId)?.text;
  return text ? `${answerId}. ${text}` : `answer ${answerId}`;
}

function AnswerCell({ question }: { question: SovereigntyQuestionResult }) {
  const lines = provenanceLines(question, (answerId) => csfAnswerLabel(question.id, answerId));
  return (
    <td className="px-2 py-1 align-top text-gray-800">
      {question.answerText ? (
        <span>
          {question.answerId}. {question.answerText}
        </span>
      ) : question.answerId === "not-applicable" ? (
        <span>Not applicable</span>
      ) : (
        <span className="text-gray-600">Not answered. Counts as SEAL-0.</span>
      )}
      <ProvenanceLines lines={lines} unknown={question.provenance === "unknown"} />
      {question.declared?.note && <p className="text-xs text-gray-700">Supplier&apos;s note: {question.declared.note}</p>}
      {question.declared && (
        <p className="text-xs text-gray-600">
          Declared by {question.declared.declaredBy} on {question.declared.declaredAt}
          {question.declared.validUntil ? `, valid until ${question.declared.validUntil}` : ""}.
        </p>
      )}
      {question.contradiction && <p className="text-xs font-semibold text-red-800">{question.contradiction}</p>}
    </td>
  );
}

function QuestionTable({ title, questions }: { title: string; questions: SovereigntyQuestionResult[] }) {
  return (
    <div className="relative overflow-x-auto" role="region" aria-label={`Questions of ${title}`} tabIndex={0}>
      <table className="min-w-full text-xs text-left border border-gray-200">
        <caption className="text-left text-gray-600 pb-1">The questions of {title}, with the answer that counts</caption>
        <thead className="bg-cg-gray">
          <tr>
            <th scope="col" className="px-2 py-1">Question</th>
            <th scope="col" className="px-2 py-1">Answer</th>
            <th scope="col" className="px-2 py-1">SEAL</th>
            <th scope="col" className="px-2 py-1">Source</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((question) => (
            <tr key={question.id} className="border-t border-gray-100">
              <th scope="row" className="px-2 py-1 align-top font-normal text-gray-800">
                <span className="font-semibold">{question.id}</span> {question.title}
              </th>
              <AnswerCell question={question} />
              <td className="px-2 py-1 align-top whitespace-nowrap">
                <QuestionSeal seal={question.seal} unanswered={question.answerId === null} limits={csfLimitsSeal(question.id)} />
              </td>
              <td className="px-2 py-1 align-top whitespace-nowrap">
                <SourceChip source={answerSourceOf(question)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ObjectiveRow({ result }: { result: CheckResult }) {
  const objective = result.sovereignty!;
  const coverage = coverageOf(objective.questions);
  const headingId = `aspect-rating-${result.id}`;
  return (
    <div role="group" aria-labelledby={headingId} className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-[14rem_1fr_11rem] sm:items-center">
        <h5 id={headingId} className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-800">
          <Link href={criterionDocHref(result.id)} className={LINK_CLASS}>
            {result.title}
          </Link>
          {objective.seal === null ? (
            <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-gray-300 text-gray-700 bg-gray-50">
              {coverage.applicable === 0 ? "Not applicable" : "Not assessed"}
            </span>
          ) : (
            <SealPill seal={objective.seal} coverage={coverage} />
          )}
          {coverage.applicable > 0 && (
            <span className="text-xs font-normal text-gray-700">
              {coverage.answered} of {coverage.applicable} answered
            </span>
          )}
        </h5>
        <AspectBar title={result.title} rating={typeof result.rating === "number" ? result.rating : null} />
        <span className="inline-flex items-baseline gap-2">
          <RatingBadge rating={typeof result.rating === "number" ? result.rating : null} label={`${result.title} rating`} />
          <span className="text-xs text-gray-700">weight {Math.round(objective.weight * 100)}%</span>
        </span>
      </div>
      <details className="mt-1">
        <summary className="cursor-pointer py-3.5 lg:py-0 text-xs text-cg-lightblue focus-visible:outline focus-visible:outline-2 focus-visible:outline-cg-lightblue">
          Show the {objective.questions.length} questions of {objective.objectiveId}
        </summary>
        <div className="mt-2">
          <QuestionTable title={objective.objectiveId} questions={objective.questions} />
        </div>
      </details>
    </div>
  );
}

/**
 * The Sovereignty (CSF) category: the overall SEAL as the headline, how many
 * answers were measured, declared or unknown, and per objective its SEAL,
 * rating and questions.
 */
export default function SovereigntySection({ results, rating }: { results: CheckResult[]; rating: number | null }) {
  const objectives = CSF.objectives.flatMap((objective) => {
    const result = results.find((item) => item.sovereignty?.objectiveId === objective.id);
    return result ? [result] : [];
  });
  const summary = sovereigntySummaryOf(results);
  const sources = answerSourceCounts(objectives.flatMap((result) => result.sovereignty!.questions));
  const contradictions = objectives.reduce(
    (sum, result) => sum + result.sovereignty!.questions.filter((question) => question.contradiction).length,
    0
  );
  return (
    <section
      aria-labelledby="category-rating-sovereignty-csf"
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h4 id="category-rating-sovereignty-csf" className="text-lg font-semibold text-cg-blue">
          <Link href="/docs/sovereignty-csf" className={LINK_CLASS}>
            Sovereignty (CSF)
          </Link>
        </h4>
        <SealPill seal={summary?.seal ?? null} coverage={summary} />
        {summary && summary.applicable > 0 && (
          <span className="text-sm text-gray-800">{sealCoverageText(summary.seal, summary)}</span>
        )}
        <RatingBadge rating={rating} label="Sovereignty (CSF) rating" />
      </div>
      {objectives.length === 0 ? (
        <p className="text-sm text-gray-600">Not measured: this scan ran before the checker rated sovereignty.</p>
      ) : (
        <>
          <SourceCountChips counts={sources} label={`Where the answers to the ${CSF.questions.length} questions come from`} />
          <p className="text-sm text-gray-800">
            The overall SEAL is the lowest SEAL of the assessed objectives of the EU Cloud Sovereignty Framework. Of the{" "}
            {CSF.questions.length} questions, {sources.measured} were measured from the repository and {sources.signal}{" "}
            rest on a signal from it. {sources.declared} were declared by the supplier, {sources.unknown} are unknown and{" "}
            {sources["not-applicable"]} were declared not applicable. As in the Commission&apos;s calculator, unanswered
            questions are left out of the SEAL, so a SEAL is only as strong as its coverage. They still count as 0 points
            in the rating, so answering them pays off.
            {contradictions > 0 ? ` ${contradictions} declared answers disagree with the measurement.` : ""}
          </p>
          <p className="text-xs text-gray-600">
            Answer the unknown questions in a{" "}
            <Link href="/docs/declarations" className={LINK_CLASS}>
              declarations.yml
            </Link>{" "}
            in the repository. Compare components on the{" "}
            <Link href={SOVEREIGNTY_PATH} className={LINK_CLASS}>
              sovereignty matrix
            </Link>
            .
          </p>
          {objectives.map((result) => (
            <ObjectiveRow key={result.id} result={result} />
          ))}
        </>
      )}
    </section>
  );
}
