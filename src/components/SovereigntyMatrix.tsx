"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import SealPill, { SEAL_CLASSES, UNKNOWN_SEAL_CLASS } from "@/components/SealPill";
import { CSF } from "@/lib/frameworks/csf";
import type { MatrixRow } from "@/lib/sovereignty/matrix";
import {
  meetsTarget,
  objectiveState,
  parseTargetProfile,
  shortfalls,
  targetProfileQuery,
  type CellMarker,
  type TargetProfile,
} from "@/lib/sovereignty/summary";

const LINK = "text-cg-lightblue underline hover:text-cg-blue";

const MARKERS: Record<CellMarker, { symbol: string; label: string }> = {
  measured: { symbol: "M", label: "measured" },
  declared: { symbol: "D", label: "declared by the supplier" },
  unknown: { symbol: "?", label: "nothing measured or declared" },
};

function Cell({ seal, marker, missed, answered, applicable }: { seal: number; marker: CellMarker; missed: boolean; answered: number; applicable: number }) {
  const coverage = `${answered} of ${applicable} answered`;
  return (
    <td className={`px-2 py-1 text-center ${missed ? "outline outline-2 -outline-offset-2 outline-red-600" : ""}`}>
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-1.5 text-xs font-semibold ${SEAL_CLASSES[seal] ?? UNKNOWN_SEAL_CLASS}`}
        title={`SEAL-${seal}, ${coverage}, ${MARKERS[marker].label}${missed ? ", below the target" : ""}`}
      >
        <span aria-hidden="true">
          {seal}
          <sup>{MARKERS[marker].symbol}</sup>
        </span>
        <span className="sr-only">
          SEAL-{seal}, {coverage}, {MARKERS[marker].label}
          {missed ? ", below the target" : ""}
        </span>
      </span>
      <span aria-hidden="true" className="block text-[0.65rem] text-gray-600">
        {answered}/{applicable}
      </span>
    </td>
  );
}

function TargetControl({ profile, onChange }: { profile: TargetProfile; onChange: (profile: TargetProfile) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-gray-800">Your target profile: the minimum SEAL per objective</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CSF.objectives.map((objective) => {
          const id = `target-${objective.id.toLowerCase()}`;
          return (
            <div key={objective.id} className="flex flex-col gap-1">
              <label htmlFor={id} className="text-xs text-gray-700">
                {objective.id} {objective.title}
              </label>
              <select
                id={id}
                value={profile[objective.id] ?? 0}
                onChange={(event) => onChange({ ...profile, [objective.id]: Number(event.target.value) })}
                className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:border-cg-lightblue focus:outline-none focus:ring-2 focus:ring-cg-lightblue/40"
              >
                <option value={0}>No target</option>
                {[1, 2, 3, 4].map((seal) => (
                  <option key={seal} value={seal}>
                    SEAL-{seal} or higher
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * Components against the eight CSF objectives, with a target profile in the
 * URL (?sov-1=2&sov-6=3) and an option to show only the components that meet it.
 */
export default function SovereigntyMatrix({ rows, error }: { rows: MatrixRow[]; error: string | null }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const profile = useMemo(() => parseTargetProfile((key) => params.get(key)), [params]);
  const update = (next: TargetProfile, only: boolean) => {
    const query = targetProfileQuery(next, only ? { only: "1" } : {});
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  return (
    <SovereigntyMatrixView rows={rows} error={error} profile={profile} onlyMeeting={params.get("only") === "1"} onChange={update} />
  );
}

interface SovereigntyMatrixViewProps {
  rows: MatrixRow[];
  error: string | null;
  profile: TargetProfile;
  onlyMeeting: boolean;
  /** Absent while the URL has not been read: the controls then do nothing */
  onChange?: (profile: TargetProfile, onlyMeeting: boolean) => void;
}

/** The matrix for a given target profile; the static export renders it without one until the URL is read. */
export function SovereigntyMatrixView({ rows, error, profile, onlyMeeting, onChange }: SovereigntyMatrixViewProps) {
  const update = onChange ?? (() => undefined);
  const hasTarget = Object.keys(profile).length > 0;
  const meeting = rows.filter((row) => meetsTarget(row.summary, profile));
  const shown = hasTarget && onlyMeeting ? meeting : rows;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <section className="space-y-2">
        <h2 className="text-2xl font-bold text-cg-blue">Sovereignty matrix</h2>
        <p className="text-gray-700">
          Every component against the eight objectives of the EU Cloud Sovereignty Framework. A cell shows the SEAL of
          the objective, from 0 to 4. The overall SEAL is the lowest objective.
        </p>
        <p className="text-sm text-gray-700">
          M means the checker measured at least one answer. D means the supplier declared at least one. The small
          number under a cell is its coverage: answered of applicable questions. As in the Commission&apos;s
          calculator, a question nobody answered is left out of the SEAL. An objective without answers is not
          assessed, has no SEAL and misses any target. An objective the supplier declared not applicable is left out
          of the overall SEAL and meets any target.{" "}
          <Link href="/about#sovereignty" className={LINK}>
            How sovereignty is rated
          </Link>
        </p>
      </section>

      <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <TargetControl profile={profile} onChange={(next) => update(next, onlyMeeting)} />
        <p className="text-xs text-gray-600">
          Set the levels you need, as the Dutch government app Soeverein helps you decide them. The address of this
          page keeps the profile, so you can share it.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[44px] items-center gap-2 text-sm text-gray-800">
            <input
              type="checkbox"
              checked={onlyMeeting}
              disabled={!hasTarget}
              onChange={(event) => update(profile, event.target.checked)}
              className="h-5 w-5 accent-cg-blue"
            />
            Show only components that meet the target
          </label>
          {hasTarget && (
            <button
              type="button"
              onClick={() => update({}, false)}
              className="min-h-[44px] text-sm font-semibold text-cg-lightblue hover:underline"
            >
              Clear the target
            </button>
          )}
        </div>
        {hasTarget && (
          <p role="status" className="text-sm text-gray-800">
            {meeting.length} of {rows.length} components meet the target.
          </p>
        )}
      </section>

      {error && <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</p>}

      <div className="relative max-h-[70vh] overflow-auto rounded-2xl border border-gray-200 bg-white" role="region" aria-label="Sovereignty matrix" tabIndex={0}>
        <table className="min-w-[56rem] w-full text-sm">
          <caption className="sr-only">The SEAL of each component per CSF objective and overall</caption>
          <thead className="sticky top-0 z-10 bg-cg-gray">
            <tr>
              <th scope="col" className="sticky left-0 z-20 bg-cg-gray px-2 py-2 text-left">Component</th>
              {CSF.objectives.map((objective) => (
                <th key={objective.id} scope="col" className="px-2 py-2 text-center font-semibold" title={objective.title}>
                  <Link href={`/docs/criteria/${objective.id.toLowerCase()}`} className={LINK}>
                    {objective.id}
                  </Link>
                  <span className="block text-xs font-normal text-gray-600">{objective.title}</span>
                </th>
              ))}
              <th scope="col" className="px-2 py-2 text-center">Overall</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => {
              const missed = new Set(shortfalls(row.summary, profile));
              const meets = hasTarget && missed.size === 0;
              return (
                <tr key={row.key} className={`border-t border-gray-100 ${meets ? "bg-green-50" : ""}`}>
                  <th scope="row" className={`sticky left-0 px-2 py-1 text-left font-normal ${meets ? "bg-green-50" : "bg-white"}`}>
                    <Link href={row.href} className={LINK}>
                      {row.name}
                    </Link>
                    {meets && <span className="block text-xs font-semibold text-green-800">Meets the target</span>}
                  </th>
                  {CSF.objectives.map((objective) => {
                    const cell = row.summary?.objectives[objective.id];
                    if (cell && cell.seal === null) {
                      const assessed = objectiveState(cell) === "not-assessed";
                      return (
                        <td
                          key={objective.id}
                          className={`px-2 py-1 text-center text-xs text-gray-600 ${missed.has(objective.id) ? "outline outline-2 -outline-offset-2 outline-red-600" : ""}`}
                        >
                          {assessed ? `not assessed, ${cell.answered} of ${cell.applicable} answered` : "not applicable"}
                        </td>
                      );
                    }
                    return cell ? (
                      <Cell
                        key={objective.id}
                        seal={cell.seal ?? 0}
                        marker={cell.marker}
                        missed={missed.has(objective.id)}
                        answered={cell.answered}
                        applicable={cell.applicable}
                      />
                    ) : (
                      <td key={objective.id} className="px-2 py-1 text-center text-xs text-gray-600">
                        not rated
                      </td>
                    );
                  })}
                  <td className="px-2 py-1 text-center">
                    <SealPill seal={row.summary?.seal ?? null} coverage={row.summary} />
                    {row.summary && row.summary.applicable > 0 && (
                      <span aria-hidden="true" className="block text-[0.65rem] text-gray-600">
                        {row.summary.answered}/{row.summary.applicable}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && <p className="text-sm text-gray-600">No component meets this target.</p>}
    </div>
  );
}
