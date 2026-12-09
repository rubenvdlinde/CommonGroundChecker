import type { RepoSummary } from "@/generated/openapi-client";
import { isInBasisset, matchBasisset, type Basisset, type BasissetMatch } from "./basisset";
import {
  LIFECYCLE_STATUSES,
  computeLifecycleStatus,
  isLifecycleStatus,
  type LifecycleResult,
  type LifecycleStatus,
} from "./lifecycle";
import { maintainedDecisionOf, type MaintainedSla } from "./maintained";
import { standardsFromEvidence } from "./componentStandards";
import { isRating, storedCategoryRatings, summaryAdoptionFacts, withAdoptionConditions } from "./ratings";
import { minimumRatingFor } from "./stars";
import type { Endorsement } from "./types";
import { parseSovereigntySummary, type SovereigntySummary } from "./sovereignty/summary";
import { parseSfpcSummary, type SfpcSummary } from "./sfpc/summary";
import {
  matchesDeveloperOverheidFilter,
  parseDeveloperOverheidFilter,
  parseDeveloperOverheidSummary,
  type DeveloperOverheidSummary,
} from "./developerOverheid/summary";
import {
  matchesPerformanceFilter,
  parsePerformanceFilter,
  parsePerformanceSummary,
  type PerformanceFilter,
  type PerformanceSummary,
} from "./performance/summary";

/**
 * One repository on the Components index, in a JSON-serialisable shape: the
 * backend's summary with its Common Ground status, its basisset match, and
 * the rating, verdict and version of the latest analysis.
 */
export interface HistoryIndexEntry extends RepoSummary {
  lifecycle: LifecycleResult;
  basisset: BasissetMatch;
  rating: number | null;
  /** Whether the verdict "Suitable for Common Ground" holds; null without an analysis that stored one */
  verdict: boolean | null;
  version: string | null;
  /** Ids of config/functionalities.yml the component lists */
  functionalities: string[];
  /** Ids of the standards its latest analysis declares or implements; null when it measured none */
  standards: string[] | null;
  /** The informative AI readiness rating of the latest analysis; null when it was not rated */
  aiReadiness: number | null;
  /** The Sovereignty (CSF) SEALs of the latest analysis; null when it has none */
  sovereignty: SovereigntySummary | null;
  /** The Standard for Public Code compliance of the latest analysis; null when it has none */
  sfpc: SfpcSummary | null;
  /** The developer.overheid.nl score of the latest analysis; null when it has none */
  developerOverheid?: DeveloperOverheidSummary | null;
  /** The performance of the latest analysis; null when it has no performance result */
  performance?: PerformanceSummary | null;
}

/** The informative category the AI readiness filter reads. */
export const AI_READINESS_CATEGORY = "AI readiness";
/** The AI readiness stars a component needs to show under the "AI ready" filter. */
export const AI_READY_STARS = 4;
const AI_READY_RATING = minimumRatingFor(AI_READY_STARS);

/** Whether an AI readiness rating earns at least AI_READY_STARS stars. */
export function isAiReady(rating: number | null | undefined): boolean {
  return typeof rating === "number" && rating >= AI_READY_RATING;
}

export interface HistoryIndexOptions {
  basisset: Basisset | null;
  /** Today as YYYY-MM-DD */
  today: string;
}

function asObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function endorsementOf(value: unknown): Endorsement | null {
  const endorsement = asObject(value);
  if (!endorsement || typeof endorsement.passed !== "boolean") return null;
  const reasons = Array.isArray(endorsement.reasons)
    ? endorsement.reasons.filter((reason): reason is string => typeof reason === "string")
    : [];
  return { passed: endorsement.passed, reasons };
}

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function slasOf(value: unknown): MaintainedSla[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const sla = asObject(item);
    if (!sla || typeof sla.until !== "string") return [];
    return [
      {
        party: String(sla.party ?? ""),
        maintainer: String(sla.maintainer ?? ""),
        startsOn: String(sla.startsOn ?? ""),
        until: sla.until,
        link: typeof sla.link === "string" ? sla.link : null,
      },
    ];
  });
}

/** The Components index entry of one repository. */
export function toHistoryIndexEntry(repository: RepoSummary, options: HistoryIndexOptions): HistoryIndexEntry {
  const summary = repository as RepoSummary & Record<string, unknown>;
  const latest = asObject(repository.latestAnalysis);
  const version = stringOrNull(latest?.version);
  const declaredUserCount = typeof latest?.declaredUserCount === "number" ? latest.declaredUserCount : null;
  const developmentStatus = stringOrNull(latest?.developmentStatus) ?? stringOrNull(summary.developmentStatus);
  const stored = endorsementOf(latest?.endorsement);
  const endorsement = stored
    ? withAdoptionConditions(stored, summaryAdoptionFacts(developmentStatus, declaredUserCount))
    : null;

  const lifecycle = computeLifecycleStatus({
    hasAnalysis: latest !== null,
    endorsement,
    developmentStatus,
    slas: slasOf(summary.slas),
    today: options.today,
    decision: maintainedDecisionOf(summary.maintainedDecision),
    drops: {
      open: typeof summary.openDropCount === "number" ? summary.openDropCount : 0,
      overdue: typeof summary.overdueDropCount === "number" ? summary.overdueDropCount : 0,
      nextFixBy: stringOrNull(summary.nextFixBy),
    },
  });

  const standards = standardsFromEvidence(
    Array.isArray(latest?.standardsEvidence) ? (latest.standardsEvidence as string[]) : null
  );
  return {
    ...repository,
    functionalities: Array.isArray(summary.functionalities)
      ? summary.functionalities.filter((id): id is string => typeof id === "string")
      : [],
    standards: standards ? standards.map((standard) => standard.id) : null,
    aiReadiness: (() => {
      const value = storedCategoryRatings(latest?.categoryRatings)[AI_READINESS_CATEGORY];
      return isRating(value) ? value : null;
    })(),
    sovereignty: parseSovereigntySummary(latest?.sovereignty),
    sfpc: parseSfpcSummary(latest?.sfpc),
    developerOverheid: parseDeveloperOverheidSummary(latest?.developerOverheid),
    performance: parsePerformanceSummary(latest?.performance),
    lifecycle,
    basisset: matchBasisset(options.basisset, repository.repoUrl, version),
    rating: isRating(latest?.rating) ? (latest.rating as number) : null,
    verdict: endorsement ? endorsement.passed : null,
    version: version ?? stringOrNull(summary.version),
  };
}

