/**
 * The performance grade: absolute thresholds from public research and an
 * industry standard, the same bar for every component.
 *
 * - Response time: the p95 of each operation at 1 virtual user, in stars from
 *   0 to 5 (RESPONSE_TIME_STARS).
 * - Load: the Apdex of every request at 10 virtual users, with T = 200 ms, in
 *   stars from 1 to 5 by the Apdex specification's bands. The virtual users
 *   send requests back to back, so 50 and 100 measure the saturation of the
 *   2-CPU setup; their Apdex is shown without stars.
 * - Parts are combined by the mean, capped at the weakest part + 1, so one slow
 *   operation cannot hide behind the others.
 *
 * The capacity figure is shown, not graded.
 */
import { APDEX_T_MS } from "./matrix";
import { describeSetup, isDefaultSetup } from "./setup";
import type { BenchmarkOperation, BenchmarkRun, LevelStats } from "./types";

export interface GradeSource {
  title: string;
  url: string;
}

/** The sources of the thresholds, cited on the About page. */
export const GRADE_SOURCES = {
  rail: { title: "Google web.dev, Measure performance with the RAIL model", url: "https://web.dev/articles/rail" },
  nielsen: { title: "Jakob Nielsen, Response Times: The 3 Important Limits (1993, after Miller 1968 and Card, Robertson and Mackinlay 1991)", url: "https://www.nngroup.com/articles/response-times-3-important-limits/" },
  inp: { title: "Google web.dev, Interaction to Next Paint (INP)", url: "https://web.dev/articles/inp" },
  apdex: { title: "Apdex Alliance, Application Performance Index (Apdex) Technical Specification v1.1 (22 January 2007)", url: "https://www.apdex.org/wp-content/uploads/2020/09/ApdexTechnicalSpecificationV11_000.pdf" },
} satisfies Record<string, GradeSource>;

/** The fixed machine every graded figure comes from: absolute milliseconds only compare on one machine. */
export const GRADE_RUNNER = "GitHub's arm64 runner ubuntu-24.04-arm with an Arm Neoverse-N2 CPU (4 cores, 16 GB)";

/** The virtual users the response-time grade reads: one user, so the time is the component's own and not a queue. */
export const RESPONSE_TIME_VUS = 1;

/** p95 at or under each bound and its stars, best first; slower than the last is 0 stars. */
export const RESPONSE_TIME_STARS: Array<{ maxMs: number; stars: number; source: keyof typeof GRADE_SOURCES; why: string }> = [
  { maxMs: 50, stars: 5, source: "rail", why: "RAIL's budget for handling input, so a response shows within 100 ms" },
  { maxMs: 100, stars: 4, source: "nielsen", why: "0.1 s, the limit for feeling the system reacts at once (Miller, Card et al., Nielsen; RAIL's response goal)" },
  { maxMs: 200, stars: 3, source: "inp", why: "200 ms, the upper bound of good responsiveness in Core Web Vitals (INP)" },
  { maxMs: 500, stars: 2, source: "inp", why: "500 ms, above which INP calls responsiveness poor" },
  { maxMs: 1000, stars: 1, source: "nielsen", why: "1 s, the limit for keeping the user's flow of thought" },
];

/** Stars of one p95 in milliseconds. */
export function responseTimeStars(p95Ms: number): number {
  return RESPONSE_TIME_STARS.find((band) => p95Ms <= band.maxMs)?.stars ?? 0;
}

/** The level of virtual users the load grade reads. */
export const LOAD_GRADE_VUS = 10;

/** The stress levels: their Apdex is shown to see where a system breaks, not graded. */
export const STRESS_VUS = [50, 100];

/** Below this many requests the Apdex specification marks a result as a small sample. */
export const APDEX_MIN_SAMPLES = 100;

/** The Apdex specification's rating bands (Table 3): the lowest index of each, and its stars. */
export const APDEX_BANDS: Array<{ min: number; rating: string; stars: number }> = [
  { min: 0.94, rating: "Excellent", stars: 5 },
  { min: 0.85, rating: "Good", stars: 4 },
  { min: 0.7, rating: "Fair", stars: 3 },
  { min: 0.5, rating: "Poor", stars: 2 },
  { min: 0, rating: "Unacceptable", stars: 1 },
];

export interface ApdexResult {
  /** (satisfied + tolerating / 2) / total, to two decimals as the specification reports it */
  index: number;
  rating: string;
  stars: number;
  samples: number;
  /** Fewer than APDEX_MIN_SAMPLES requests: the specification marks such a result with an asterisk */
  smallSample: boolean;
}

