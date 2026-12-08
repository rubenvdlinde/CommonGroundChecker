/**
 * The Standard for Public Code as CycloneDX, validated against the CycloneDX
 * 1.7 JSON schema vendored in tests/fixtures/cyclonedx-1.7.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv from "ajv";
import { describe, expect, it } from "vitest";
import { loadDeclarations } from "@/lib/declarations";
import { componentAttestation } from "@/lib/declarations/exports";
import { declarationsTemplate } from "@/lib/declarations/template";
import { frameworkBom } from "@/lib/declarations/cyclonedx";
import { parseYaml } from "@/lib/staticSite/config";
import { SFPC } from "@/lib/frameworks/sfpc";
import { checkSfpc } from "@/lib/sfpc/check";
import type { CheckResult } from "@/lib/types";

const SCHEMA_DIR = path.join(__dirname, "../../fixtures/cyclonedx-1.7");

function schemaValidator() {
  const read = (file: string) => JSON.parse(readFileSync(path.join(SCHEMA_DIR, file), "utf-8"));
  const ajv = new Ajv({ allErrors: true, strict: false });
  ajv.addFormat("date-time", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/);
  ajv.addFormat("date", /^\d{4}-\d{2}-\d{2}$/);
  ajv.addFormat("iri-reference", /^\S+$/);
  ajv.addFormat("uri", /^[a-z][a-z0-9+.-]*:\S+$/i);
  ajv.addFormat("idn-email", /^\S+@\S+$/);
  ajv.addSchema(read("spdx.schema.json"), "spdx.schema.json");
  ajv.addSchema(read("jsf-0.82.schema.json"), "jsf-0.82.schema.json");
  ajv.addSchema(read("cryptography-defs.schema.json"), "cryptography-defs.schema.json");
  return ajv.compile(read("bom-1.7.schema.json"));
}

const validate = schemaValidator();

function expectValid(bom: unknown) {
  const valid = validate(bom);
  expect(validate.errors ?? [], JSON.stringify(validate.errors?.slice(0, 3))).toEqual([]);
  expect(valid).toBe(true);
}

const TODAY = "2026-12-08";

describe("the Standard for Public Code as CycloneDX", () => {
  it("publishes every criterion and requirement with its level, and no SEAL levels", () => {
    const bom = frameworkBom(SFPC) as { definitions: { standards: Array<Record<string, unknown>> } };
    expectValid(bom);
    const standard = bom.definitions.standards[0] as { requirements: Array<Record<string, unknown>>; levels: unknown[]; version: string };
    expect(standard.version).toBe("0.8.0");
    expect(standard.requirements).toHaveLength(16 + 112);
    expect(standard.levels).toEqual([]);
    const first = standard.requirements.find((item) => item.identifier === "code-in-the-open.3")!;
    expect(first.parent).toBe("sfpc-0.8.0/code-in-the-open");
    expect(first.properties).toContainEqual({ name: "cgc:level", value: "MUST" });
    expect(first.descriptions).toEqual(["Not met (0 points)", "Partly met (1 points)", "Met (2 points)"]);
  });

  it("attests a component's measured and declared answers, a contradicting declaration as a counter claim", () => {
    const declarations = loadDeclarations(
      (file) =>
        file === "declarations.yml"
          ? `schema-version: "1.0"\nlast-reviewed: 2026-12-01\ndeclared-by: Supplier B.V.\nsfpc:\n  code-in-the-open.3:\n    answer: not-met\n  maintain-version-control.2:\n    answer: met\n    evidence:\n      - https://example.org/commits\n`
          : null,
      { today: TODAY }
    );
    const input: CheckResult[] = [
      { id: "declarations", title: "Declarations", description: "", status: "info", message: "", declarations },
      { id: "secretscanning", title: "Secret scanning", description: "", status: "pass", message: "No secrets." },
    ];
    const results = [...input, ...checkSfpc(input, { forgeHost: "github.com", hasIssues: true, description: null, code: null, repo: null })];
    const bom = componentAttestation(
      SFPC,
      { owner: "example", repo: "zaakregister", repoUrl: "https://github.com/example/zaakregister", version: "1.2.0" },
      results,
      { today: TODAY, timestamp: `${TODAY}T10:00:00Z` }
    ) as { declarations: { attestations: Array<{ map: Array<Record<string, unknown>> }>; claims: Array<Record<string, unknown>> } };
    expectValid(bom);
    const checker = bom.declarations.attestations[0].map.find((item) => item.requirement === "sfpc-0.8.0/code-in-the-open.3")!;
    expect(checker.counterClaims).toEqual(["claim/code-in-the-open.3/declared"]);
    expect(checker.conformance).toMatchObject({ score: 1 });
    const declared = bom.declarations.attestations[1].map.find((item) => item.requirement === "sfpc-0.8.0/maintain-version-control.2")!;
    expect(declared.conformance).toMatchObject({ score: 1 });
    expect(bom.declarations.claims.find((claim) => claim["bom-ref"] === "claim/maintain-version-control.2/declared")?.predicate).toBe(
      "maintain-version-control.2 (MUST): answer Met."
    );
  });

  it("generates a template that is valid and declares nothing", () => {
    const template = declarationsTemplate(SFPC, { docsUrl: "https://example.org/docs/declarations", today: TODAY });
    expect(template).toContain("  # code-in-the-open.3 (MUST) The codebase MUST NOT contain sensitive information");
    expect(template).toContain("  #   met: Met");
    expect(template).toContain("  #   not-applicable: the requirement does not apply to the software");
    expect(template).not.toContain("SEAL");
    const decl = loadDeclarations((file) => (file === "declarations.yml" ? template : null), { today: TODAY });
    expect(decl.files[0]).toMatchObject({ valid: true, errors: [] });
    expect(parseYaml(template)).toMatchObject({ sfpc: null });
  });
});
