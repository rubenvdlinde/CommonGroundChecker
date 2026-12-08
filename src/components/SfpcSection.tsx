import Link from "next/link";
import AspectBar from "@/components/AspectBar";
import RatingBadge from "@/components/RatingBadge";
import SfpcPill from "@/components/SfpcPill";
import { PROVENANCE_LABELS } from "@/components/SovereigntySection";
import { criterionDocHref } from "@/lib/criteria";
import { SFPC } from "@/lib/frameworks/sfpc";
import { provenanceCounts, requirementCounts } from "@/lib/sfpc/assess";
import { compliancePercent, sfpcSummaryOf } from "@/lib/sfpc/summary";
import type { CheckResult, SfpcRequirementResult } from "@/lib/types";

const LINK_CLASS =
  "inline-flex min-h-[44px] items-center lg:min-h-0 text-cg-lightblue underline hover:text-cg-blue rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cg-blue";

import { SFPC_DOC_HREF } from "@/lib/sfpc/docs";

const ANSWER_LABELS: Record<string, string> = {
  met: "Met",
  partly: "Partly met",
  "not-met": "Not met",
  "not-applicable": "Not applicable",
};

const ANSWER_CLASSES: Record<string, string> = {
  met: "border-green-400 text-green-900 bg-green-100",
  partly: "border-amber-300 text-amber-900 bg-amber-50",
  "not-met": "border-red-300 text-red-900 bg-red-50",
  "not-applicable": "border-gray-300 text-gray-700 bg-gray-50",
};

function Answer({ requirement }: { requirement: SfpcRequirementResult }) {
  if (!requirement.answerId) {
    return <span className="text-gray-600">Unknown. Counts as not met.</span>;
  }
  return (
    <span className={`inline-flex rounded-full border px-1.5 text-xs font-semibold ${ANSWER_CLASSES[requirement.answerId] ?? ""}`}>
      {ANSWER_LABELS[requirement.answerId] ?? requirement.answerId}
    </span>
  );
}

