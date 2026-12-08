import { describe, expect, it } from "vitest";
import {
  codeSignalFiles,
  collectCodeSignals,
  dependencyNames,
  hostsFromGrep,
  isOptionalIntegrationFile,
  optionalDependencyNames,
  splitServiceHosts,
} from "@/lib/sovereignty/codeSignals";
import { CSF_DERIVATIONS } from "@/lib/sovereignty/measure";
import { codeSignals, signals as sovereigntySignals } from "./fixtures";

const TREE = [
  "package.json",
  "package-lock.json",
  "composer.json",
  "requirements.txt",
  "requirements-dev.txt",
  "node_modules/aws-sdk/package.json",
  "tests/fixtures/package.json",
  ".github/workflows/release.yml",
  ".github/workflows/ci.yml",
  "README.md",
  "SECURITY.md",
  "GOVERNANCE.md",
  "docs/privacy-statement.md",
  "docs/dpia.md",
  ".well-known/security.txt",
  "lib/Service/AuditTrailService.php",
  "lib/Service/GdprEraseService.php",
  "docs/static/screenshots/audit-trail.png",
  "src/analytics.js",
];

const FILES: Record<string, string> = {
  "package.json": JSON.stringify({
    dependencies: { "@aws-sdk/client-dynamodb": "^3", "@sentry/browser": "^8", "@opentelemetry/api": "^1" },
    devDependencies: { openai: "^4" },
  }),
  "composer.json": JSON.stringify({ require: { "openai-php/client": "^0.10", "paragonie/halite": "^5" } }),
  "requirements.txt": "mistralai==1.0.0\n# comment\nrequests>=2\n",
  "requirements-dev.txt": "boto3==1.0\n",
  ".github/workflows/release.yml": "jobs:\n  sign:\n    runs-on: ubuntu-latest\n    steps:\n      - run: cosign sign $IMAGE\n      - uses: actions/attest-build-provenance@v1\n",
  ".github/workflows/ci.yml": "jobs:\n  test:\n    runs-on: [self-hosted, linux]\n",
  "README.md": "Funded by NLnet through Next Generation Internet. Mirror: https://codeberg.org/example/app.",
  "SECURITY.md": "We answer within 5 working days.",
  "src/analytics.js": "fetch('https://www.google-analytics.com/collect')",
};

