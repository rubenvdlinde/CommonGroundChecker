import Link from "next/link";
import DeveloperOverheidPill from "@/components/DeveloperOverheidPill";
import RatingBadge from "@/components/RatingBadge";
import { LAUNCH_CHECKLIST_CHECK_IDS } from "@/lib/checkers/launchChecklist";
import { criterionAnchorId } from "@/lib/criteria";
import {
  DEVELOPER_OVERHEID_DOC_HREF,
  DEVELOPER_OVERHEID_URL,
  ORT_CONFIG_RELEASE_URL,
  ORT_CONFIG_URL,
  ORT_CONFIG_VERSION,
  REPOSITORY_RULES,
  VULNERABILITY_RULE,
} from "@/lib/developerOverheid/rules";
import { developerOverheidSummaryOf, scoreText } from "@/lib/developerOverheid/summary";
import type { CheckResult, CheckStatus } from "@/lib/types";

const LINK_CLASS =
  "inline-flex min-h-[44px] items-center lg:min-h-0 text-cg-lightblue underline hover:text-cg-blue rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cg-blue";

const FOUND_CLASSES: Record<string, string> = {
  pass: "border-green-400 text-green-900 bg-green-100",
  missing: "border-red-300 text-red-900 bg-red-50",
  unknown: "border-gray-300 text-gray-700 bg-gray-50",
};

function Found({ status }: { status: CheckStatus | undefined }) {
  const key = status === "pass" ? "pass" : status === "warn" || status === "fail" ? "missing" : "unknown";
  const label = key === "pass" ? "Passes" : key === "missing" ? "Fails" : "Not measured";
  return <span className={`inline-flex rounded-full border px-1.5 text-xs font-semibold ${FOUND_CLASSES[key]}`}>{label}</span>;
}

function ResultLink({ result, title }: { result: CheckResult | undefined; title: string }) {
  if (!result) return <>{title}</>;
  return (
    <a href={`#${criterionAnchorId(result.id)}`} className={LINK_CLASS}>
      {title}
      <span className="sr-only">: go to the {title} result</span>
    </a>
  );
}

function advisoryText(count: number | null): string {
  if (count === null) return "Our Open Source Health scan could not read the dependencies, so this rule is not measured.";
  if (count === 0) return "Our Open Source Health scan finds no dependency with a known advisory, so this rule passes.";
  return `Our Open Source Health scan finds ${count} ${count === 1 ? "dependency" : "dependencies"} with a known advisory, so this rule fails.`;
}

/**
 * The developer.overheid.nl category: their score as they compute it, the
 * seven repository rules, their dependency rule next to it, and the launch
 * checklist items their scan does not check.
 */
export default function DeveloperOverheidSection({ results, rating }: { results: CheckResult[]; rating: number | null }) {
  const byId = new Map(results.map((result) => [result.id, result]));
  const summary = developerOverheidSummaryOf(results);
  return (
    <section
      aria-labelledby="category-rating-developer-overheid"
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h4 id="category-rating-developer-overheid" className="text-lg font-semibold text-cg-blue">
          <Link href={DEVELOPER_OVERHEID_DOC_HREF} className={LINK_CLASS}>
            developer.overheid.nl
          </Link>
        </h4>
        <DeveloperOverheidPill score={summary?.score ?? null} passed={summary?.passed} />
        <RatingBadge rating={rating} label="developer.overheid.nl rating" />
      </div>
      {!summary ? (
        <p className="text-sm text-gray-600">Not measured: this scan ran before the checker applied the developer.overheid.nl rules.</p>
      ) : (
        <>
          <p className="text-sm text-gray-800">
            developer.overheid.nl score: <strong>{scoreText(summary.score)}</strong>. {summary.passed} of {summary.measured}{" "}
            repository rules pass. Their score is the share of passing rules, and every rule counts the same. The category
            rating follows the score: 0% rates 0.5, 100% rates 5.5.
          </p>
          <div className="relative overflow-x-auto" role="region" aria-label="The developer.overheid.nl repository rules" tabIndex={0}>
            <table className="min-w-full text-xs text-left border border-gray-200">
              <caption className="text-left text-gray-600 pb-1">
                The seven repository rules of their ORT configuration {ORT_CONFIG_VERSION}
              </caption>
              <thead className="bg-cg-gray">
                <tr>
                  <th scope="col" className="px-2 py-1">File</th>
                  <th scope="col" className="px-2 py-1">Where their rule looks</th>
                  <th scope="col" className="px-2 py-1">Their level</th>
                  <th scope="col" className="px-2 py-1">Result</th>
                </tr>
              </thead>
              <tbody>
                {REPOSITORY_RULES.map((rule) => {
                  const result = byId.get(rule.criterionId);
                  return (
                    <tr key={rule.rule} className="border-t border-gray-100 align-top">
                      <th scope="row" className="px-2 py-1 font-normal text-gray-800">
                        <ResultLink result={result} title={rule.file} />
                        <span className="block text-gray-500 break-all">{rule.rule}</span>
                      </th>
                      <td className="px-2 py-1 text-gray-700">
                        {rule.where}.{" "}
                        <a href={rule.howToFixUrl} className={LINK_CLASS} rel="noreferrer">
                          How to fix
                          <span className="sr-only"> {rule.file}, on developer.overheid.nl</span>
                        </a>
                      </td>
                      <td className="px-2 py-1">{rule.severity === "ERROR" ? "Error" : "Warning"}</td>
                      <td className="px-2 py-1">
                        <Found status={result?.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-700">
            Their eighth rule, {VULNERABILITY_RULE.rule}, flags {VULNERABILITY_RULE.what}.{" "}
            {advisoryText(summary.vulnerableDependencies)} They leave this rule out of their score, and so do we: the Security
            category already rates the same advisories by severity, and one piece of evidence counts once.
          </p>
          <div className="relative overflow-x-auto" role="region" aria-label="Launch checklist items" tabIndex={0}>
            <table className="min-w-full text-xs text-left border border-gray-200">
              <caption className="text-left text-gray-600 pb-1">
                Recommended: from the developer.overheid.nl checklist, not checked by their scan. Shown, not counted.
              </caption>
              <thead className="bg-cg-gray">
                <tr>
                  <th scope="col" className="px-2 py-1">Item</th>
                  <th scope="col" className="px-2 py-1">Result</th>
                </tr>
              </thead>
              <tbody>
                {LAUNCH_CHECKLIST_CHECK_IDS.map((id) => {
                  const result = byId.get(id);
                  return (
                    <tr key={id} className="border-t border-gray-100">
                      <th scope="row" className="px-2 py-1 font-normal text-gray-800">
                        <ResultLink result={result} title={result?.title ?? id} />
                      </th>
                      <td className="px-2 py-1">
                        <Found status={result?.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="text-xs text-gray-600">
        The score equals what their{" "}
        <a href={ORT_CONFIG_RELEASE_URL} className={LINK_CLASS} rel="noreferrer">
          ORT configuration {ORT_CONFIG_VERSION}
        </a>{" "}
        checks. We compute it from our own scan and do not call their API. See the{" "}
        <a href={ORT_CONFIG_URL} className={LINK_CLASS} rel="noreferrer">
          rule set
        </a>{" "}
        and the register on{" "}
        <a href={DEVELOPER_OVERHEID_URL} className={LINK_CLASS} rel="noreferrer">
          developer.overheid.nl
        </a>
        .
      </p>
    </section>
  );
}