/** The Apdex of a set of requests; failed requests are already counted frustrated. Null without requests. */
export function apdex(counts: { satisfied: number; tolerating: number; frustrated: number }): ApdexResult | null {
  const samples = counts.satisfied + counts.tolerating + counts.frustrated;
  if (samples === 0) return null;
  const index = Math.round(((counts.satisfied + counts.tolerating / 2) / samples) * 100) / 100;
  const band = APDEX_BANDS.find((entry) => index >= entry.min) ?? APDEX_BANDS[APDEX_BANDS.length - 1];
  return { index, rating: band.rating, stars: band.stars, samples, smallSample: samples < APDEX_MIN_SAMPLES };
}

function round(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

/** Parts into one grade: their mean, at most the weakest part + 1, to one decimal; null without parts. */
export function combineStars(parts: number[]): number | null {
  if (parts.length === 0) return null;
  const mean = parts.reduce((sum, value) => sum + value, 0) / parts.length;
  return round(Math.min(mean, Math.min(...parts) + 1));
}

export interface PerformanceGrade {
  /** Stars per operation from its p95 at RESPONSE_TIME_VUS */
  responseTimeByOperation: Partial<Record<BenchmarkOperation, { p95Ms: number; stars: number }>>;
  responseTime: number | null;
  /** Apdex at LOAD_GRADE_VUS, whose stars are the load grade */
  loadApdex: ApdexResult | null;
  /** Apdex per stress level, shown without stars */
  stressApdex: Array<{ vus: number; apdex: ApdexResult | null }>;
  /** Null when LOAD_GRADE_VUS has no requests */
  load: number | null;
  /** Response time and load combined; null when either is missing */
  overall: number | null;
}

/** The grade of a measured run; null when it was not measured. */
export function gradePerformance(run: Pick<BenchmarkRun, "operations" | "levels" | "notMeasured">): PerformanceGrade | null {
  if (run.notMeasured) return null;
  const responseTimeByOperation: PerformanceGrade["responseTimeByOperation"] = {};
  for (const stats of run.operations.filter((entry) => entry.vus === RESPONSE_TIME_VUS)) {
    responseTimeByOperation[stats.operation] = { p95Ms: stats.p95Ms, stars: responseTimeStars(stats.p95Ms) };
  }
  const responseTime = combineStars(Object.values(responseTimeByOperation).map((entry) => entry!.stars));
  const apdexAt = (vus: number): ApdexResult | null => {
    const level: LevelStats | undefined = run.levels?.find((entry) => entry.vus === vus);
    return level?.apdexCounts ? apdex(level.apdexCounts) : null;
  };
  const loadApdex = apdexAt(LOAD_GRADE_VUS);
  const stressApdex = STRESS_VUS.map((vus) => ({ vus, apdex: apdexAt(vus) }));
  const load = loadApdex ? loadApdex.stars : null;
  const overall = responseTime !== null && load !== null ? combineStars([responseTime, load]) : null;
  return { responseTimeByOperation, responseTime, loadApdex, stressApdex, load, overall };
}

/** The grade as markdown lines for the summary. */
export function gradeMarkdown(name: string, run: BenchmarkRun | null): string {
  const grade = run ? gradePerformance(run) : null;
  if (!grade) return `| ${name} | - | - | - | - | - | - |`;
  const operations = Object.entries(grade.responseTimeByOperation)
    .map(([operation, entry]) => `${operation} ${Math.round(entry!.p95Ms)} ms ${entry!.stars}`)
    .join(", ");
  const index = (result: ApdexResult | null) => (result ? `${result.index.toFixed(2)}${result.smallSample ? "*" : ""} ${result.rating}` : "-");
  const stress = grade.stressApdex.map((entry) => `${entry.vus}: ${index(entry.apdex)}`).join(", ");
  // A run on another setup than the default (the lean entry, a Nextcloud setting) is never graded: its figures are what the grade would be.
  const official = run ? isDefaultSetup(run) : true;
  const cell = (value: number | null) => (value === null ? "-" : official ? String(value) : `would be: ${value}`);
  const label = official ? name : `${name} (${describeSetup(run!)}, not graded)`;
  return `| ${label} | ${cell(grade.overall)} | ${cell(grade.responseTime)} | ${operations || "-"} | ${cell(grade.load)} | ${index(grade.loadApdex)} | ${stress} |`;
}

/** The header of the grade table, and how to read it. */
export const GRADE_TABLE_HEADER = [
  "| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |",
  "|---|---|---|---|---|---|---|",
];

export const GRADE_NOTE = `Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at ${LOAD_GRADE_VUS} users with T = ${APDEX_T_MS} ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than ${APDEX_MIN_SAMPLES} requests. The virtual users send requests back to back, so ${STRESS_VUS.join(" and ")} users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.`;