describe("code signals", () => {
  it("reads manifests, CI files, the README and the security policy, not vendored or test copies", () => {
    const files = codeSignalFiles(TREE);
    expect(files).toEqual(expect.arrayContaining(["package.json", "composer.json", ".github/workflows/ci.yml", "README.md", "SECURITY.md"]));
    expect(files).not.toContain("node_modules/aws-sdk/package.json");
    expect(files).not.toContain("tests/fixtures/package.json");
  });

  it("names runtime dependencies only", () => {
    expect(dependencyNames("package.json", FILES["package.json"])).not.toContain("openai");
    expect(dependencyNames("requirements.txt", FILES["requirements.txt"])).toEqual(["mistralai", "requests"]);
    expect(dependencyNames("requirements-dev.txt", FILES["requirements-dev.txt"])).toEqual([]);
    expect(dependencyNames("go.mod", "require (\n\tgithub.com/aws/aws-sdk-go-v2 v1.2.0\n)")).toEqual(["github.com/aws/aws-sdk-go-v2"]);
  });

  it("finds cloud, AI and telemetry dependencies, hosts, signing and policy documents", () => {
    const signals = collectCodeSignals(TREE, FILES, ["fonts.googleapis.com in src/app.css"]);
    expect(signals.cloudSdks).toEqual(["@aws-sdk/client-dynamodb (package.json)"]);
    expect(signals.aiSdks).toEqual({ nonEu: ["openai-php/client (composer.json)"], open: [], eu: ["mistralai (requirements.txt)"] });
    expect(signals.telemetrySdks).toEqual(["@sentry/browser (package.json)"]);
    expect(signals.telemetryHosts).toEqual(["fonts.googleapis.com in src/app.css", "www.google-analytics.com in src/analytics.js"]);
    expect(signals.keyManagement).toEqual(["paragonie/halite (composer.json)"]);
    expect(signals.openTelemetry).toEqual(["@opentelemetry/api (package.json)"]);
    expect(signals.auditLogging).toEqual(["lib/Service/AuditTrailService.php"]);
    expect(signals.erasure).toEqual(["lib/Service/GdprEraseService.php"]);
    expect(signals.ciSystems).toEqual(["GitHub Actions"]);
    expect(signals.selfHostedRunners).toBe(true);
    expect(signals.releaseSigning).toEqual([".github/workflows/release.yml"]);
    expect(signals.provenance).toEqual([".github/workflows/release.yml"]);
    expect(signals.governanceFiles).toEqual(["GOVERNANCE.md"]);
    expect(signals.privacyDocuments).toEqual(["docs/privacy-statement.md"]);
    expect(signals.dpiaDocuments).toEqual(["docs/dpia.md"]);
    expect(signals.securityTxt).toEqual([".well-known/security.txt"]);
    expect(signals.securityTimelines).toBe(true);
    expect(signals.euFunding).toEqual(["nlnet", "next generation internet"]);
    expect(signals.euMirrors).toEqual(["https://codeberg.org/example/app"]);
    expect(signals.lockfiles).toEqual(["package-lock.json"]);
  });

  it("reads hosts from git grep output, skipping vendored and test files", () => {
    const output = [
      "src/a.js:sentry.io",
      "src/a.js:o123.ingest.sentry.io",
      "vendor/x/y.php:api.openai.com",
      "tests/a.test.js:sentry.io",
      "docs/src/css/custom.css:fonts.googleapis.com",
      "openspec/specs/x/spec.md:api.anthropic.com",
    ].join("\n");
    expect(hostsFromGrep(output).sort()).toEqual(["o123.ingest.sentry.io in src/a.js", "sentry.io in src/a.js"]);
  });

  it("tells optional, user-configured integrations from hard-wired endpoints and required SDKs", () => {
    expect(isOptionalIntegrationFile("lib/Settings/credential-providers.json")).toBe(true);
    expect(isOptionalIntegrationFile(".env.example")).toBe(true);
    expect(isOptionalIntegrationFile("config/app.env.sample")).toBe(true);
    expect(isOptionalIntegrationFile("src/providers/OpenAi.ts")).toBe(true);
    expect(isOptionalIntegrationFile("src/analytics.js")).toBe(false);
    expect(isOptionalIntegrationFile("public/index.html")).toBe(false);

    const manifest = JSON.stringify({
      dependencies: { react: "^18" },
      optionalDependencies: { openai: "^4" },
      peerDependencies: { "@anthropic-ai/sdk": "^0.30", vue: "^3" },
      peerDependenciesMeta: { "@anthropic-ai/sdk": { optional: true } },
    });
    expect(dependencyNames("package.json", manifest)).toEqual(["react", "vue"]);
    expect(optionalDependencyNames("package.json", manifest)).toEqual(["openai", "@anthropic-ai/sdk"]);
    expect(optionalDependencyNames("composer.json", JSON.stringify({ suggest: { "openai-php/client": "For AI features" } }))).toEqual([
      "openai-php/client",
    ]);

    const tree = ["package.json", "lib/Settings/credential-providers.json", "src/analytics.js"];
    const signals = collectCodeSignals(
      tree,
      {
        "package.json": manifest,
        "lib/Settings/credential-providers.json": JSON.stringify({ openai: { url: "https://api.openai.com/v1" } }),
        "src/analytics.js": "fetch('https://www.google-analytics.com/collect')",
      },
      ["api.anthropic.com in lib/Settings/credential-providers.json"]
    );
    expect(signals.telemetryHosts).toEqual(["www.google-analytics.com in src/analytics.js"]);
    expect(signals.aiSdks.nonEu).toEqual([]);
    expect(signals.optionalIntegrations).toEqual([
      "api.anthropic.com in lib/Settings/credential-providers.json",
      "api.openai.com in lib/Settings/credential-providers.json",
      "openai (package.json), optional",
      "@anthropic-ai/sdk (package.json), optional",
    ]);
  });

  it("does not count optional integrations as a non-EU dependency, also in signals stored before they were told apart", () => {
    const stored = codeSignals({ telemetryHosts: ["api.openai.com in lib/Settings/credential-providers.json"] });
    expect(splitServiceHosts(stored)).toEqual({ hardWired: [], optional: ["api.openai.com in lib/Settings/credential-providers.json"] });
    const signals = sovereigntySignals({ code: stored });
    expect(CSF_DERIVATIONS["SOV-2.3"](signals)).toBeNull();
    const supply = CSF_DERIVATIONS["SOV-5.6"](signals)!;
    expect(supply.answerId).toBe("4");
    expect(supply.evidence.join(" ")).toContain("Optional integrations a user can configure (information, not a dependency): api.openai.com");
  });
});
