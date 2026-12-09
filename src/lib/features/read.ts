/** Reads a feature report back from a stored result, by shape, as the scan wrote it. */
import type { FeatureReport, FeatureStatus, FunctionClaim, StandardClaim } from "./claims";

export const FEATURES_CHECK_ID = "features";

const STATUSES: FeatureStatus[] = ["verified", "partly", "not-verifiable", "contradicted"];

type Claim = Record<string, unknown> & { id: string; name: string; reason: string; status: FeatureStatus };

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isClaim(value: unknown): value is Claim {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.reason === "string" &&
    STATUSES.includes(value.status as FeatureStatus)
  );
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** The report, without claims of an unknown shape; null when the value is no report. */
export function readFeatureReport(raw: unknown): FeatureReport | null {
  if (!isObject(raw) || !Array.isArray(raw.functions) || !Array.isArray(raw.standards)) return null;
  return {
    functions: raw.functions
      .filter(isClaim)
      .map((claim) => ({ ...claim, evidence: list(claim.evidence), standards: list(claim.standards) }) as unknown as FunctionClaim),
    standards: raw.standards
      .filter(isClaim)
      .map((claim) => ({ ...claim, evidence: list(claim.evidence), conformance: list(claim.conformance) }) as unknown as StandardClaim),
    warnings: list(raw.warnings).filter((item): item is string => typeof item === "string"),
  };
}

/** The feature report of an analysis's results; null when it has none. */
export function featureReportOf(results: Array<{ id: string; features?: unknown }> | null | undefined): FeatureReport | null {
  const result = (results ?? []).find((item) => item.id === FEATURES_CHECK_ID);
  return result ? readFeatureReport(result.features) : null;
}
