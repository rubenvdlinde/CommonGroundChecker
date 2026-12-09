/**
 * The features of an analysis in short, for index.json and the pages that list
 * many components: per claim its id, status and source, and for a standard its
 * version and operations coverage.
 */
import { withCuratedFunctions, type ClaimSource, type FeatureReport, type FeatureStatus, type StandardClaim } from "./claims";
import { featureReportOf } from "./read";

export interface FeatureSummary {
  functions: Array<{ id: string; status: FeatureStatus; source: ClaimSource }>;
  standards: Array<{
    id: string;
    name: string;
    version: string | null;
    status: FeatureStatus;
    source: ClaimSource;
    operations: { present: number; total: number } | null;
  }>;
}

export function summariseFeatures(report: FeatureReport): FeatureSummary {
  return {
    functions: report.functions.map((claim) => ({ id: claim.id, status: claim.status, source: claim.source })),
    standards: report.standards.map((claim) => ({
      id: claim.id,
      name: claim.name,
      version: claim.version,
      status: claim.status,
      source: claim.source,
      operations: claim.operations ? { present: claim.operations.present, total: claim.operations.total } : null,
    })),
  };
}

/** The summary of an analysis's results; null when it has no features result. */
export function featureSummaryOf(results: Array<{ id: string; features?: unknown }> | null | undefined): FeatureSummary | null {
  const report = featureReportOf(results);
  return report ? summariseFeatures(report) : null;
}

const STATUSES = new Set<string>(["verified", "partly", "not-verifiable", "contradicted"]);

function isEntry(value: unknown): value is { id: string; status: FeatureStatus; source: ClaimSource } {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.id === "string" && STATUSES.has(entry.status as string) && typeof entry.source === "string";
}

/** A summary as index.json stores it; null when absent or of another shape. */
export function parseFeatureSummary(raw: unknown): FeatureSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;
  if (!Array.isArray(value.functions) || !Array.isArray(value.standards)) return null;
  return {
    functions: value.functions.filter(isEntry),
    standards: value.standards.filter(isEntry) as FeatureSummary["standards"],
  };
}

/** Ids of the functions with the given status, or of every function when no status is given. */
export function functionIds(summary: Pick<FeatureSummary, "functions"> | null, status?: FeatureStatus): string[] {
  return (summary?.functions ?? []).filter((item) => !status || item.status === status).map((item) => item.id);
}

export interface ComponentFunctions {
  /** declarations when the supplier declares functions, curated when the checker's list is used */
  source: "declarations" | "curated";
  /** Function ids, in the order declared or curated */
  ids: string[];
  statuses: Record<string, FeatureStatus>;
}

/**
 * The functions of a component and the status of each: the supplier's when it
 * declares any, else the curated list, verified through the summary's standards.
 */
export function componentFunctions(summary: FeatureSummary | null, curated: string[]): ComponentFunctions {
  if (summary && summary.functions.length > 0) {
    return {
      source: "declarations",
      ids: summary.functions.map((item) => item.id),
      statuses: Object.fromEntries(summary.functions.map((item) => [item.id, item.status])),
    };
  }
  const standards: StandardClaim[] = (summary?.standards ?? []).map(({ operations, ...item }) => ({
    ...item,
    ...(operations ? { operations: { ...operations, missing: [] } } : {}),
    evidence: [],
    reason: "",
    conformance: [],
  }));
  const names = Object.fromEntries(curated.map((id) => [id, id]));
  const claims = withCuratedFunctions({ functions: [], standards, warnings: [] }, curated, names).functions;
  return { source: "curated", ids: claims.map((claim) => claim.id), statuses: Object.fromEntries(claims.map((claim) => [claim.id, claim.status])) };
}
