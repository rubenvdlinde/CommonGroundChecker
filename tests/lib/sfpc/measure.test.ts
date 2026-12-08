import { describe, expect, it } from "vitest";
import { measureSfpc, medianHours, sfpcSignals, type SfpcContext } from "@/lib/sfpc/measure";
import { collectRepoSignals, readability } from "@/lib/sfpc/repoSignals";
import type { CheckResult, PublicCodeData } from "@/lib/types";

const README = `# Zaakregister

## About

The register keeps every case of a municipality. It is open source and you can run it yourself.

## Installation

Run docker compose up.

## Usage

Open the app and create a case.

Report bugs in the [issue tracker](https://github.com/example/zaakregister/issues) and send
[pull requests](https://github.com/example/zaakregister/pulls). Join us on [Matrix](https://matrix.to/#/#zaak:matrix.org).
`;

const CONTRIBUTING = `# Contributing

Keep pull requests small: one issue per pull request. Write clear commit messages.
We follow the PSR-12 coding standard. We use Semantic Versioning.
`;

const SECURITY = "Report vulnerabilities to security@example.org. Do not open a public issue.";

const WORKFLOW = `jobs:
  lint:
    steps:
      - run: composer cs:check
      - run: npx markdownlint '**/*.md'
`;

const TREE = [
  "README.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "GOVERNANCE.md",
  "phpcs.xml",
  ".github/workflows/ci.yml",
  ".github/ISSUE_TEMPLATE/bug.md",
  "docker-compose.yml",
  "l10n/nl.json",
  ".env.example",
  "docs/architecture.md",
];

const repo = collectRepoSignals(TREE, {
  "README.md": README,
  "CONTRIBUTING.md": CONTRIBUTING,
  "SECURITY.md": SECURITY,
  ".github/workflows/ci.yml": WORKFLOW,
  "phpcs.xml": '<ruleset><rule ref="Squiz.Commenting.FunctionComment"/></ruleset>',
});

function publiccode(overrides: Partial<PublicCodeData> = {}): PublicCodeData {
  return {
    publiccodeYmlVersion: "0.4",
    name: "Zaakregister",
    applicationSuite: null,
    url: "https://github.com/example/zaakregister",
    landingURL: "https://zaakregister.example.org",
    isBasedOn: [],
    softwareVersion: "1.2.0",
    releaseDate: null,
    logo: null,
    platforms: [],
    categories: [],
    usedBy: ["Gemeente A", "Gemeente B"],
    roadmap: "https://example.org/roadmap",
    developmentStatus: "stable",
    softwareType: "standalone/web",
    supports: ["zgw-apis"],
    intendedAudience: { countries: [], unsupportedCountries: [], scope: [] },
    descriptions: [
      { language: "en", shortDescription: "Keeps the cases of a municipality", longDescription: null, features: ["cases"], documentation: null, apiDocumentation: null } as never,
    ],
    legal: { license: "EUPL-1.2", mainCopyrightOwner: null, repoOwner: null, authorsFile: null },
    maintenance: { type: "internal", contractors: [], contacts: [] },
    localisation: { localisationReady: true, availableLanguages: ["en", "nl"] },
    dependsOn: { open: [], proprietary: [], hardware: [] },
    organisation: null,
    fundedBy: [],
    ...overrides,
  };
}

function results(data: PublicCodeData): CheckResult[] {
  return [
    { id: "publiccode", title: "publiccode.yml", description: "", status: "pass", message: "Valid.", publiccode: data },
    { id: "contributing", title: "Contributing", description: "", status: "pass", message: "Found." },
    { id: "security", title: "Security", description: "", status: "pass", message: "Found." },
    { id: "semver", title: "Semantic versioning", description: "", status: "pass", message: 'Version "1.2.0" follows semantic versioning.' },
    { id: "changelog", title: "Changelog", description: "", status: "warn", message: "No changelog." },
    { id: "spdxheaders", title: "SPDX headers", description: "", status: "warn", message: "70% of files.", rating: 2.9 },
    {
      id: "projecthealth",
      title: "Project health",
      description: "",
      status: "info",
      message: "",
      metrics: [
        { id: "contributor-absence-factor", name: "", referenceUrl: "", value: "1", explanation: "" },
        { id: "time-to-first-response", name: "", referenceUrl: "", value: "median 30.0 hours", explanation: "" },
      ],
    },
  ];
}

const context: SfpcContext = { forgeHost: "github.com", hasIssues: true, description: null, code: null, repo };

