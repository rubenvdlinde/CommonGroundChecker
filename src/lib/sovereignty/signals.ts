/**
 * Everything the sovereignty measurements read, gathered once per scan: the
 * code signals of the commit, the other criteria's results, where the
 * repository, its documentation and its images are hosted, and who owns it.
 */
import type { CheckResult, ContributorOrigin, PublicCodeData } from "../types";
import type { CodeSignals } from "./codeSignals";
import { euForgeReason, hostInfo, hostOf, regionOfDomain, type HostInfo, type Region } from "./regions";
import { getAnswer } from "../declarations";
import { CSF_FRAMEWORK_ID } from "../frameworks/csf";
import { domainOf } from "../contributorOrganisations";
import { standardsFromEvidence } from "../componentStandards";

export interface SovereigntySignals {
  /** Null when the code was not read */
  code: CodeSignals | null;
  repositoryHost: HostInfo;
  documentationHosts: HostInfo[];
  imageRegistries: HostInfo[];
  /** True when the licence check found an OSI-approved licence; null when it did not run */
  openSourceLicence: boolean | null;
  licenceName: string | null;
  /** The issue tracker is open to anyone */
  publicIssueTracker: boolean | null;
  owner: { name: string | null; location: string | null; region: Region | null; source: string } | null;
  copyrightOwner: { name: string; region: Region | null; source: string } | null;
  contributors: ContributorOrigin | null;
  proprietaryDependencies: string[];
  fundedBy: string[];
  /** Dockerfile, image or Helm chart evidence: someone else can run it */
  selfHostable: string[];
  /** OpenAPI documents found; empty when the component has none or is not a register */
  openApiDocuments: string[];
  /** Rating of the API Design Rules check, 0.5 to 5.5 */
  apiDesignRating: number | null;
  standards: string[];
  documentation: boolean;
  architectureRecords: boolean;
  contributing: boolean;
  securityPolicy: boolean;
  sbom: boolean;
  tests: boolean;
  buildFiles: boolean;
  releasesInYear: number | null;
  /** Mirrors on EU forges named as evidence of a declared SOV-4.5 answer that has not expired */
  declaredMirrors: string[];
}

/** The facts a scan has besides its check results. */
export interface SovereigntyContext {
  /** Host name of the forge, for example "github.com" */
  forgeHost: string;
  /** Whether the repository has its issue tracker switched on; null when unknown */
  hasIssues: boolean | null;
  code: CodeSignals | null;
}

function byId(results: CheckResult[], id: string): CheckResult | undefined {
  return results.find((result) => result.id === id);
}

function passes(result: CheckResult | undefined): boolean {
  return result?.status === "pass" && !result.notApplicable;
}

function uniqueHosts(references: string[]): HostInfo[] {
  const hosts = new Set(references.flatMap((reference) => hostOf(reference) ?? []));
  return [...hosts].map(hostInfo);
}

function releasesInYear(projectHealth: CheckResult | undefined): number | null {
  const value = projectHealth?.metrics?.find((metric) => metric.id === "release-frequency")?.value;
  const match = value ? /(\d+) in 12 months/.exec(value) : null;
  return match ? Number(match[1]) : null;
}

function ownerOf(publiccode: PublicCodeData | undefined, origin: ContributorOrigin | null): SovereigntySignals["owner"] {
  if (origin?.owner && origin.owner.region) {
    return { ...origin.owner, source: "the owning organisation's public profile" };
  }
  const uri = publiccode?.organisation?.uri ?? null;
  const region = regionOfDomain(domainOf(uri));
  if (uri && region) {
    return { name: publiccode?.organisation?.name ?? null, location: null, region, source: `the organisation URI ${uri} in publiccode.yml` };
  }
  return origin?.owner ? { ...origin.owner, source: "the owning organisation's public profile" } : null;
}

