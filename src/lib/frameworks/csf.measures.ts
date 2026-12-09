/**
 * What the checker looks at for every CSF question it measures or has a
 * signal for, in one line each. The derivations in src/lib/sovereignty/measure.ts
 * are the source; keep this in step when one changes.
 */
export const CSF_MEASURES: Record<string, string> = {
  "SOV-1.1": "Where the repository owner is based, from its public profile or the organisation in publiccode.yml.",
  "SOV-1.3": "An open source licence with a public issue tracker, plus governance files and an owner in the EU/EEA.",
  "SOV-1.6": "EU programmes or funders named in the repository or in fundedBy of publiccode.yml.",
  "SOV-1.8": "An open source licence and self-hosting options, against proprietary dependencies and cloud SDKs that tie it to one vendor.",
  "SOV-2.3": "Hard-wired non-EU service hosts, telemetry SDKs and non-EU AI SDKs in the code.",
  "SOV-2.4": "Export control notices in the repository.",
  "SOV-2.5": "The share of commits from the EU/EEA, read from email domains and public profile locations.",
  "SOV-2.6": "Where the copyright holder is based, from publiccode.yml and the owner or contractor.",
  "SOV-3.1": "Key management and encryption libraries, or keys kept in a cloud provider's key service.",
  "SOV-3.2": "Audit logging in the code.",
  "SOV-3.3": "Erasure features in the code, and audit logging that records them.",
  "SOV-3.5": "AI service SDKs in the dependencies: non-EU, EU, or open models run locally.",
  "SOV-4.1": "A documented API (OpenAPI) to export data, the open standards it supports, and data kept in one cloud vendor's proprietary service.",
  "SOV-4.2": "Non-EU cloud, AI and telemetry services in the code, and whether it is open source and self-hostable.",
  "SOV-4.3": "The share of commits from the EU/EEA, as a signal for the skills available in the EU.",
  "SOV-4.5": "Where the repository and the documentation are hosted, including a public mirror on an EU forge.",
  "SOV-5.4": "Contributor origin from email domains and profile locations, and where the owner is based.",
  "SOV-5.5": "Where the repository, releases and container images are hosted, the CI system, release signing and build provenance.",
  "SOV-5.6": "Non-EU services the code needs at run time, and proprietary dependencies in publiccode.yml.",
  "SOV-5.7": "A published SBOM and dependency lock files.",
  "SOV-6.1": "OpenAPI documents, their API Design Rules rating and the standards it implements.",
  "SOV-6.2": "Open standards it declares in publiccode.yml or implements.",
  "SOV-6.3": "The licence, OSI-approved or not, and the share of commits from the EU/EEA.",
  "SOV-6.4": "Public source code, documentation, architecture decision records, lock files and a contributing guide.",
  "SOV-7.2": "A DPIA and privacy documents in the repository.",
  "SOV-7.4": "Logs and metrics in open formats, such as OpenTelemetry.",
  "SOV-7.5": "A security policy (SECURITY.md), response or fix times in it, and a security.txt.",
  "SOV-7.6": "An open source licence, releases in the last 12 months, build files and tests.",
  "SOV-7.7": "An open source licence in a public repository, so any independent party can audit the code.",
};