function Evidence({ requirement }: { requirement: SfpcRequirementResult }) {
  const lines = [
    ...(requirement.provenance !== "declared" ? (requirement.measured?.evidence ?? []) : []),
    ...(requirement.declared && !requirement.declared.expired && requirement.provenance === "declared" ? requirement.declared.evidence : []),
  ];
  return (
    <>
      {requirement.declared && (
        <p className="text-xs text-gray-600">
          Declared {ANSWER_LABELS[requirement.declared.answerId]?.toLowerCase() ?? requirement.declared.answerId} by{" "}
          {requirement.declared.declaredBy} on {requirement.declared.declaredAt}
          {requirement.declared.validUntil ? `, valid until ${requirement.declared.validUntil}` : ""}
          {requirement.declared.expired ? ". Expired, so it does not count." : "."}
        </p>
      )}
      {requirement.provenance === "declared" && requirement.measured && (
        <p className="text-xs text-gray-600">Signal: {ANSWER_LABELS[requirement.measured.answerId]?.toLowerCase()}.</p>
      )}
      {requirement.declared?.note && <p className="text-xs text-gray-600">{requirement.declared.note}</p>}
      {requirement.contradiction && <p className="text-xs font-semibold text-red-800">{requirement.contradiction}</p>}
      {lines.length > 0 && (
        <ul className="mt-1 list-disc pl-4 text-xs text-gray-600">
          {lines.map((line) => (
            <li key={line} className="break-words">
              {line}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function RequirementTable({ title, requirements }: { title: string; requirements: SfpcRequirementResult[] }) {
  return (
    <div className="relative overflow-x-auto" role="region" aria-label={`Requirements of ${title}`} tabIndex={0}>
      <table className="min-w-full text-xs text-left border border-gray-200">
        <caption className="text-left text-gray-600 pb-1">The requirements of {title}, with the answer that counts</caption>
        <thead className="bg-cg-gray">
          <tr>
            <th scope="col" className="px-2 py-1">Requirement</th>
            <th scope="col" className="px-2 py-1">Level</th>
            <th scope="col" className="px-2 py-1">Answer</th>
            <th scope="col" className="px-2 py-1">Source</th>
          </tr>
        </thead>
        <tbody>
          {requirements.map((requirement) => (
            <tr key={requirement.id} className="border-t border-gray-100">
              <th scope="row" className="px-2 py-1 align-top font-normal text-gray-800">
                <span className="font-semibold">{requirement.id}</span> {requirement.text}
                <Evidence requirement={requirement} />
              </th>
              <td className="px-2 py-1 align-top whitespace-nowrap text-gray-800">{requirement.level}</td>
              <td className="px-2 py-1 align-top whitespace-nowrap">
                <Answer requirement={requirement} />
              </td>
              <td className="px-2 py-1 align-top whitespace-nowrap text-gray-800">{PROVENANCE_LABELS[requirement.provenance]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CriterionRow({ result }: { result: CheckResult }) {
  const criterion = result.sfpc!;
  const headingId = `aspect-rating-${result.id}`;
  const answers = requirementCounts(criterion.requirements);
  const sources = provenanceCounts(criterion.requirements);
  const rating = typeof result.rating === "number" ? result.rating : null;
  return (
    <div role="group" aria-labelledby={headingId} className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-[16rem_1fr_11rem] sm:items-center">
        <h5 id={headingId} className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-800">
          <Link href={criterionDocHref(result.id)} className={LINK_CLASS}>
            {result.title}
          </Link>
        </h5>
        <AspectBar title={result.title} rating={rating} />
        <span className="inline-flex items-baseline gap-2">
          <RatingBadge rating={rating} label={`${result.title} rating`} />
          <span className="text-xs text-gray-700">
            {result.notApplicable ? "not applicable" : `${compliancePercent(criterion.compliance)} compliant`}
          </span>
        </span>
      </div>
      <p className="text-xs text-gray-700">
        {answers.met} met, {answers.partly} partly, {answers.notMet} not met, {answers.unknown} unknown
        {answers.notApplicable > 0 ? `, ${answers.notApplicable} not applicable` : ""}.{" "}
        {criterion.mustsMet ? "Every MUST is met." : "Not every MUST is met."} {sources.measured} measured,{" "}
        {sources.partial} partly measured, {sources.declared} declared.
      </p>
      <details>
        <summary className="cursor-pointer py-3.5 lg:py-0 text-xs text-cg-lightblue focus-visible:outline focus-visible:outline-2 focus-visible:outline-cg-lightblue">
          Show the {criterion.requirements.length} requirements of {result.title}
        </summary>
        <div className="mt-2">
          <RequirementTable title={result.title} requirements={criterion.requirements} />
        </div>
      </details>
    </div>
  );
}

/**
 * The Standard for Public Code category: the overall compliance as the
 * headline, where the answers come from, and per criterion its rating,
 * compliance and requirements.
 */
export default function SfpcSection({ results, rating }: { results: CheckResult[]; rating: number | null }) {
  const criteria = SFPC.objectives.flatMap((criterion) => {
    const result = results.find((item) => item.sfpc?.criterionId === criterion.id);
    return result ? [result] : [];
  });
  const summary = sfpcSummaryOf(results);
  const all = criteria.flatMap((result) => result.sfpc!.requirements);
  const answers = requirementCounts(all);
  const sources = provenanceCounts(all);
  const contradictions = all.filter((requirement) => requirement.contradiction).length;
  return (
    <section
      aria-labelledby="category-rating-standard-for-public-code"
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h4 id="category-rating-standard-for-public-code" className="text-lg font-semibold text-cg-blue">
          <Link href={SFPC_DOC_HREF} className={LINK_CLASS}>
            Standard for Public Code
          </Link>
        </h4>
        <SfpcPill
          compliance={summary?.compliance ?? null}
          criteriaMet={summary?.criteriaMet}
          criteriaApplicable={summary?.criteriaApplicable}
        />
        <RatingBadge rating={rating} label="Standard for Public Code rating" />
      </div>
      {criteria.length === 0 ? (
        <p className="text-sm text-gray-600">Not measured: this scan ran before the checker rated the Standard for Public Code.</p>
      ) : (
        <>
          <p className="text-sm text-gray-800">
            Version {SFPC.version} of the Standard has {SFPC.objectives.length} criteria with {SFPC.questions.length}{" "}
            requirements. {summary?.criteriaMet ?? 0} of {summary?.criteriaApplicable ?? 0} criteria meet every MUST. Of the
            requirements, {answers.met} are met, {answers.partly} partly met, {answers.notMet} not met and {answers.unknown}{" "}
            unknown. {sources.measured} were measured, {sources.partial} partly measured and {sources.declared} declared by
            the supplier. A MUST weighs three times a SHOULD; a MAY does not count. Unknown counts as not met.
            {contradictions > 0 ? ` ${contradictions} declared answers disagree with the measurement, which counts.` : ""}
          </p>
          <p className="text-xs text-gray-600">
            Answer the unknown requirements in the sfpc section of a{" "}
            <Link href="/docs/declarations" className={LINK_CLASS}>
              declarations.yml
            </Link>{" "}
            in the repository.
          </p>
          {criteria.map((result) => (
            <CriterionRow key={result.id} result={result} />
          ))}
        </>
      )}
    </section>
  );
}
