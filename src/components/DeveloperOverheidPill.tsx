import { scoreText } from "@/lib/developerOverheid/summary";

/** Chip colours by score: green at 100%, amber from 50%, red below. */
export function developerOverheidPillClass(score: number | null | undefined): string {
  if (typeof score !== "number") return "border-gray-300 text-gray-700 bg-gray-50";
  if (score >= 100) return "border-green-400 text-green-900 bg-green-100";
  if (score >= 50) return "border-amber-300 text-amber-900 bg-amber-50";
  return "border-red-300 text-red-900 bg-red-50";
}

/** What the pill says to a tooltip and a screen reader. */
export function developerOverheidPillDescription(score: number | null | undefined, passed?: number): string {
  if (typeof score !== "number") return "developer.overheid.nl: not measured yet.";
  const rules = typeof passed === "number" ? ` ${passed} of 7 repository rules pass.` : "";
  return `developer.overheid.nl score: ${scoreText(score)}, computed as their repository scan does.${rules}`;
}

/** The developer.overheid.nl score as a chip, next to the SEAL and Standard for Public Code chips. */
export default function DeveloperOverheidPill({ score, passed }: { score: number | null | undefined; passed?: number }) {
  const known = typeof score === "number";
  const description = developerOverheidPillDescription(score, passed);
  return (
    <span
      className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border ${developerOverheidPillClass(score)}`}
      title={description}
      data-developer-overheid={known ? score : "unknown"}
    >
      <span aria-hidden="true">{known ? `dev.overheid ${scoreText(score)}` : "dev.overheid ?"}</span>
      <span className="sr-only">{description}</span>
    </span>
  );
}

/** The pill's props from a summary, or an unknown pill without one. */
export function developerOverheidPillProps(summary: { score: number | null; passed: number } | null | undefined) {
  return summary ? { score: summary.score, passed: summary.passed } : { score: null };
}
