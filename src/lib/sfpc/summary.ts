/**
 * A component's compliance with the Standard for Public Code in a few
 * numbers, for lists, cards and the compare page: the overall compliance,
 * how many criteria pass, and per criterion its compliance and whether every
 * MUST is met. Read from the sfpc-* results of an analysis, so the backend
 * list and the static index can give it without the full results.
 */
import { SFPC } from "../frameworks/sfpc";

export interface CriterionSummary {
  /** 0 to 1; null when the criterion is not applicable */
  compliance: number | null;
  mustsMet: boolean;
  measured: number;
  declared: number;
  unknown: number;
}

export interface SfpcSummary {
  /** Mean compliance of the applicable criteria, 0 to 1; null when a criterion is missing or none applies */
  compliance: number | null;
  /** Applicable criteria whose MUST requirements are all met */
  criteriaMet: number;
  /** Applicable criteria */
  criteriaApplicable: number;
  /** By criterion id, for example "code-in-the-open" */
  criteria: Record<string, CriterionSummary>;
  measured: number;
  declared: number;
  unknown: number;
  /** The version of the Standard, for example "0.8.0" */
  version: string;
}

export const CRITERION_IDS = SFPC.objectives.map((criterion) => criterion.id);

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isShare(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;
}

function total(criteria: CriterionSummary[], key: "measured" | "declared" | "unknown"): number {
  return criteria.reduce((sum, criterion) => sum + criterion[key], 0);
}

function summarise(criteria: Record<string, CriterionSummary>, version: string): SfpcSummary | null {
  const found = Object.values(criteria);
  if (found.length === 0) return null;
  const applicable = found.filter((criterion) => criterion.compliance !== null);
  const complete = CRITERION_IDS.every((id) => criteria[id]);
  return {
    compliance:
      complete && applicable.length > 0
        ? applicable.reduce((sum, criterion) => sum + (criterion.compliance ?? 0), 0) / applicable.length
        : null,
    criteriaMet: applicable.filter((criterion) => criterion.mustsMet).length,
    criteriaApplicable: applicable.length,
    criteria,
    measured: total(found, "measured"),
    declared: total(found, "declared"),
    unknown: total(found, "unknown"),
    version,
  };
}

/** The summary of an analysis's results; null when it has no Standard for Public Code criteria. */
export function sfpcSummaryOf(results: unknown): SfpcSummary | null {
  if (!Array.isArray(results)) return null;
  const criteria: Record<string, CriterionSummary> = {};
  let version = SFPC.version;
  for (const item of results) {
    if (!isObject(item) || !isObject(item.sfpc)) continue;
    const criterion = item.sfpc;
    if (typeof criterion.criterionId !== "string" || !isShare(criterion.compliance)) continue;
    if (typeof criterion.standardVersion === "string") version = criterion.standardVersion;
    const requirements = Array.isArray(criterion.requirements) ? criterion.requirements.filter(isObject) : [];
    const count = (...kinds: string[]) => requirements.filter((requirement) => kinds.includes(String(requirement.provenance))).length;
    criteria[criterion.criterionId] = {
      compliance: item.notApplicable === true ? null : criterion.compliance,
      mustsMet: criterion.mustsMet === true,
      measured: count("measured", "partial"),
      declared: count("declared"),
      unknown: count("unknown"),
    };
  }
  return summarise(criteria, version);
}

/** A stored summary read back from JSON; null for anything that is not one. */
export function parseSfpcSummary(value: unknown): SfpcSummary | null {
  if (!isObject(value) || !isObject(value.criteria)) return null;
  const criteria: Record<string, CriterionSummary> = {};
  for (const [id, raw] of Object.entries(value.criteria)) {
    if (!isObject(raw)) continue;
    const number = (key: string) => (typeof raw[key] === "number" ? (raw[key] as number) : 0);
    criteria[id] = {
      compliance: isShare(raw.compliance) ? raw.compliance : null,
      mustsMet: raw.mustsMet === true,
      measured: number("measured"),
      declared: number("declared"),
      unknown: number("unknown"),
    };
  }
  return summarise(criteria, typeof value.version === "string" ? value.version : SFPC.version);
}

/** "72%", or "unknown" without a compliance. */
export function compliancePercent(compliance: number | null | undefined): string {
  return typeof compliance === "number" ? `${Math.round(compliance * 100)}%` : "unknown";
}