describe("repository signals", () => {
  it("reads style, CI, guidance, governance and documentation signals from the files", () => {
    expect(repo.styleConfigs).toEqual(["phpcs.xml (PHP_CodeSniffer)"]);
    expect(repo.styleInCi).toEqual([".github/workflows/ci.yml (PHP_CodeSniffer)", ".github/workflows/ci.yml (markdownlint)"]);
    expect(repo.docsInCi).toEqual([".github/workflows/ci.yml (Markdown lint)"]);
    expect(repo.commentRules).toEqual(["phpcs.xml (comment rules)"]);
    expect(repo.governance).toEqual(["GOVERNANCE.md"]);
    expect(repo.issueTemplates).toEqual([".github/ISSUE_TEMPLATE/bug.md"]);
    expect([repo.linksToIssues, repo.linksToChanges]).toEqual([true, true]);
    expect(repo.channels).toEqual(["Matrix"]);
    expect(repo.securityPrivateChannel).toEqual(["SECURITY.md (email address)"]);
    expect(repo.installDocs).toEqual(["README.md: Installation"]);
    expect(repo.exampleDocs).toEqual(["README.md: Usage"]);
    expect(repo.objectiveDocs).toEqual(["README.md: About"]);
    expect(repo.architectureDocs).toEqual(["docs/architecture.md"]);
    expect([repo.commitGuidance, repo.singleIssueGuidance]).toEqual([true, true]);
    expect(repo.styleGuideMentions).toEqual(["CONTRIBUTING.md"]);
    expect(repo.versioningMethod).toEqual(["CONTRIBUTING.md"]);
    expect(repo.translations).toEqual(["l10n/"]);
    expect(repo.cla).toEqual({ files: [], assignsCopyright: false });
  });

  it("finds a contributor licence agreement that assigns copyright", () => {
    const signals = collectRepoSignals(["CLA.md"], { "CLA.md": "You hereby assign all right, title and interest." });
    expect(signals.cla).toEqual({ files: ["CLA.md"], assignsCopyright: true });
  });

  it("gives a readability grade only for enough English sentences", () => {
    const simple = Array.from({ length: 12 }, () => "You can run the app on your own server. It is free to use.").join(" ");
    const result = readability(simple);
    expect(result.english).toBe(true);
    expect(result.grade).not.toBeNull();
    expect(result.grade!).toBeLessThan(6);
    expect(readability("Kort.").grade).toBeNull();
    expect(readability("De gemeente beheert de zaken in het register en de burger ziet zijn eigen zaken in het portaal van de gemeente. ".repeat(12)).english).toBe(false);
  });

  it("reads a median duration in hours", () => {
    expect(medianHours("median 30.0 hours")).toBe(30);
    expect(medianHours("median 2.5 days")).toBe(60);
    expect(medianHours("no response")).toBeNull();
  });
});

describe("measureSfpc", () => {
  const answers = measureSfpc(sfpcSignals(results(publiccode()), context));
  const answer = (id: string) => [answers[id]?.answerId, answers[id]?.confidence];

  it("derives the requirements the repository and the other criteria answer", () => {
    expect(answer("welcome-contributors.1")).toEqual(["met", "measured"]);
    expect(answer("welcome-contributors.3")).toEqual(["met", "measured"]);
    expect(answer("welcome-contributors.6")).toEqual(["met", "measured"]);
    expect(answer("make-contributing-easy.2")).toEqual(["met", "measured"]);
    expect(answer("make-contributing-easy.3")).toEqual(["met", "partial"]);
    expect(answer("make-contributing-easy.4")).toEqual(["met", "measured"]);
    expect(answer("use-a-coherent-style.1")).toEqual(["met", "measured"]);
    expect(answer("use-a-coherent-style.2")).toEqual(["met", "measured"]);
    expect(answer("document-the-code.8")).toEqual(["met", "measured"]);
    expect(answer("make-the-codebase-reusable-and-portable.3")).toEqual(["met", "measured"]);
    expect(answer("make-the-codebase-reusable-and-portable.7")).toEqual(["met", "measured"]);
    expect(answer("document-codebase-maturity.2")).toEqual(["met", "measured"]);
    expect(answer("document-codebase-maturity.4")).toEqual(["partly", "measured"]);
    expect(answer("publish-with-an-open-license.5")).toEqual(["partly", "measured"]);
    expect(answer("use-continuous-integration.4")).toEqual(["partly", "measured"]);
    expect(answer("require-review-of-contributions.8")).toEqual(["met", "partial"]);
  });

  it("marks plain language as a readability signal only", () => {
    const grade = repo.readmeGrade;
    if (grade !== null) expect(answers["use-plain-english.7"].confidence).toBe("partial");
    expect(answers["use-plain-english.2"]).toMatchObject({ answerId: "met", confidence: "partial" });
  });

  it("answers nothing it has no signal for, and nothing that is for the supplier alone", () => {
    expect(answers["bundle-policy-and-source-code.1"]).toBeUndefined();
    expect(answers["require-review-of-contributions.1"]).toBeUndefined();
    expect(answers["maintain-version-control.2"]).toBeUndefined();
  });

  it("finds a proprietary dependency and a switched-off issue tracker", () => {
    const other = measureSfpc(
      sfpcSignals(results(publiccode({ dependsOn: { open: [], proprietary: [{ name: "Oracle" } as never], hardware: [] } })), {
        ...context,
        hasIssues: false,
      })
    );
    expect(other["make-the-codebase-reusable-and-portable.2"]).toMatchObject({ answerId: "not-met", confidence: "measured" });
    expect(other["make-contributing-easy.1"]).toMatchObject({ answerId: "not-met", confidence: "partial" });
  });

  it("reads the Scorecard checks of an older result from its evidence lines", () => {
    const older: CheckResult = {
      id: "openssfscorecard",
      title: "OpenSSF Scorecard",
      description: "",
      status: "warn",
      message: "",
      evidence: ["Score: 5 / 10", "Code-Review: 2 / 10 - found 3 unreviewed changesets out of 30"],
    };
    const other = measureSfpc(sfpcSignals([older], context));
    expect(other["require-review-of-contributions.1"]).toMatchObject({ answerId: "not-met", confidence: "measured" });
  });
});
