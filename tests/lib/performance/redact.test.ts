import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { REDACTED, Redactor } from "@/lib/performance/redact";

const fixture = readFileSync(path.join(__dirname, "../../fixtures/benchmark/composer-token-error.log"), "utf-8");
const APP_PASSWORD = "FAKEappPASSWORDfakeAPPpasswordFAKEappPASSWORDfakeAPPpasswordFAKEapp12345";

describe("Redactor", () => {
  it("scrubs every credential from a log with fake tokens", () => {
    const out = new Redactor().add(APP_PASSWORD).redact(fixture);
    for (const secret of [
      APP_PASSWORD,
      "ghs_FAKE",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
      "eyJpc3MiOiJmYWtlLWZpeHR1cmUiLCJ2ZXIiOjN9",
      "ZmFrZS1zaWduYXR1cmUtZm9yLWEtdGVzdA",
      "c2lnbmF0dXJlLWZha2U",
      "github_pat_11FAKE",
      "ghp_FAKE",
      "mJmLWI3YThhZjcwNDI5YyIsInZlciI6M30",
    ]) {
      expect(out).not.toContain(secret);
    }
    expect(out).toContain(REDACTED);
  });

  it("keeps the rest of the log readable", () => {
    const out = new Redactor().add(APP_PASSWORD).redact(fixture);
    expect(out).toContain("composer install --no-dev for launchpad");
    expect(out).toContain("admin:admin");
    expect(out).toContain("/index.php/apps/openregister/api/registers");
    expect(out).toContain("nextcloud:34.0.6-apache");
    expect(out).toContain("install [--prefer-source]");
  });

  it("matches a held secret exactly, wherever it appears", () => {
    const redactor = new Redactor().add("s3cr3t-value-1234");
    expect(redactor.redact("reason: secret=s3cr3t-value-1234; again s3cr3t-value-1234.")).toBe(
      `reason: secret=${REDACTED}; again ${REDACTED}.`
    );
  });

  it("ignores short and empty values, so a fixed development login stays readable", () => {
    const redactor = new Redactor().add("admin", "", null, undefined);
    expect(redactor.redact("admin:admin")).toBe("admin:admin");
  });

  it("holds the values of secret-named environment variables only", () => {
    const redactor = new Redactor().addEnvironment({
      GITHUB_TOKEN: "abc123abc123abc123",
      COMPOSER_AUTH: '{"http-basic":{"github.com":{"username":"zzz999zzz999"}}}',
      NC_PASS: "longer-password",
      RUNNER_NAME: "GitHub Actions 12",
    });
    const out = redactor.redact("abc123abc123abc123 longer-password GitHub Actions 12");
    expect(out).toBe(`${REDACTED} ${REDACTED} GitHub Actions 12`);
  });

  it("replaces a secret that contains another one whole", () => {
    const redactor = new Redactor().add("inner-secret", "outer-inner-secret-x");
    expect(redactor.redact("outer-inner-secret-x")).toBe(REDACTED);
  });
});
