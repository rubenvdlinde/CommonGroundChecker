/**
 * Features: what a component provides, declared and verified. Two kinds:
 *
 * - standards (Zaken API 1.5.1, Objecten API 2.x): verified by comparing the
 *   repository's OpenAPI file with the official specification of the declared
 *   version, on operations and required fields;
 * - functions (GEMMA application services): verified when an evidence link
 *   resolves, or when the function is provided through a standard that is verified.
 *
 * A claim comes, highest precedence first, from the features section of
 * declarations.yml, from `supports` in publiccode.yml, from the OpenAPI file
 * itself (its info.version), or, for functions, from the list the checker
 * curates in config/repositories.yml. Features are informative: they never
 * count in a rating.
 */
import type { DeclaredEvidence, Declarations } from "../declarations";
import { versionNumber, findReference, referenceVersions, type ReferenceSpec } from "./references";
import { compareOpenApi } from "./openapiDiff";
import { conformanceSuitesFor, type ConformanceOutcome } from "./conformance";
import { STANDARD_FAMILIES, matchOpenApiDocument, type DeclaredStandard, type StandardFamily } from "../standards";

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
/** Missing operations and fields kept on a claim; the counts are always complete. */
const MAX_LISTED = 40;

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

export interface OpenApiDocument {
  file: string;
  document: unknown;
}

export interface VerifyFeaturesInput {
  declarations: Declarations | null | undefined;
  /** What publiccode.yml declares under supports */
  publiccodeSupports: DeclaredStandard[];
  /** The OpenAPI files read from the repository, including any a declaration names */
  openApiDocuments: OpenApiDocument[];
  /** GEMMA application service names by id; an id not in it is not a GEMMA function */
  functionNames: Record<string, string>;
  fetchReference: (spec: ReferenceSpec) => Promise<unknown | null>;
  checkEvidence: (url: string) => Promise<Pick<CheckedEvidence, "resolves" | "kind">>;
  /** At most this many evidence links are checked; the rest stay unchecked */
  maxLinks?: number;
}

const FAMILIES = new Map(STANDARD_FAMILIES.map((family) => [family.id, family]));

function percent(part: number, whole: number): string {
  return `${Math.round((part / whole) * 100)}%`;
}

function canCompare(family: StandardFamily | undefined): boolean {
  return !!family && ((family.openApiTitles ?? []).length > 0 || (family.openApiResources ?? []).length > 0);
}

function infoVersion(document: unknown): string | null {
  const info = (document as { info?: { version?: unknown } } | null)?.info;
  return versionNumber(info?.version);
}

/** The repository files that implement a standard: the one the claim names, else every one that matches it. */
function implementationsOf(id: string, named: string | undefined, documents: OpenApiDocument[]): OpenApiDocument[] {
  if (named) return documents.filter((item) => item.file === named);
  return documents.filter((item) =>
    matchOpenApiDocument(item.document, item.file).some((match) => match.family.id === id)
  );
}

interface StandardInput {
  id: string;
  version: string | null;
  source: ClaimSource;
  evidence: DeclaredEvidence[];
  declaredBy?: string;
  openapi?: string;
}

