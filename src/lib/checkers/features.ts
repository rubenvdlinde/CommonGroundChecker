import { readFile } from "node:fs/promises";
import path from "node:path";
import yaml from "js-yaml";
import type { CheckResult } from "../types";
import type { RepoContext } from "../providers/types";
import type { Declarations } from "../declarations";
import { evidenceChecker } from "../features/evidence";
import { fetchReference } from "../features/fetchReference";
import {
  CLAIM_SOURCE_LABEL,
  FEATURE_STATUS_LABEL,
  verifyFeatures,
  type FeatureReport,
  type FeatureStatus,
  type OpenApiDocument,
} from "../features/verify";
import { FEATURES_CHECK_ID } from "../features/read";
import { loadTaxonomy } from "../functionalities/load";

export { FEATURES_CHECK_ID };
import { readSupportsIds, resolveSupportsId } from "../standards";
import { findOpenApiFiles } from "./openapi";
import { findPubliccodeFile } from "./publiccode";

export const FEATURES_DOCS_HREF = "/docs/declarations#features";

/** OpenAPI files read per scan, as in the standards check. */
const MAX_OPENAPI_FILES = 25;

const BASE = {
  id: FEATURES_CHECK_ID,
  title: "Features, declared and verified",
  description:
    "The GEMMA application services and the standards the component provides, as the supplier declares them, each verified where the checker can: standards against the official OpenAPI specification of the declared version, functions by their evidence. Informative: it does not count in any rating.",
  referenceUrl: "https://vng-realisatie.github.io/gemma-zaken/standaard/",
} as const;

function parse(content: string | null | undefined): unknown {
  if (!content) return null;
  try {
    return yaml.load(content);
  } catch {
    return null;
  }
}

function count(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

function statusCounts(claims: Array<{ status: FeatureStatus }>): string {
  const order: FeatureStatus[] = ["verified", "partly", "not-verifiable", "contradicted"];
  return order
    .map((status) => [status, claims.filter((claim) => claim.status === status).length] as const)
    .filter(([, n]) => n > 0)
    .map(([status, n]) => `${n} ${FEATURE_STATUS_LABEL[status].toLowerCase()}`)
    .join(", ");
}

/** The result of the features criterion for a report: always info. */
export function featuresResult(report: FeatureReport): CheckResult {
  const { functions, standards } = report;
  const sentences = [
    standards.length === 0
      ? "No standard is declared or found in an OpenAPI file."
      : `${count(standards.length, "standard", "standards")}: ${statusCounts(standards)}.`,
    functions.length === 0
      ? "No GEMMA function is declared in declarations.yml."
      : `${count(functions.length, "GEMMA function", "GEMMA functions")}: ${statusCounts(functions)}.`,
    ...report.warnings,
  ];
  const evidence = [
    ...standards.map(
      (claim) =>
        `${FEATURE_STATUS_LABEL[claim.status]}: ${claim.name}${claim.version ? ` ${claim.version}` : ""} (${CLAIM_SOURCE_LABEL[claim.source]}). ${claim.reason}`
    ),
    ...functions.map(
      (claim) => `${FEATURE_STATUS_LABEL[claim.status]}: ${claim.name} (${CLAIM_SOURCE_LABEL[claim.source]}). ${claim.reason}`
    ),
  ];
  return { ...BASE, status: "info", message: sentences.join(" "), evidence, features: report };
}

/**
 * Verifies the features of a repository. Files are read from the local clone
 * when there is one, else through the provider.
 */
export async function checkFeatures(
  context: RepoContext,
  tree: string[],
  declarations: Declarations | undefined,
  options: { localRepoPath?: string; apiSpecificationLocations?: string[] } = {}
): Promise<CheckResult> {
  try {
    return await verifyRepositoryFeatures(context, tree, declarations, options);
  } catch (err) {
    return {
      ...BASE,
      status: "info",
      message: `Not measured: ${err instanceof Error ? err.message : String(err)}`,
      evidence: [],
    };
  }
}

async function verifyRepositoryFeatures(
  context: RepoContext,
  tree: string[],
  declarations: Declarations | undefined,
  options: { localRepoPath?: string; apiSpecificationLocations?: string[] } = {}
): Promise<CheckResult> {
  const read = async (file: string): Promise<string | null> => {
    if (options.localRepoPath) {
      const local = await readFile(path.join(options.localRepoPath, file), "utf-8").catch(() => null);
      if (local !== null) return local;
    }
    return context.provider.getFileContent(context, file);
  };
  const inTree = new Map(tree.map((file) => [file.toLowerCase(), file]));
  const named = [
    ...(declarations?.features?.standards ?? []).map((item) => item.openapi),
    ...(options.apiSpecificationLocations ?? []).map((location) => location.trim().replace(/^\/+|\/+$/g, "")),
  ]
    .filter((file): file is string => !!file && !/^https?:\/\//i.test(file))
    .map((file) => inTree.get(file.toLowerCase()))
    .filter((file): file is string => !!file);
  const files = [...new Set([...named, ...findOpenApiFiles(tree)])].slice(0, MAX_OPENAPI_FILES);
  const openApiDocuments: OpenApiDocument[] = (
    await Promise.all(files.map(async (file) => ({ file, document: parse(await read(file)) })))
  ).filter((item) => item.document && typeof item.document === "object");

  const publiccodeFile = findPubliccodeFile(tree);
  const publiccode = publiccodeFile ? parse(await read(publiccodeFile)) : null;
  const taxonomy = await loadTaxonomy();

  const report = await verifyFeatures({
    declarations,
    publiccodeSupports: readSupportsIds(publiccode).map(resolveSupportsId),
    openApiDocuments,
    functionNames: Object.fromEntries(taxonomy.functionalities.map((item) => [item.id, item.name])),
    fetchReference: (spec) => fetchReference(spec),
    checkEvidence: evidenceChecker(
      { host: context.provider.hostname, owner: context.owner, repo: context.repo },
      tree
    ),
  });
  return featuresResult(report);
}
