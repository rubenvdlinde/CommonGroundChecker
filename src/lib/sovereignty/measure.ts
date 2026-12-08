/**
 * Answers to the CSF questions that a public repository can answer, fully or
 * in part, derived from the scan's signals. Each answer is one of the
 * question's fixed answers (ids "1" to "5"), with the evidence it rests on
 * and how certain it is:
 *
 * - `measured`: the signal is the answer, for example where the repository is hosted.
 * - `partial`: the signal points to an answer but does not prove it, for
 *   example contributor origin read from email domains. A partial answer is
 *   the lowest answer the evidence supports; only a declaration sets it higher.
 *
 * `maxAnswerId` is the highest answer the evidence does not contradict: a
 * declaration above it is shown as a contradiction. A question without a
 * usable signal gets no answer here; it stays unknown unless declared.
 */
import type { SovereigntySignals } from "./signals";
import { euForgeReason, hostOf, type HostInfo } from "./regions";
import { splitServiceHosts } from "./serviceHosts";

export interface Measurement {
  answerId: string;
  confidence: "measured" | "partial";
  evidence: string[];
  /** The highest answer the evidence does not contradict; the top answer when unset */
  maxAnswerId?: string;
}

type Derivation = (signals: SovereigntySignals) => Measurement | null;

function measured(answerId: string, evidence: string[], maxAnswerId?: string): Measurement {
  return { answerId, confidence: "measured", evidence, ...(maxAnswerId ? { maxAnswerId } : {}) };
}

function partial(answerId: string, evidence: string[], maxAnswerId?: string): Measurement {
  return { answerId, confidence: "partial", evidence, ...(maxAnswerId ? { maxAnswerId } : {}) };
}

function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

function hostText(host: HostInfo): string {
  if (host.operator) return `${host.host}: ${host.operator}`;
  if (host.region) return `${host.host}: ${host.region === "eu" ? "an EU/EEA" : "a non-EU"} country-code domain`;
  return `${host.host}: operator and location unknown`;
}

/** At least this many commits of known origin before the origin counts. */
export const MIN_ORIGIN_COMMITS = 20;

