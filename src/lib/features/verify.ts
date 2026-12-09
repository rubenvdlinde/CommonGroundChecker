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
import { conformanceSuitesFor } from "./conformance";
import {
  PARTLY_OPERATIONS,
  VERIFIED_FIELDS,
  VERIFIED_OPERATIONS,
  verifyFunctions,
  type CheckedEvidence,
  type ClaimSource,
  type FeatureReport,
  type FeatureStatus,
  type FunctionClaim,
  type StandardClaim,
} from "./claims";

export * from "./claims";
import { STANDARD_FAMILIES, matchOpenApiDocument, type DeclaredStandard, type StandardFamily } from "../standards";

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

/** Missing operations and fields kept on a claim; the counts are always complete. */
const MAX_LISTED = 40;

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
