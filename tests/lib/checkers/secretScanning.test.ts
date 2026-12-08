import { describe, expect, it } from "vitest";
import {
  checkSecretScanning,
  classifyFindingPath,
  findingsToEvidence,
  isTestPath,
  parseGitleaksReport,
  secretScanResult,
} from "@/lib/checkers/secretScanning";

const SECRET_VALUE = "placeholder-secret-value-1234";

const report = JSON.stringify([
  {
    RuleID: "generic-api-key",
    Description: "Detected a Generic API Key",
    StartLine: 12,
    Match: `apiKey = "${SECRET_VALUE}"`,
    Secret: SECRET_VALUE,
    File: "/tmp/repo/src/config.ts",
    Fingerprint: "src/config.ts:generic-api-key:12",
  },
  {
    RuleID: "private-key",
    StartLine: 1,
    Match: SECRET_VALUE,
    Secret: SECRET_VALUE,
    File: "keys/id_rsa",
  },
]);

describe("parseGitleaksReport", () => {
  it("parses a findings array", () => {
    const findings = parseGitleaksReport(report);
    expect(findings).toHaveLength(2);
    expect(findings?.[0].RuleID).toBe("generic-api-key");
  });

  it("parses an empty report", () => {
    expect(parseGitleaksReport("[]")).toEqual([]);
  });

  it("returns null for content that is not a findings array", () => {
    expect(parseGitleaksReport("not json")).toBeNull();
    expect(parseGitleaksReport('{"RuleID":"x"}')).toBeNull();
  });
});

describe("findingsToEvidence", () => {
  it("formats rule-id: path:line relative to the repository", () => {
    const findings = parseGitleaksReport(report) ?? [];
    expect(findingsToEvidence(findings, "/tmp/repo")).toEqual([
      "generic-api-key: src/config.ts:12",
      "private-key: keys/id_rsa:1",
    ]);
  });

  it("never includes the secret or match value", () => {
    const findings = parseGitleaksReport(report) ?? [];
    const evidence = findingsToEvidence(findings, "/tmp/repo").join("\n");
    expect(evidence).not.toContain(SECRET_VALUE);
    expect(evidence).not.toContain("apiKey");
  });

  it("falls back when fields are missing", () => {
    expect(findingsToEvidence([{}])).toEqual(["unknown-rule: unknown-file"]);
  });
});

describe("secretScanResult", () => {
  it("passes when gitleaks reports no findings", () => {
    const result = secretScanResult({ ran: true, findings: [] });
    expect(result.id).toBe("secretscanning");
    expect(result.status).toBe("pass");
    expect(result.evidence).toEqual([]);
  });

  it("fails with the count when gitleaks reports findings", () => {
    const findings = parseGitleaksReport(report) ?? [];
    const result = secretScanResult({ ran: true, findings }, "/tmp/repo");
    expect(result.status).toBe("fail");
    expect(result.message).toContain("2 potential secrets");
    expect(result.evidence).toEqual([
      "generic-api-key: src/config.ts:12",
      "private-key: keys/id_rsa:1",
    ]);
    expect(JSON.stringify(result)).not.toContain(SECRET_VALUE);
  });

  it("caps the evidence and reports the remainder", () => {
    const findings = Array.from({ length: 13 }, (_, index) => ({
      RuleID: "generic-api-key",
      File: `file${index}.ts`,
      StartLine: index + 1,
    }));
    const result = secretScanResult({ ran: true, findings });
    expect(result.message).toContain("13 potential secrets");
    expect(result.evidence).toHaveLength(11);
    expect(result.evidence?.[10]).toBe("... and 3 more");
  });

  it("warns with the first stderr lines when gitleaks could not run", () => {
    const stderr = ["line 1", "", "line 2", "line 3", "line 4", "line 5", "line 6"].join("\n");
    const result = secretScanResult({ ran: false, stderr });
    expect(result.status).toBe("warn");
    expect(result.message).toBe("Secret scanning could not run.");
    expect(result.evidence).toEqual(["line 1", "line 2", "line 3", "line 4", "line 5"]);
  });

  it("warns when the scan timed out", () => {
    const result = secretScanResult({ ran: false, timedOut: true });
    expect(result.status).toBe("warn");
    expect(result.message).toContain("Secret scanning could not run");
    expect(result.message).toContain("300 seconds");
  });
});