/** The share of commits of known origin that come from the EU/EEA, with its evidence; null with too few. */
export function euCommitShare(signals: SovereigntySignals): { share: number; evidence: string } | null {
  const origin = signals.contributors;
  if (!origin) return null;
  const known = origin.eu + origin.nonEu;
  if (known < MIN_ORIGIN_COMMITS) return null;
  const share = origin.eu / known;
  return {
    share,
    evidence: `${origin.eu} of ${known} commits of known origin come from the EU/EEA (${percent(share)}), read from country-code email domains${
      origin.fromProfiles ? ` and, for ${origin.fromProfiles} commits, from the location on the author's public profile` : ""
    }; ${origin.unknown} more are of unknown origin. A domain or a profile location is a signal, not proof. Sample: ${origin.scope}.`,
  };
}

function ownerEvidence(signals: SovereigntySignals): string | null {
  const owner = signals.owner;
  if (!owner?.region) return null;
  const where = owner.location ? ` (location "${owner.location}")` : "";
  return `Owner ${owner.name ?? ""}${where} is in ${owner.region === "eu" ? "the EU/EEA" : "a non-EU country"}, from ${owner.source}.`.replace("Owner  ", "The owner ");
}

/** Non-EU services the code depends on at run time: required cloud, AI and telemetry SDKs and hard-wired endpoints. */
function nonEuServices(signals: SovereigntySignals): string[] {
  const code = signals.code;
  if (!code) return [];
  return [
    ...code.cloudSdks.map((item) => `Cloud SDK: ${item}`),
    ...code.aiSdks.nonEu.map((item) => `AI service SDK: ${item}`),
    ...code.telemetrySdks.map((item) => `Telemetry SDK: ${item}`),
    ...splitServiceHosts(code).hardWired.map((item) => `Non-EU service host: ${item}`),
  ];
}

/** Non-EU services a user can choose to configure, as an information line; empty when there are none. */
function optionalIntegrationNote(signals: SovereigntySignals): string[] {
  const optional = signals.code ? splitServiceHosts(signals.code).optional : [];
  return optional.length > 0
    ? [`Optional integrations a user can configure (information, not a dependency): ${optional.join("; ")}.`]
    : [];
}

const isOpen = (signals: SovereigntySignals) => signals.openSourceLicence === true;

export const CSF_DERIVATIONS: Record<string, Derivation> = {
  // SOV-1 Strategic
  "SOV-1.1": (signals) => {
    const evidence = ownerEvidence(signals);
    if (!evidence) return null;
    return signals.owner?.region === "eu" ? partial("3", [evidence]) : partial("1", [evidence], "2");
  },
  "SOV-1.3": (signals) => {
    if (!isOpen(signals) || signals.publicIssueTracker !== true) return null;
    const governance = signals.code?.governanceFiles ?? [];
    const evidence = ["Open source with a public issue tracker: anyone can ask for changes."];
    if (governance.length > 0 && signals.owner?.region === "eu") {
      return partial("3", [...evidence, `Governance files: ${governance.join(", ")}; the owner is in the EU/EEA.`]);
    }
    return partial("2", evidence);
  },
  "SOV-1.6": (signals) => {
    const mentions = [...(signals.code?.euFunding ?? []), ...signals.fundedBy.filter((name) => /europe|eu\b|horizon|nlnet|ngi/i.test(name))];
    return mentions.length > 0 ? partial("3", [`EU programmes or funders named: ${[...new Set(mentions)].join(", ")}.`]) : null;
  },
  "SOV-1.8": (signals) => {
    if (!isOpen(signals)) return null;
    const lockIn = [...signals.proprietaryDependencies.map((name) => `Proprietary dependency: ${name}`), ...(signals.code?.cloudSdks ?? []).map((item) => `Cloud SDK: ${item}`)];
    if (lockIn.length > 0) return partial("3", ["Open source licence, but it depends on single vendors.", ...lockIn], "4");
    const hostable = signals.selfHostable.length > 0 ? ` and can be run from ${signals.selfHostable.join(", ")}` : "";
    return partial("4", [`Open source licence${hostable}: another supplier or the customer can take it over.`]);
  },
  // SOV-2 Legal & Jurisdictional
  "SOV-2.3": (signals) => {
    const hosts = signals.code ? splitServiceHosts(signals.code).hardWired : [];
    const sdks = [...(signals.code?.telemetrySdks ?? []), ...(signals.code?.aiSdks.nonEu ?? [])];
    if (hosts.length + sdks.length === 0) return null;
    return partial("2", [
      "The code sends data to services run from outside the EU, a technical channel non-EU authorities could use.",
      ...hosts.map((host) => `Host: ${host}`),
      ...sdks.map((sdk) => `SDK: ${sdk}`),
    ], "4");
  },
  "SOV-2.4": (signals) =>
    (signals.code?.exportControlNotices.length ?? 0) > 0
      ? partial("2", [`Export control notice in ${signals.code!.exportControlNotices.join(", ")}.`], "4")
      : null,
  "SOV-2.5": (signals) => {
    const origin = euCommitShare(signals);
    if (!origin) return null;
    const answer = origin.share >= 0.6 ? "4" : origin.share >= 0.4 ? "3" : origin.share >= 0.05 ? "2" : "1";
    const max = origin.share >= 0.95 ? undefined : origin.share >= 0.6 ? "4" : String(Number(answer) + 1);
    return partial(answer, [origin.evidence], max);
  },
  "SOV-2.6": (signals) => {
    const holder = signals.copyrightOwner;
    if (!holder?.region) return null;
    const evidence = `Copyright owner ${holder.name}: ${holder.region === "eu" ? "EU/EEA" : "non-EU"}, from ${holder.source}.`;
    return holder.region === "eu" ? partial("4", [evidence]) : partial("1", [evidence], "3");
  },
  // SOV-3 Data & AI
  "SOV-3.1": (signals) => {
    const code = signals.code;
    if (!code) return null;
    if (code.keyManagement.length > 0) {
      return partial("4", [`Key management or encryption libraries: ${code.keyManagement.join(", ")}. Whoever runs it holds the keys.`]);
    }
    const kms = code.cloudSdks.filter((item) => /kms|key-?vault|secret/i.test(item));
    return kms.length > 0 ? partial("3", [`Keys kept in a cloud provider's key service: ${kms.join(", ")}.`], "3") : null;
  },
  "SOV-3.2": (signals) => {
    const audit = signals.code?.auditLogging ?? [];
    return audit.length > 0 ? partial("3", [`Audit logging: ${audit.join(", ")}.`]) : null;
  },
  "SOV-3.3": (signals) => {
    const erasure = signals.code?.erasure ?? [];
    if (erasure.length === 0) return null;
    const audit = signals.code?.auditLogging ?? [];
    return audit.length > 0
      ? partial("4", [`Erasure features: ${erasure.join(", ")}.`, `Audit logging: ${audit.join(", ")}.`])
      : partial("2", [`Erasure features: ${erasure.join(", ")}.`]);
  },
  "SOV-3.5": (signals) => {
    const ai = signals.code?.aiSdks;
    if (!ai || ai.nonEu.length + ai.open.length + ai.eu.length === 0) return null;
    if (ai.nonEu.length > 0) return partial("2", [`Non-EU AI service SDKs: ${ai.nonEu.join(", ")}.`], "3");
    if (ai.eu.length > 0) return partial("4", [`EU AI service SDKs: ${ai.eu.join(", ")}.`]);
    return partial("3", [`Open or local model runtimes: ${ai.open.join(", ")}.`]);
  },
  // SOV-4 Operational
  "SOV-4.1": (signals) => {
    const lockIn = (signals.code?.cloudSdks ?? []).filter((item) => /dynamo|firestore|firebase|cognito|cosmos|bigquery|amplify/i.test(item));
    if (lockIn.length > 0) return measured("2", [`Data in a single cloud vendor's proprietary service: ${lockIn.join(", ")}.`], "2");
    if (signals.openApiDocuments.length > 0) {
      return measured("3", [`Documented API for data export: ${signals.openApiDocuments.slice(0, 3).join(", ")}.`]);
    }
    if (signals.standards.length > 0) return partial("3", [`Open standards it supports: ${signals.standards.join(", ")}.`]);
    return null;
  },
  "SOV-4.2": (signals) => {
    const services = nonEuServices(signals);
    if (services.length > 0) {
      return partial("2", ["Running it relies on services run from outside the EU.", ...services, ...optionalIntegrationNote(signals)], "4");
    }
    if (!isOpen(signals) || signals.selfHostable.length === 0 || !signals.code) return null;
    return partial("3", [
      `Open source and self-hostable (${signals.selfHostable.join(", ")}) without non-EU services in the code: EU teams can run it.`,
      ...optionalIntegrationNote(signals),
    ]);
  },
  "SOV-4.3": (signals) => {
    const origin = euCommitShare(signals);
    if (!origin) return null;
    const answer = origin.share >= 0.6 ? "3" : origin.share >= 0.4 ? "2" : "1";
    return partial(answer, [origin.evidence], origin.share >= 0.6 ? undefined : "3");
  },
  "SOV-4.5": (signals) => {
    const repository = signals.repositoryHost;
    const docs = signals.documentationHosts;
    const evidence = [`Repository: ${hostText(repository)}`, ...docs.map((host) => `Documentation: ${hostText(host)}`)];
    const found = (signals.code?.euMirrors ?? []).filter((url) => euForgeReason(hostOf(url)));
    const declared = signals.declaredMirrors.filter((url) => !found.includes(url));
    const mirrorText = (url: string) => `${url} (${euForgeReason(hostOf(url))})`;
    const mirrors = [
      ...(found.length > 0 ? [`Public mirror on an EU forge, linked from the README or publiccode.yml: ${found.map(mirrorText).join("; ")}`] : []),
      ...(declared.length > 0 ? [`Public mirror on an EU forge, named in declarations.yml: ${declared.map(mirrorText).join("; ")}`] : []),
    ];
    if (repository.region === "non-eu") {
      if (mirrors.length > 0) {
        return measured("2", [...evidence, ...mirrors, "The primary host is outside the EU; the EU mirror keeps the code available in the EU."], "2");
      }
      return measured("1", evidence, "1");
    }
    if (repository.region === "eu") {
      const docsOutside = docs.some((host) => host.region === "non-eu");
      if (docsOutside) return measured("3", evidence, "3");
      return repository.known ? measured("4", evidence) : partial("4", evidence);
    }
    return null;
  },
  // SOV-5 Supply Chain
  "SOV-5.4": (signals) => {
    if (signals.openSourceLicence === null) return null;
    const origin = euCommitShare(signals);
    const owner = ownerEvidence(signals);
    const evidence = [isOpen(signals) ? "Open source: its development is public." : "The source is public.", ...(origin ? [origin.evidence] : []), ...(owner ? [owner] : [])];
    if (!origin) return partial("2", evidence);
    if (origin.share >= 0.8 && signals.owner?.region === "eu") return partial("4", evidence);
    if (origin.share >= 0.5) return partial("3", evidence);
    return partial("2", evidence, "3");
  },
  "SOV-5.5": (signals) => {
    const code = signals.code;
    if (!code) return null;
    const ci = code.ciSystems;
    const registries = signals.imageRegistries;
    const outsideHosts = [signals.repositoryHost, ...registries].filter((host) => host.region === "non-eu");
    const nonEuCi = ci.some((name) => ["GitHub Actions", "Azure Pipelines", "CircleCI", "Bitbucket Pipelines"].includes(name)) && !code.selfHostedRunners;
    const evidence = [
      `Repository and releases: ${hostText(signals.repositoryHost)}`,
      ...registries.map((host) => `Images: ${hostText(host)}`),
      ...(ci.length > 0 ? [`CI: ${ci.join(", ")}${code.selfHostedRunners ? " (some jobs on self-hosted runners)" : ""}`] : []),
      ...(code.releaseSigning.length > 0 ? [`Release signing in ${code.releaseSigning.join(", ")}`] : []),
      ...(code.provenance.length > 0 ? [`Build provenance in ${code.provenance.join(", ")}`] : []),
    ];
    const ownerInEu = signals.owner?.region === "eu";
    if (outsideHosts.length > 0 || nonEuCi) {
      return ownerInEu ? partial("2", evidence, "2") : partial("1", [...evidence, ...(signals.owner?.region ? [] : ["The owner's location is unknown."])], "2");
    }
    if (!ownerInEu) return null;
    return partial("4", evidence);
  },
  "SOV-5.6": (signals) => {
    if (!signals.code) return null;
    const services = nonEuServices(signals);
    const documented = signals.proprietaryDependencies;
    const note = optionalIntegrationNote(signals);
    if (services.length > 0 || documented.length > 0) {
      const evidence = [...documented.map((name) => `Declared proprietary dependency: ${name}`), ...services, ...note];
      return measured(documented.length > 0 ? "3" : "2", evidence, "3");
    }
    const outside = [signals.repositoryHost, ...signals.imageRegistries].filter((host) => host.region === "non-eu");
    if (outside.length > 0) {
      return measured("4", ["No non-EU services in the code.", ...outside.map((host) => `Distribution: ${hostText(host)}`), ...note], "4");
    }
    return partial("4", ["No non-EU services in the code or its distribution; the dependencies were not traced to their suppliers.", ...note]);
  },
  "SOV-5.7": (signals) => {
    const lockfiles = signals.code?.lockfiles ?? [];
    if (!signals.code) return null;
    if (signals.sbom && lockfiles.length > 0) return measured("4", ["SBOM published.", `Lock files: ${lockfiles.slice(0, 3).join(", ")}`]);
    if (lockfiles.length > 0) return measured("3", [`Lock files: ${lockfiles.slice(0, 3).join(", ")}; no SBOM.`]);
    if (signals.sbom) return measured("3", ["SBOM published; no lock files."]);
    return measured("2", ["No SBOM and no lock files: the supply chain cannot be traced from the repository."], "3");
  },
  // SOV-6 Technology
  "SOV-6.1": (signals) => {
    if (signals.openApiDocuments.length === 0) {
      return signals.standards.length > 0 ? partial("3", [`Standards it implements: ${signals.standards.join(", ")}.`]) : null;
    }
    const evidence = [`OpenAPI documents: ${signals.openApiDocuments.slice(0, 3).join(", ")}.`];
    if (signals.apiDesignRating !== null) evidence.push(`API Design Rules rating ${signals.apiDesignRating.toFixed(1)}.`);
    if (signals.standards.length > 0) evidence.push(`Standards it implements: ${signals.standards.join(", ")}.`);
    const standardsBased = (signals.apiDesignRating ?? 0) >= 3.5 && signals.standards.length > 0;
    return measured(standardsBased ? "4" : "3", evidence);
  },
  "SOV-6.2": (signals) =>
    signals.standards.length > 0
      ? partial("3", [`Open standards it declares or implements: ${signals.standards.join(", ")}.`])
      : null,
  "SOV-6.3": (signals) => {
    if (signals.openSourceLicence === null) return null;
    if (!isOpen(signals)) return measured("2", ["The source is public but without an OSI-approved licence."], "2");
    const licence = `OSI-approved licence${signals.licenceName ? ` (${signals.licenceName})` : ""}.`;
    const origin = euCommitShare(signals);
    if (origin && origin.share >= 0.5) return partial("4", [licence, origin.evidence]);
    return measured("3", [licence, ...(origin ? [origin.evidence] : [])], origin ? "4" : undefined);
  },
  "SOV-6.4": (signals) => {
    if (signals.openSourceLicence === null) return null;
    const evidence = ["The source code is public."];
    if (signals.documentation) evidence.push("Documentation found.");
    if (signals.architectureRecords) evidence.push("Architecture decision records found.");
    if (signals.code?.lockfiles.length) evidence.push("Dependencies listed in lock files.");
    if (isOpen(signals) && signals.contributing) return measured("5", [...evidence, "A contributing guide invites changes from users."]);
    if (signals.documentation && signals.architectureRecords) return measured("4", evidence);
    return measured("3", evidence);
  },
  // SOV-7 Security & Compliance
  "SOV-7.2": (signals) => {
    const dpia = signals.code?.dpiaDocuments ?? [];
    const privacy = signals.code?.privacyDocuments ?? [];
    if (dpia.length > 0) return partial("3", [`DPIA: ${dpia.join(", ")}`, ...privacy.map((file) => `Privacy: ${file}`)]);
    if (privacy.length > 0) return partial("2", privacy.map((file) => `Privacy: ${file}`));
    return null;
  },
  "SOV-7.4": (signals) => {
    const open = signals.code?.openTelemetry ?? [];
    return open.length > 0 ? partial("3", [`Logs and metrics in open formats: ${open.join(", ")}.`]) : null;
  },
  "SOV-7.5": (signals) => {
    if (!signals.code && !signals.securityPolicy) return null;
    if (!signals.securityPolicy) return measured("1", ["No security policy: there is no reporting workflow."], "1");
    const extra = [
      ...(signals.code?.securityTimelines ? ["The security policy names response or fix times."] : []),
      ...(signals.code?.securityTxt.length ? [`security.txt: ${signals.code.securityTxt.join(", ")}`] : []),
    ];
    return extra.length > 0
      ? partial("3", ["Security policy found.", ...extra])
      : measured("2", ["Security policy found, without response or fix times."]);
  },
  "SOV-7.6": (signals) => {
    if (signals.openSourceLicence === null) return null;
    if (!isOpen(signals)) return partial("2", ["Without an open source licence the customer cannot patch it independently."], "2");
    const evidence = ["Open source: the customer can change and build it."];
    if (signals.releasesInYear !== null) evidence.push(`${signals.releasesInYear} releases in the last 12 months.`);
    if (signals.buildFiles && signals.tests) return measured("5", [...evidence, "Build files and tests let the customer check a patch before applying it."]);
    return measured("4", evidence);
  },
  "SOV-7.7": (signals) =>
    isOpen(signals)
      ? measured("5", ["Open source in a public repository: any independent party can audit the code."])
      : null,
};

/** The measured answers of a scan, by question id. */
export function measureCsf(signals: SovereigntySignals): Record<string, Measurement> {
  return Object.fromEntries(
    Object.entries(CSF_DERIVATIONS).flatMap(([id, derive]) => {
      const measurement = derive(signals);
      return measurement ? [[id, measurement]] : [];
    })
  );
}