export function buildHistoryIndex(repositories: RepoSummary[], options: HistoryIndexOptions): HistoryIndexEntry[] {
  return repositories.map((repository) => toHistoryIndexEntry(repository, options));
}

/**
 * The filter of the Components index: one status or every status, only
 * basisset components or all, and one functionality and one standard or any.
 */
export interface HistoryFilter {
  status: LifecycleStatus | null;
  basisset: boolean;
  /** An id of config/functionalities.yml */
  functionality?: string | null;
  /** An id of the standards registry */
  standard?: string | null;
  /** Only components whose AI readiness earns at least AI_READY_STARS stars */
  aiReady?: boolean;
  /** Only components whose overall CSF SEAL is at least this level, 1 to 4 */
  minSeal?: number | null;
  /** Only benchmarked components, or only those with a good performance rating */
  performance?: PerformanceFilter | null;
  /** Only components that pass at least this many of the seven developer.overheid.nl repository rules */
  minDeveloperOverheid?: number | null;
}

const FILTER_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function filterId(value: string | undefined): string | null {
  const id = value?.trim().toLowerCase();
  return id && FILTER_ID.test(id) ? id : null;
}

/** A minimum SEAL from the URL: a whole number from 1 to 4, else null. */
export function parseMinSeal(value: string | undefined | null): number | null {
  const seal = Number(value);
  return value && Number.isInteger(seal) && seal >= 1 && seal <= 4 ? seal : null;
}

/** Reads `?status=`, `?basisset=1`, `?functionality=`, `?standard=`, `?ai=1`, `?seal=`, `?performance=` and `?dev-overheid=`; an unknown status shows every status. */
export function parseHistoryFilter(
  status: string | undefined,
  basisset: string | undefined,
  functionality?: string,
  standard?: string,
  ai?: string,
  seal?: string,
  performance?: string,
  developerOverheid?: string
): HistoryFilter {
  const value = status?.trim().toLowerCase();
  return {
    status: isLifecycleStatus(value) ? value : null,
    basisset: basisset === "1" || basisset === "true",
    functionality: filterId(functionality),
    standard: filterId(standard),
    aiReady: ai === "1" || ai === "true",
    minSeal: parseMinSeal(seal),
    performance: parsePerformanceFilter(performance),
    minDeveloperOverheid: parseDeveloperOverheidFilter(developerOverheid),
  };
}

/** Whether an entry shows under the filter. */
export function matchesFilter(
  entry: Pick<HistoryIndexEntry, "lifecycle" | "basisset"> &
    Partial<Pick<HistoryIndexEntry, "functionalities" | "standards" | "aiReadiness" | "sovereignty" | "performance" | "developerOverheid">>,
  filter: HistoryFilter
): boolean {
  if (filter.status && entry.lifecycle?.status !== filter.status) return false;
  if (filter.basisset && !isInBasisset(entry.basisset)) return false;
  if (filter.functionality && !(entry.functionalities ?? []).includes(filter.functionality)) return false;
  if (filter.standard && !(entry.standards ?? []).includes(filter.standard)) return false;
  if (filter.aiReady && !isAiReady(entry.aiReadiness)) return false;
  if (filter.minSeal && (entry.sovereignty?.seal ?? -1) < filter.minSeal) return false;
  if (!matchesPerformanceFilter(entry.performance, filter.performance ?? null)) return false;
  if (!matchesDeveloperOverheidFilter(entry.developerOverheid, filter.minDeveloperOverheid ?? null)) return false;
  return true;
}

/** How many entries have each status, and how many are in the basisset, under the basisset part of the filter. */
export function statusCounts(
  entries: Array<Pick<HistoryIndexEntry, "lifecycle" | "basisset">>,
  basissetOnly: boolean
): { all: number; byStatus: Record<LifecycleStatus, number>; basisset: number } {
  const byStatus = Object.fromEntries(LIFECYCLE_STATUSES.map((status) => [status, 0])) as Record<LifecycleStatus, number>;
  let all = 0;
  for (const entry of entries) {
    if (basissetOnly && !isInBasisset(entry.basisset)) continue;
    all += 1;
    if (entry.lifecycle) byStatus[entry.lifecycle.status] += 1;
  }
  return { all, byStatus, basisset: entries.filter((entry) => isInBasisset(entry.basisset)).length };
}
