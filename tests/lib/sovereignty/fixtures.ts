import type { CodeSignals } from "@/lib/sovereignty/codeSignals";
import type { SovereigntySignals } from "@/lib/sovereignty/signals";
import { hostInfo } from "@/lib/sovereignty/regions";

export function codeSignals(overrides: Partial<CodeSignals> = {}): CodeSignals {
  return {
    manifests: ["package.json"],
    lockfiles: ["package-lock.json"],
    cloudSdks: [],
    aiSdks: { nonEu: [], open: [], eu: [] },
    telemetrySdks: [],
    telemetryHosts: [],
    keyManagement: [],
    auditLogging: [],
    erasure: [],
    openTelemetry: [],
    ciSystems: ["GitHub Actions"],
    selfHostedRunners: false,
    releaseSigning: [],
    provenance: [],
    governanceFiles: [],
    privacyDocuments: [],
    dpiaDocuments: [],
    securityTxt: [],
    securityTimelines: false,
    exportControlNotices: [],
    euFunding: [],
    euMirrors: [],
    ...overrides,
  };
}

/** An open source component on GitHub, owned in the Netherlands, mostly built by EU contributors. */
export function signals(overrides: Partial<SovereigntySignals> = {}): SovereigntySignals {
  return {
    code: codeSignals(),
    repositoryHost: hostInfo("github.com"),
    documentationHosts: [],
    imageRegistries: [hostInfo("ghcr.io")],
    openSourceLicence: true,
    licenceName: "EUPL-1.2",
    publicIssueTracker: true,
    owner: { name: "Conduction", location: "Amsterdam, the Netherlands", region: "eu", source: "the owning organisation's public profile" },
    copyrightOwner: { name: "Conduction B.V.", region: "eu", source: "the copyright owner is the owner" },
    contributors: { eu: 90, nonEu: 10, unknown: 20, scope: "the commits of the last 12 months", owner: null },
    proprietaryDependencies: [],
    fundedBy: [],
    selfHostable: ["Docker", "Helm chart"],
    openApiDocuments: ["openapi.yaml"],
    apiDesignRating: 4.2,
    standards: ["ZGW Zaken API"],
    documentation: true,
    architectureRecords: true,
    contributing: true,
    securityPolicy: true,
    sbom: true,
    tests: true,
    buildFiles: true,
    releasesInYear: 12,
    declaredMirrors: [],
    ...overrides,
  };
}
