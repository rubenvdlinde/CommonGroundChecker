import { CSF } from "@/lib/frameworks/csf";

/** Chip colours per SEAL level, from red (SEAL-0) to green (SEAL-4). */
export const SEAL_CLASSES: Record<number, string> = {
  0: "border-red-300 text-red-900 bg-red-50",
  1: "border-orange-300 text-orange-900 bg-orange-50",
  2: "border-amber-300 text-amber-900 bg-amber-50",
  3: "border-lime-400 text-lime-900 bg-lime-50",
  4: "border-green-400 text-green-900 bg-green-100",
};
export const UNKNOWN_SEAL_CLASS = "border-gray-300 text-gray-700 bg-gray-50";

/** "SEAL-2 Data sovereignty", or a line saying the level is not known. */
export function sealName(seal: number | null | undefined): string {
  const level = CSF.levels.find((item) => item.value === seal);
  return level ? `${level.id} ${level.title}` : "SEAL not measured yet";
}

/** Answered of applicable CSF questions behind a SEAL. */
export interface SealCoverage {
  answered: number;
  applicable: number;
}

function coverageClause(coverage: SealCoverage | null | undefined): string {
  return coverage && coverage.applicable > 0 ? `, ${coverage.answered} of ${coverage.applicable} questions answered` : "";
}

/** What the pill says to a tooltip and a screen reader. */
export function sealPillDescription(seal: number | null | undefined, coverage?: SealCoverage | null): string {
  if (seal === null || seal === undefined) {
    if (coverage && coverage.applicable > 0) {
      return `Sovereignty (CSF): SEAL unknown${coverageClause(coverage)}. No objective has an answered question yet; unanswered questions are left out of the SEAL.`;
    }
    return "Sovereignty (CSF): not measured yet. The overall SEAL is the lowest SEAL of the eight objectives.";
  }
  return `Sovereignty (CSF): ${sealName(seal)}${coverageClause(coverage)}. The lowest SEAL of the assessed objectives; unanswered questions are left out.`;
}

/** The overall CSF SEAL of a component as a chip, next to its status chips. */
export default function SealPill({ seal, coverage }: { seal: number | null | undefined; coverage?: SealCoverage | null }) {
  const known = typeof seal === "number" && SEAL_CLASSES[seal] !== undefined;
  const description = sealPillDescription(known ? seal : null, coverage);
  return (
    <span
      className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border ${known ? SEAL_CLASSES[seal] : UNKNOWN_SEAL_CLASS}`}
      title={description}
      data-seal={known ? seal : "unknown"}
    >
      <span aria-hidden="true">{known ? `SEAL-${seal}` : "SEAL ?"}</span>
      <span className="sr-only">{description}</span>
    </span>
  );
}