/** Compares one standard claim with the official specification of its version. */
export async function verifyStandard(
  claim: StandardInput,
  documents: OpenApiDocument[],
  fetchReference: VerifyFeaturesInput["fetchReference"]
): Promise<StandardClaim> {
  const family = FAMILIES.get(claim.id);
  const name = family?.name ?? claim.id;
  const label = claim.version ? `${name} ${claim.version}` : name;
  const base = {
    id: claim.id,
    name,
    version: claim.version,
    source: claim.source,
    evidence: claim.evidence,
    ...(claim.declaredBy ? { declaredBy: claim.declaredBy } : {}),
    conformance: conformanceSuitesFor(claim.id).map((suite) => ({
      id: suite.id,
      name: suite.name,
      collectionUrl: suite.collectionUrl,
    })),
  };
  const notVerifiable = (reason: string): StandardClaim => ({ ...base, status: "not-verifiable", reason });

  if (!family) return notVerifiable(`${claim.id} is not in the checker's registry of standards, so it cannot be compared.`);
  const known = referenceVersions(claim.id);
  if (!canCompare(family) && known.length === 0) {
    return notVerifiable(`${name} has no OpenAPI specification to compare with; declared only.`);
  }
  if (!claim.version) return notVerifiable(`No version is declared for ${name}, so there is no specification to compare with.`);
  const reference = findReference(claim.id, claim.version);
  if (!reference) {
    return notVerifiable(
      known.length > 0
        ? `The checker has no official specification of ${label}; it has ${known.join(", ")}.`
        : `The checker has no official specification of ${name} yet.`
    );
  }
  const referenceInfo = {
    version: reference.version,
    url: reference.url,
    repository: reference.repository,
    commit: reference.commit,
    publisher: reference.publisher,
  };
  const candidates = implementationsOf(claim.id, claim.openapi, documents);
  if (candidates.length === 0) {
    return {
      ...notVerifiable(
        claim.openapi
          ? `The declared OpenAPI file ${claim.openapi} is not in the repository or could not be read.`
          : `No OpenAPI file of ${name} was found in the repository, so it cannot be compared. The API may be generated at run time: name the file under openapi in declarations.yml.`
      ),
      reference: referenceInfo,
    };
  }
  const document = await fetchReference(reference);
  if (!document) {
    return { ...notVerifiable(`The official specification of ${name} ${reference.version} could not be read.`), reference: referenceInfo };
  }

  const compared = candidates
    .map((candidate) => {
      const comparison = compareOpenApi(document, candidate.document);
      return { candidate, operations: comparison.operations, fields: comparison.requiredFields };
    })
    .sort(
      (a, b) =>
        Number(infoVersion(b.candidate.document) === reference.version) - Number(infoVersion(a.candidate.document) === reference.version) ||
        b.operations.present.length - a.operations.present.length
    );
  const best = compared[0];
  const ops = best.operations;
  const fields = best.fields;
  const implementationVersion = infoVersion(best.candidate.document);
  const details = {
    reference: referenceInfo,
    implementation: { file: best.candidate.file, version: implementationVersion },
    operations: { total: ops.total, present: ops.present.length, missing: ops.missing.slice(0, MAX_LISTED) },
    requiredFields: { total: fields.total, covered: fields.covered, missing: fields.missing.slice(0, MAX_LISTED) },
  };
  if (ops.total === 0) {
    return { ...base, ...details, status: "not-verifiable", reason: `The official specification of ${name} ${reference.version} lists no operations.` };
  }

  const opShare = ops.present.length / ops.total;
  const fieldShare = fields.total === 0 ? 1 : fields.covered / fields.total;
  const coverage = `${best.candidate.file} has ${ops.present.length} of the ${ops.total} operations of ${name} ${reference.version} (${percent(ops.present.length, ops.total)})${
    fields.total > 0
      ? `, and ${fields.covered} of the ${fields.total} fields they require in a request body (${percent(fields.covered, fields.total)})`
      : ""
  }.`;
  const otherVersion =
    implementationVersion && implementationVersion !== reference.version
      ? ` The file states version ${implementationVersion}, not ${reference.version}.`
      : "";
  let status: FeatureStatus;
  if (opShare >= VERIFIED_OPERATIONS && fieldShare >= VERIFIED_FIELDS) status = otherVersion ? "partly" : "verified";
  else if (opShare >= PARTLY_OPERATIONS) status = "partly";
  else status = "contradicted";
  return { ...base, ...details, status, reason: `${coverage}${otherVersion}` };
}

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

/** Verifies every claim of a repository. */
export async function verifyFeatures(input: VerifyFeaturesInput): Promise<FeatureReport> {
  const warnings: string[] = [];
  const declared = input.declarations?.features;
  const standardInputs: StandardInput[] = [];
  const claimed = new Set<string>();
  for (const item of declared?.standards ?? []) {
    if (item.expired) {
      warnings.push(`The declared standard ${item.id} expired on ${item.validUntil}; it is not used.`);
      continue;
    }
    if (claimed.has(item.id)) continue;
    claimed.add(item.id);
    if (!FAMILIES.has(item.id)) warnings.push(`The declared standard ${item.id} is not in the checker's registry.`);
    standardInputs.push({
      id: item.id,
      version: item.version,
      source: "declarations",
      evidence: item.evidence,
      declaredBy: item.declaredBy,
      openapi: item.openapi,
    });
  }
  for (const item of input.publiccodeSupports) {
    if ((item.kind !== "known" && item.kind !== "unlisted-version") || claimed.has(item.family.id)) continue;
    claimed.add(item.family.id);
    standardInputs.push({ id: item.family.id, version: item.version, source: "publiccode", evidence: [] });
  }
  for (const document of input.openApiDocuments) {
    for (const match of matchOpenApiDocument(document.document, document.file)) {
      if (claimed.has(match.family.id)) continue;
      claimed.add(match.family.id);
      standardInputs.push({
        id: match.family.id,
        version: versionNumber(match.version),
        source: "openapi",
        evidence: [],
        openapi: document.file,
      });
    }
  }
  const standards = await Promise.all(
    standardInputs.map((claim) => verifyStandard(claim, input.openApiDocuments, input.fetchReference))
  );

  let budget = input.maxLinks ?? 30;
  const functions: Array<Omit<FunctionClaim, "status" | "reason">> = [];
  const seen = new Set<string>();
  for (const item of declared?.functions ?? []) {
    if (item.expired) {
      warnings.push(`The declared function ${item.id} expired on ${item.validUntil}; it is not used.`);
      continue;
    }
    if (seen.has(item.id)) continue;
    const name = input.functionNames[item.id];
    if (!name) {
      warnings.push(`${item.id} is not a GEMMA application service in config/functionalities.yml; it is left out.`);
      continue;
    }
    seen.add(item.id);
    const evidence = await Promise.all(
      item.evidence.map(async (link): Promise<CheckedEvidence> => {
        if (budget <= 0) return { ...link, resolves: null, kind: "docs" };
        budget -= 1;
        return { ...link, ...(await input.checkEvidence(link.url)) };
      })
    );
    functions.push({ id: item.id, name, source: "declarations", evidence, standards: item.standards, declaredBy: item.declaredBy });
  }
  return { functions: verifyFunctions(functions, standards), standards, warnings };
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
