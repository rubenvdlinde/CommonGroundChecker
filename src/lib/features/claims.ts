/**
 * Feature claims: what a component provides, declared and verified, and the
 * rules that need no network. See ./verify for how a scan verifies them.
 */
import type { DeclaredEvidence } from "../declarations";
import type { ReferenceSpec } from "./references";
import type { ConformanceOutcome } from "./conformance";

export type FeatureStatus = "verified" | "partly" | "not-verifiable" | "contradicted";
export type ClaimSource = "declarations" | "publiccode" | "openapi" | "curated";

export const FEATURE_STATUS_LABEL: Record<FeatureStatus, string> = {
  verified: "Verified",
  partly: "Partly verified",
  "not-verifiable": "Not verifiable",
  contradicted: "Contradicted",
};

export const CLAIM_SOURCE_LABEL: Record<ClaimSource, string> = {
  declarations: "declared in declarations.yml",
  publiccode: "declared in publiccode.yml",
  openapi: "stated by the OpenAPI file",
  curated: "curated by the checker",
};

/** At least this share of the standard's operations: verified, when the required fields are there too. */
export const VERIFIED_OPERATIONS = 0.95;
export const VERIFIED_FIELDS = 0.9;
/** At least this share: partly verified; below it the claim is contradicted. */
export const PARTLY_OPERATIONS = 0.5;

export interface StandardClaim {
  /** Registry id, or the declared id when the registry does not know it */
  id: string;
  name: string;
  version: string | null;
  source: ClaimSource;
  evidence: DeclaredEvidence[];
  declaredBy?: string;
  status: FeatureStatus;
  reason: string;
  reference?: Pick<ReferenceSpec, "version" | "url" | "repository" | "commit" | "publisher">;
  implementation?: { file: string; version: string | null };
  operations?: { total: number; present: number; missing: string[] };
  requiredFields?: { total: number; covered: number; missing: string[] };
  /** Executable conformance tests that exist for the standard; listed, not run during a scan */
  conformance: Array<{ id: string; name: string; collectionUrl: string }>;
  conformanceRuns?: ConformanceOutcome[];
}

export interface CheckedEvidence extends DeclaredEvidence {
  /** true: resolves; false: does not; null: not checked */
  resolves: boolean | null;
  /** code: a file in the repository itself; docs: anything else */
  kind: "code" | "docs";
}

export interface FunctionClaim {
  id: string;
  name: string;
  source: ClaimSource;
  evidence: CheckedEvidence[];
  /** Standard ids through which the component provides the function */
  standards: string[];
  declaredBy?: string;
  status: FeatureStatus;
  reason: string;
}

export interface FeatureReport {
  functions: FunctionClaim[];
  standards: StandardClaim[];
  warnings: string[];
}

/** The GEMMA application services a standard provides, for functions declared without a standard of their own. */
export const STANDARD_FUNCTIONS: Record<string, string[]> = {
  "zgw-zaken": ["registreren-en-delen-van-zaken"],
  "zgw-documenten": ["registreren-en-delen-van-documenten"],
  "zgw-catalogi": ["registreren-en-delen-van-zaaktypen"],
  "zgw-notificaties": ["inwinnen-en-routeren-van-notificaties"],
  "klantinteracties-api": ["beheren-van-klantcontacten"],
};

/** Function claims with their status, from the standards they go through and their checked evidence. */
export function verifyFunctions(
  functions: Array<Omit<FunctionClaim, "status" | "reason">>,
  standards: StandardClaim[]
): FunctionClaim[] {
  const byId = new Map(standards.map((claim) => [claim.id, claim]));
  return functions.map((claim) => {
    const via = [
      ...new Set([
        ...claim.standards,
        ...Object.entries(STANDARD_FUNCTIONS)
          .filter(([, ids]) => ids.includes(claim.id))
          .map(([standard]) => standard),
      ]),
    ]
      .map((id) => byId.get(id))
      .filter((item): item is StandardClaim => !!item);
    const standardLabel = (item: StandardClaim) => `${item.name}${item.version ? ` ${item.version}` : ""}`;
    const verifiedVia = via.filter((item) => item.status === "verified");
    const resolving = claim.evidence.filter((item) => item.resolves === true);
    const broken = claim.evidence.filter((item) => item.resolves === false);
    const standardsUsed = via.map((item) => item.id);
    if (verifiedVia.length > 0) {
      return {
        ...claim,
        standards: standardsUsed,
        status: "verified",
        reason: `Provided through ${verifiedVia.map(standardLabel).join(", ")}, verified against the official specification.`,
      };
    }
    if (resolving.length > 0) {
      return {
        ...claim,
        standards: standardsUsed,
        status: "verified",
        reason: `The evidence resolves: ${resolving.map((item) => item.url).join(", ")}.`,
      };
    }
    const partlyVia = via.filter((item) => item.status === "partly");
    if (partlyVia.length > 0) {
      return {
        ...claim,
        standards: standardsUsed,
        status: "partly",
        reason: `Provided through ${partlyVia.map(standardLabel).join(", ")}, which matches the official specification only in part.`,
      };
    }
    const contradictedVia = via.filter((item) => item.status === "contradicted");
    if (contradictedVia.length > 0) {
      return {
        ...claim,
        standards: standardsUsed,
        status: "contradicted",
        reason: `Provided through ${contradictedVia.map(standardLabel).join(", ")}, which the repository's OpenAPI file contradicts.`,
      };
    }
    return {
      ...claim,
      standards: standardsUsed,
      status: "not-verifiable",
      reason:
        broken.length > 0
          ? `Declared only: the evidence does not resolve (${broken.map((item) => item.url).join(", ")}).`
          : claim.source === "curated"
            ? "Declared only: curated by the checker, without evidence."
            : "Declared only: no evidence link and no verified standard.",
    };
  });
}

/**
 * The report with the checker's curated functions as a fallback: used only
 * when the supplier declares no functions, and marked as curated.
 */
export function withCuratedFunctions(
  report: FeatureReport | null,
  curated: string[],
  functionNames: Record<string, string>
): FeatureReport {
  const base = report ?? { functions: [], standards: [], warnings: [] };
  if (base.functions.length > 0 || curated.length === 0) return base;
  const functions = curated
    .filter((id) => functionNames[id])
    .map((id) => ({ id, name: functionNames[id], source: "curated" as const, evidence: [], standards: [] }));
  return { ...base, functions: verifyFunctions(functions, base.standards) };
}
