"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { FunctionalityList, Panel, StandardList } from "@/components/ComparePanel";
import type { CompareSide } from "@/lib/compareSide";
import { standardOverlap } from "@/lib/compareSide";
import { FEATURE_STATUS_LABEL, withCuratedFunctions, type FeatureReport, type StandardClaim } from "@/lib/features/claims";
import {
  describeFeatureOverlap,
  describeOverlap,
  functionalityOverlap,
} from "@/lib/functionalities/overlap";
import { FUNCTIONALITIES_PATH } from "@/lib/routes";

const DECLARATIONS_FEATURES_HREF = "/docs/declarations#features";

function statusNote(report: FeatureReport, id: string): string {
  const claim = report.functions.find((item) => item.id === id);
  if (!claim) return "";
  return `${claim.source === "curated" ? "curated" : "declared"}, ${FEATURE_STATUS_LABEL[claim.status].toLowerCase()}`;
}

function standardText(claim: StandardClaim | undefined): string {
  if (!claim) return "Not claimed";
  const operations = claim.operations ? `, ${claim.operations.present} of ${claim.operations.total} operations` : "";
  return `${claim.version ?? "no version"}: ${FEATURE_STATUS_LABEL[claim.status]}${operations}`;
}

/**
 * The functionality and standards panels of the compare page: declared and
 * verified features side by side, the overlap on verified ones with the
 * declared overlap next to it, and a "Verified only" switch.
 */