describe("classifyFindingPath", () => {
  it.each([
    "tests/config.ts",
    "tests/Unit/Service/TokenServiceTest.php",
    "src/test/resources/app.properties",
    "web/__tests__/api.ts",
    "spec/models/user_spec.rb",
    "src/api.test.ts",
    "src/components/Login.spec.js",
    "lib/Service/AuthServiceTest.php",
    "pkg/client_test.go",
    "zaken/api_test.py",
    "src/zaken/test_api.py",
    "conftest.py",
  ])("treats %s as test code", (filePath) => {
    expect(classifyFindingPath(filePath)).toBe("test");
  });

  it.each([
    "src/fixtures/keys.json",
    "app/__fixtures__/token.txt",
    "pkg/testdata/cert.pem",
    "examples/docker-compose.yml",
    "example/config.yml",
    "lib/Settings/example-sets/kvk.json",
    "samples/request.json",
    "database/seeds/users.sql",
    "src/mocks/handlers.ts",
    "src/__mocks__/api.ts",
    "config/app.example",
    ".env.example",
    "config/settings.sample",
    "config/config.example.php",
  ])("treats %s as example data", (filePath) => {
    expect(classifyFindingPath(filePath)).toBe("example");
  });

  it.each(["docs/api/authentication.md", "doc/setup.txt", "README.md", "guide/install.rst", "manual/admin.adoc"])(
    "treats %s as documentation",
    (filePath) => {
      expect(classifyFindingPath(filePath)).toBe("docs");
    }
  );

  it.each([
    "src/config.ts",
    "src/testing.ts",
    "src/contest_api.py",
    "lib/Service/Latest.php",
    "lib/Service/Contest.php",
    "lib/Service/ExampleService.php",
    "keys/id_rsa",
    "src/documents/index.ts",
  ])("counts %s as production code", (filePath) => {
    expect(classifyFindingPath(filePath)).toBeNull();
  });

  it("reads Windows separators", () => {
    expect(classifyFindingPath("tests\\Unit\\FooTest.php")).toBe("test");
  });
});

describe("isTestPath", () => {
  it("is true for test code only", () => {
    expect(isTestPath("tests/config.ts")).toBe(true);
    expect(isTestPath("src/fixtures/keys.json")).toBe(false);
    expect(isTestPath("docs/latest.md")).toBe(false);
  });
});

describe("findings outside the counted scope", () => {
  const findings = [
    { RuleID: "generic-api-key", File: "/tmp/repo/tests/Unit/Service/TokenServiceTest.php", StartLine: 7 },
    { RuleID: "generic-api-key", File: "/tmp/repo/src/components/Login.spec.js", StartLine: 12 },
    { RuleID: "generic-api-key", File: "/tmp/repo/lib/Settings/example-sets/kvk.json", StartLine: 40 },
    { RuleID: "curl-auth-user", File: "/tmp/repo/docs/api/objects.md", StartLine: 3 },
  ];
  const realLooking = { RuleID: "aws-access-token", File: "/tmp/repo/lib/Service/StorageService.php", StartLine: 21 };

  it("passes when every finding is in tests, example data or documentation, and lists them", () => {
    const result = secretScanResult({ ran: true, findings }, "/tmp/repo");
    expect(result.status).toBe("pass");
    expect(result.message).toContain("Not counted: 2 in tests, 1 in example data, 1 in documentation");
    expect(result.evidence).toEqual([
      "Not counted: 2 in tests, 1 in example data, 1 in documentation.",
      "generic-api-key: tests/Unit/Service/TokenServiceTest.php:7 (tests, not counted)",
      "generic-api-key: src/components/Login.spec.js:12 (tests, not counted)",
      "generic-api-key: lib/Settings/example-sets/kvk.json:40 (example data, not counted)",
      "curl-auth-user: docs/api/objects.md:3 (documentation, not counted)",
    ]);
  });

  it("still fails on a finding in production code, listed before the ones that do not count", () => {
    const result = secretScanResult({ ran: true, findings: [...findings, realLooking] }, "/tmp/repo");
    expect(result.status).toBe("fail");
    expect(result.message).toContain("1 potential secret outside tests");
    expect(result.message).toContain("Not counted: 2 in tests, 1 in example data, 1 in documentation");
    expect(result.evidence?.[0]).toBe("aws-access-token: lib/Service/StorageService.php:21");
    expect(result.evidence?.[1]).toBe("Not counted: 2 in tests, 1 in example data, 1 in documentation.");
    expect(result.evidence).toHaveLength(6);
  });

  it("says nothing about uncounted findings when there are none", () => {
    const result = secretScanResult({ ran: true, findings: [realLooking] }, "/tmp/repo");
    expect(result.message).not.toContain("Not counted");
    expect(result.evidence).toEqual(["aws-access-token: lib/Service/StorageService.php:21"]);
  });

  it("caps the uncounted list and reports the remainder", () => {
    const many = Array.from({ length: 53 }, (_, index) => ({ RuleID: "generic-api-key", File: `tests/t${index}.ts` }));
    const result = secretScanResult({ ran: true, findings: many });
    expect(result.status).toBe("pass");
    expect(result.evidence).toHaveLength(52);
    expect(result.evidence?.[51]).toBe("... and 3 more not counted");
  });
});

describe("checkSecretScanning", () => {
  it("warns when there is no local clone to scan", async () => {
    const result = await checkSecretScanning(undefined);
    expect(result.status).toBe("warn");
    expect(result.message).toBe("Secret scanning could not run.");
  });
});