function copyrightOwnerOf(
  publiccode: PublicCodeData | undefined,
  owner: SovereigntySignals["owner"]
): SovereigntySignals["copyrightOwner"] {
  const name = publiccode?.legal?.mainCopyrightOwner ?? publiccode?.legal?.repoOwner ?? null;
  if (!name) return null;
  const sameAsOwner =
    owner?.name && (name.toLowerCase().includes(owner.name.toLowerCase()) || owner.name.toLowerCase().includes(name.toLowerCase()));
  const contractor = (publiccode?.maintenance?.contractors ?? []).find(
    (entry) => entry.name && name.toLowerCase().includes(entry.name.toLowerCase())
  );
  const contractorRegion = regionOfDomain(domainOf(contractor?.website ?? contractor?.email ?? null));
  if (sameAsOwner && owner?.region) return { name, region: owner.region, source: `the copyright owner is the owner, ${owner.source}` };
  if (contractorRegion) return { name, region: contractorRegion, source: `the website of contractor ${contractor?.name}` };
  return { name, region: null, source: "publiccode.yml legal.mainCopyrightOwner" };
}

/** The signals of a scan from its results and context. */
export function sovereigntySignals(results: CheckResult[], context: SovereigntyContext): SovereigntySignals {
  const publiccode = byId(results, "publiccode")?.publiccode;
  const projectHealth = byId(results, "projecthealth");
  const contributors = projectHealth?.contributorOrigin ?? null;
  const owner = ownerOf(publiccode, contributors);
  const openapi = byId(results, "openapi");
  const adr = byId(results, "adrvalidator");
  const licence = byId(results, "license");
  const docUrls = (publiccode?.descriptions ?? []).flatMap((description) =>
    [description.documentation, description.apiDocumentation].filter((url): url is string => !!url)
  );
  const docker = byId(results, "docker");
  const image = byId(results, "dockerimage");
  const helm = byId(results, "helmchart");
  const standards = byId(results, "standards");
  const decisions = byId(results, "architecturedecisions");
  return {
    code: context.code,
    repositoryHost: hostInfo(context.forgeHost),
    documentationHosts: uniqueHosts(docUrls),
    imageRegistries: passes(image) ? uniqueHosts(image?.evidence ?? []) : [],
    openSourceLicence: licence ? licence.status === "pass" : null,
    licenceName: publiccode?.legal?.license ?? null,
    publicIssueTracker: context.hasIssues,
    owner,
    copyrightOwner: copyrightOwnerOf(publiccode, owner),
    contributors,
    proprietaryDependencies: (publiccode?.dependsOn?.proprietary ?? []).flatMap((dependency) => dependency.name ?? []),
    fundedBy: (publiccode?.fundedBy ?? []).flatMap((party) => party.name ?? []),
    selfHostable: [docker, image, helm].flatMap((result) => (passes(result) ? [result!.title] : [])),
    openApiDocuments: passes(openapi) ? (openapi?.evidence ?? []) : [],
    apiDesignRating: typeof adr?.rating === "number" && passes(openapi) && (openapi?.evidence?.length ?? 0) > 0 ? adr.rating : null,
    standards: (standardsFromEvidence(standards?.evidence) ?? []).map((standard) => standard.name),
    documentation: passes(byId(results, "documentation")),
    architectureRecords: typeof decisions?.rating === "number" && decisions.rating >= 2,
    contributing: passes(byId(results, "contributing")),
    securityPolicy: passes(byId(results, "security")),
    sbom: passes(byId(results, "sbom")),
    tests: passes(byId(results, "tests")),
    buildFiles: passes(docker) || passes(byId(results, "cicd")),
    releasesInYear: releasesInYear(projectHealth),
    declaredMirrors: declaredMirrors(results),
  };
}

/** EU forge links among the evidence of the declared SOV-4.5 answer. */
function declaredMirrors(results: CheckResult[]): string[] {
  const declarations = results.find((result) => result.declarations)?.declarations;
  const answer = declarations ? getAnswer(declarations, CSF_FRAMEWORK_ID, "SOV-4.5") : undefined;
  if (!answer || answer.expired) return [];
  return answer.evidence.flatMap((item) => (euForgeReason(hostOf(item.url)) ? [item.url] : []));
}