export default function FeatureComparison({
  a,
  b,
  functionalityNames,
  publiccodeFeatures,
}: {
  a: CompareSide;
  b: CompareSide;
  functionalityNames: Record<string, string>;
  /** The raw publiccode.yml features, shown under the functionalities */
  publiccodeFeatures?: ReactNode;
}) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const hasFeatures = !!(a.featureReport || b.featureReport);
  const reportA = withCuratedFunctions(a.featureReport, a.functionalities, functionalityNames);
  const reportB = withCuratedFunctions(b.featureReport, b.functionalities, functionalityNames);
  const ids = (report: FeatureReport, onlyVerified: boolean) =>
    report.functions.filter((claim) => !onlyVerified || claim.status === "verified").map((claim) => claim.id);
  const declared = functionalityOverlap(ids(reportA, false), ids(reportB, false));
  const verified = functionalityOverlap(ids(reportA, true), ids(reportB, true));
  const shown = hasFeatures && verifiedOnly ? verified : declared;
  const notesA = Object.fromEntries(reportA.functions.map((claim) => [claim.id, statusNote(reportA, claim.id)]));
  const notesB = Object.fromEntries(reportB.functions.map((claim) => [claim.id, statusNote(reportB, claim.id)]));
  const notesBoth = Object.fromEntries(
    shown.shared.map((id) => [id, `${a.name}: ${notesA[id] ?? ""}. ${b.name}: ${notesB[id] ?? ""}.`])
  );
  const curatedDraft = [a, b].filter((side) => side.functionalitiesDraft && !side.featureReport?.functions.length);

  const standardIds = [
    ...new Set([...(a.featureReport?.standards ?? []), ...(b.featureReport?.standards ?? [])].map((claim) => claim.id)),
  ];
  const standardRows = standardIds
    .map((id) => ({
      id,
      name: (a.featureReport?.standards.find((claim) => claim.id === id) ?? b.featureReport?.standards.find((claim) => claim.id === id))!.name,
      a: a.featureReport?.standards.find((claim) => claim.id === id),
      b: b.featureReport?.standards.find((claim) => claim.id === id),
    }))
    .filter((row) => !verifiedOnly || row.a?.status === "verified" || row.b?.status === "verified")
    .sort((x, y) => x.name.localeCompare(y.name, "en"));
  const oldStandards = standardOverlap(a.standards, b.standards);

  return (
    <>
      {hasFeatures && (
        <label className="flex min-h-[44px] items-center gap-2 text-sm text-gray-800 sm:min-h-0">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(event) => setVerifiedOnly(event.target.checked)}
            className="h-4 w-4"
          />
          <span className="font-semibold">Verified only</span>
          <span className="text-gray-600">Show only the features the checker verified.</span>
        </label>
      )}

      <Panel title="Overlap in functionalities">
        <p className="text-sm text-gray-700">
          {hasFeatures ? describeFeatureOverlap(verified, declared, a.name, b.name) : describeOverlap(declared, a.name, b.name)}
        </p>
        <p className="text-sm text-gray-700">
          The degree of overlap is the number of shared functionalities divided by all functionalities of the two
          together. Partial overlap does not mean one of them can go: the part only one of them does can give each
          a reason to exist.
        </p>
        {curatedDraft.length > 0 && (
          <p className="text-xs text-amber-900">
            The functionalities of {curatedDraft.map((side) => side.name).join(" and ")} are a draft. The component
            owners still have to confirm them.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="min-w-0 space-y-1">
            <h4 className="text-sm font-semibold text-gray-800">Both ({shown.shared.length})</h4>
            <FunctionalityList ids={shown.shared} names={functionalityNames} empty="None shared." notes={hasFeatures ? notesBoth : {}} />
          </div>
          <div className="min-w-0 space-y-1">
            <h4 className="text-sm font-semibold text-gray-800">Only {a.name} ({shown.onlyA.length})</h4>
            <FunctionalityList ids={shown.onlyA} names={functionalityNames} empty="Nothing of its own listed." notes={hasFeatures ? notesA : {}} />
          </div>
          <div className="min-w-0 space-y-1">
            <h4 className="text-sm font-semibold text-gray-800">Only {b.name} ({shown.onlyB.length})</h4>
            <FunctionalityList ids={shown.onlyB} names={functionalityNames} empty="Nothing of its own listed." notes={hasFeatures ? notesB : {}} />
          </div>
        </div>
        <p className="text-xs text-gray-500">
          Functionalities are GEMMA application services. A supplier declares them in declarations.yml; without a
          declaration the checker&apos;s own list is used, marked curated. Verified means an evidence link resolves, or
          the functionality goes through a standard whose OpenAPI file matches the official one.{" "}
          <Link href={FUNCTIONALITIES_PATH} className="text-cg-lightblue hover:underline">
            See every functionality and which components provide it
          </Link>
          .
        </p>
        {publiccodeFeatures}
      </Panel>

      <Panel title="Standards">
        {standardIds.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <caption className="sr-only">Standards of {a.name} and {b.name}, declared and verified</caption>
              <thead>
                <tr className="border-b border-gray-200 text-gray-600">
                  <th scope="col" className="py-2 pr-3 font-semibold">Standard</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">{a.name}</th>
                  <th scope="col" className="py-2 font-semibold">{b.name}</th>
                </tr>
              </thead>
              <tbody>
                {standardRows.map((row) => (
                  <tr key={row.id} className="border-b border-gray-100 align-top">
                    <th scope="row" className="py-2 pr-3 font-medium text-gray-800">{row.name}</th>
                    <td className="py-2 pr-3 text-gray-700">{standardText(row.a)}</td>
                    <td className="py-2 text-gray-700">{standardText(row.b)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {standardRows.length === 0 && <p className="pt-2 text-sm text-gray-500">Neither has a verified standard.</p>}
          </div>
        ) : oldStandards ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="min-w-0 space-y-1">
              <h4 className="text-sm font-semibold text-gray-800">Both ({oldStandards.shared.length})</h4>
              <StandardList standards={oldStandards.shared} empty="None shared." />
            </div>
            <div className="min-w-0 space-y-1">
              <h4 className="text-sm font-semibold text-gray-800">Only {a.name} ({oldStandards.onlyA.length})</h4>
              <StandardList standards={oldStandards.onlyA} empty="None of its own." />
            </div>
            <div className="min-w-0 space-y-1">
              <h4 className="text-sm font-semibold text-gray-800">Only {b.name} ({oldStandards.onlyB.length})</h4>
              <StandardList standards={oldStandards.onlyB} empty="None of its own." />
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            Not measured for {[a, b].filter((side) => !side.standards).map((side) => side.name).join(" and ")}: its
            latest scan ran before the checker read standards.
          </p>
        )}
        <p className="text-xs text-gray-500">
          {standardIds.length > 0
            ? "Verified means the repository's OpenAPI file has the operations and required fields of the official specification of that version. Operations counts the ones of the official specification the file has."
            : "From the Supported standards criterion: what publiccode.yml declares under supports, and the standard APIs found in the OpenAPI files of the repository."}{" "}
          <Link href={DECLARATIONS_FEATURES_HREF} className="text-cg-lightblue hover:underline">
            How suppliers declare features
          </Link>
          .
        </p>
      </Panel>
    </>
  );
}
