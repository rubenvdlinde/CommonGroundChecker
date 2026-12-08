import { compliancePercent } from "@/lib/sfpc/summary";

/** Chip colours by compliance, from red (below 40%) to green (75% or more). */
export function sfpcPillClass(compliance: number | null | undefined): string {
  if (typeof compliance !== "number") return "border-gray-300 text-gray-700 bg-gray-50";
  if (compliance >= 0.75) return "border-green-400 text-green-900 bg-green-100";
  if (compliance >= 0.4) return "border-amber-300 text-amber-900 bg-amber-50";
  return "border-red-300 text-red-900 bg-red-50";
}

/** What the pill says to a tooltip and a screen reader. */
export function sfpcPillDescription(compliance: number | null | undefined, criteriaMet?: number, criteriaApplicable?: number): string {
  if (typeof compliance !== "number") return "Standard for Public Code: not measured yet.";
  const criteria =
    typeof criteriaMet === "number" && typeof criteriaApplicable === "number"
      ? ` ${criteriaMet} of ${criteriaApplicable} criteria meet every MUST.`
      : "";
  return `Standard for Public Code: ${compliancePercent(compliance)} compliant, the mean of its criteria.${criteria}`;
}

/** The compliance of a component with the Standard for Public Code as a chip, next to the SEAL chip. */
export default function SfpcPill({
  compliance,
  criteriaMet,
  criteriaApplicable,
}: {
  compliance: number | null | undefined;
  criteriaMet?: number;
  criteriaApplicable?: number;
}) {
  const known = typeof compliance === "number";
  const description = sfpcPillDescription(compliance, criteriaMet, criteriaApplicable);
  return (
    <span
      className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border ${sfpcPillClass(compliance)}`}
      title={description}
      data-sfpc={known ? Math.round(compliance * 100) : "unknown"}
    >
      <span aria-hidden="true">{known ? `SfPC ${compliancePercent(compliance)}` : "SfPC ?"}</span>
      <span className="sr-only">{description}</span>
    </span>
  );
}

/** The pill's props from a summary, or an unknown pill without one. */
export function sfpcPillProps(summary: { compliance: number | null; criteriaMet: number; criteriaApplicable: number } | null) {
  return summary
    ? { compliance: summary.compliance, criteriaMet: summary.criteriaMet, criteriaApplicable: summary.criteriaApplicable }
    : { compliance: null };
}
