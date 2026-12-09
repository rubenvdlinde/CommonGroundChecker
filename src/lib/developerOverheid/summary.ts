/**
 * The developer.overheid.nl result of an analysis in a few numbers, for the
 * category block, lists, cards and the compare page. Read from the results,
 * so the backend list and the static index can give it without the full results.
 */
import { MAX_RATING, MIN_RATING, sharePercentage } from "../ratings";
import { LAUNCH_CHECKLIST_CHECK_IDS } from "../checkers/launchChecklist";
import { ORT_CONFIG_VERSION, REPOSITORY_RULES } from "./rules";

export interface DeveloperOverheidSummary {
  /** Their score: the whole percentage of the seven repository rules that pass; null when a rule was not measured */
  score: number | null;
  passed: number;
  /** The repository rules measured, 7 for a complete scan */
  measured: number;
  /** Per rule id, true when it passes; a rule that was not measured is missing */
  rules: Record<string, boolean>;
  /** Dependencies with a known OSV advisory; null when not measured. Their score leaves this rule out */
  vulnerableDependencies: number | null;
  /** Launch checklist items found, of the measured ones */
  checklistFound: number;
  checklistMeasured: number;
  /** The release of their rule set the rules follow */
  configVersion: string;
}

/** The minimum passed rules the list filter offers: all seven, or at least five. */
export const DEVELOPER_OVERHEID_FILTERS = [7, 5] as const;

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

/** The category rating of a developer.overheid.nl score: 0% rates 0.5, 100% rates 5.5, a straight line between. */
export function developerOverheidRating(score: number | null): number | null {
  if (score === null) return null;
  return MIN_RATING + ((MAX_RATING - MIN_RATING) * Math.min(100, Math.max(0, score))) / 100;
}

/** "71%", or "unknown" without a score. */
export function scoreText(score: number | null | undefined): string {
  return typeof score === "number" ? `${score}%` : "unknown";
}

/**
 * The dependencies with a known OSV advisory, from the vulnerability rows of
 * the Open Source Health result; null when it measured none.
 */
export function vulnerableDependenciesOf(result: unknown): number | null {
  if (!isObject(result) || !Array.isArray(result.measurements)) return null;
  const group = result.measurements.find((item) => isObject(item) && item.id === "vulnerabilities");
  if (!isObject(group) || !Array.isArray(group.rows)) return null;
  const counts = group.rows.flatMap((row) => {
    const value = isObject(row) ? Number(row.value) : Number.NaN;
    return Number.isInteger(value) && value >= 0 ? [value] : [];
  });
  return counts.length > 0 ? counts.reduce((sum, count) => sum + count, 0) : null;
}

/** The summary of an analysis's results; null when it has none of the repository rules. */
export function developerOverheidSummaryOf(results: unknown): DeveloperOverheidSummary | null {
  if (!Array.isArray(results)) return null;
  const byId = new Map(
    results.filter(isObject).flatMap((item) => (typeof item.id === "string" ? [[item.id, item] as const] : []))
  );
  const rules: Record<string, boolean> = {};
  for (const rule of REPOSITORY_RULES) {
    const result = byId.get(rule.criterionId);
    if (result && (result.status === "pass" || result.status === "warn" || result.status === "fail")) {
      rules[rule.rule] = result.status === "pass";
    }
  }
  const measured = Object.keys(rules).length;
  if (measured === 0) return null;
  const passed = Object.values(rules).filter(Boolean).length;
  const checklist = LAUNCH_CHECKLIST_CHECK_IDS.flatMap((id) => {
    const status = byId.get(id)?.status;
    return status === "pass" || status === "warn" || status === "fail" ? [status] : [];
  });
  return {
    score: measured === REPOSITORY_RULES.length ? sharePercentage(passed, measured) : null,
    passed,
    measured,
    rules,
    vulnerableDependencies: vulnerableDependenciesOf(byId.get("opensourcehealth")),
    checklistFound: checklist.filter((status) => status === "pass").length,
    checklistMeasured: checklist.length,
    configVersion: ORT_CONFIG_VERSION,
  };
}

/** A stored summary read back from JSON; null for anything that is not one. */
export function parseDeveloperOverheidSummary(value: unknown): DeveloperOverheidSummary | null {
  if (!isObject(value) || !isObject(value.rules) || !isCount(value.passed) || !isCount(value.measured)) return null;
  const rules = Object.fromEntries(
    Object.entries(value.rules).flatMap(([rule, passed]) => (typeof passed === "boolean" ? [[rule, passed]] : []))
  );
  const score = value.score;
  return {
    score: typeof score === "number" && Number.isInteger(score) && score >= 0 && score <= 100 ? score : null,
    passed: value.passed,
    measured: value.measured,
    rules,
    vulnerableDependencies: isCount(value.vulnerableDependencies) ? value.vulnerableDependencies : null,
    checklistFound: isCount(value.checklistFound) ? value.checklistFound : 0,
    checklistMeasured: isCount(value.checklistMeasured) ? value.checklistMeasured : 0,
    configVersion: typeof value.configVersion === "string" ? value.configVersion : ORT_CONFIG_VERSION,
  };
}

/** `?dev-overheid=7` or `5`: the fewest repository rules a component must pass; null for anything else. */
export function parseDeveloperOverheidFilter(value: string | undefined | null): number | null {
  const minimum = Number(value);
  return value && (DEVELOPER_OVERHEID_FILTERS as readonly number[]).includes(minimum) ? minimum : null;
}

/** Whether a summary passes at least `minimum` of the seven rules; every summary matches without a filter. */
export function matchesDeveloperOverheidFilter(
  summary: DeveloperOverheidSummary | null | undefined,
  minimum: number | null
): boolean {
  if (minimum === null) return true;
  return !!summary && summary.score !== null && summary.passed >= minimum;
}
