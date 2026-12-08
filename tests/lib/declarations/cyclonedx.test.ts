/**
 * The CycloneDX output validated against the official CycloneDX 1.7 JSON
 * schema, vendored in tests/fixtures/cyclonedx-1.7 from
 * https://github.com/CycloneDX/specification/tree/1.7/schema (Apache-2.0).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv from "ajv";
import { describe, expect, it } from "vitest";
import { CSF } from "@/lib/frameworks/csf";
import { declaredAnswers, loadDeclarations, withExpiry } from "@/lib/declarations";
import { componentAttestationBom, frameworkBom } from "@/lib/declarations/cyclonedx";
import { mergeAnswers, type MeasuredAnswer } from "@/lib/declarations/merge";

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

const DECLARED = `
schema-version: "1.0"
last-reviewed: 2026-12-01
declared-by: Example B.V.
csf:
  SOV-1.1:
    answer: 4
    evidence: [https://example.org/kvk]
    valid-until: 2027-12-01
  SOV-6.3:
    answer: 5
    evidence:
      - url: https://example.org/governance
        title: Governance
  SOV-7.6:
    answer: 5
  SOV-5.1:
    answer: not-applicable
    note: The component is software; it has no hardware.
  SOV-8.1:
    answer: 2
    valid-until: 2026-12-02
`;

describe("the framework as a CycloneDX standard", () => {
  const bom = frameworkBom(CSF) as {
    definitions: { standards: Array<{ requirements: Array<{ identifier: string; parent?: string }>; levels: unknown[] }> };
  };

  it("is valid CycloneDX 1.7", () => {
    expectValid(bom);
  });

  it("has the objectives, the 48 questions under them and the five SEAL levels", () => {
    const standard = bom.definitions.standards[0];
    expect(standard.requirements).toHaveLength(56);
    expect(standard.requirements.filter((requirement) => requirement.parent)).toHaveLength(48);
    expect(standard.requirements.find((requirement) => requirement.identifier === "SOV-6.3")?.parent).toBe("csf-2026-06/SOV-6");
    expect(standard.levels).toHaveLength(5);
  });
});

describe("a component's attestation", () => {
  const decl = withExpiry(
    loadDeclarations((file) => (file === "declarations.yml" ? DECLARED : undefined), { today: "2026-12-08" }),
    "2026-12-08"
  );
  const measured: MeasuredAnswer[] = [
    { frameworkId: "csf", questionId: "SOV-6.3", answerId: "3", evidence: [{ url: "https://example.org/LICENSE" }], checkId: "sovereignty", rationale: "One organisation makes most commits." },
    { frameworkId: "csf", questionId: "SOV-7.6", answerId: "5", evidence: [], checkId: "sovereignty" },
  ];
  const declared = declaredAnswers(decl, "csf");
  const bom = componentAttestationBom({
    framework: CSF,
    component: { owner: "example", repo: "app", repoUrl: "https://github.com/example/app", version: "1.2.0" },
    merged: mergeAnswers(measured, declared, "csf"),
    expired: declared.filter((answer) => answer.expired),
    timestamp: "2026-12-08T10:00:00Z",
  }) as {
    serialNumber: string;
    declarations: {
      assessors: Array<{ "bom-ref": string; thirdParty: boolean }>;
      attestations: Array<{ assessor: string; summary: string; map: Array<{ requirement: string; claims: string[]; counterClaims?: string[]; conformance: { score?: number } }> }>;
      claims: Array<{ "bom-ref": string; predicate: string }>;
      evidence: Array<{ expires?: string }>;
    };
  };

  it("is valid CycloneDX 1.7", () => {
    expectValid(bom);
  });

  it("attests measured answers as the checker and declared ones as the declarer", () => {
    const [checker, supplier] = bom.declarations.attestations;
    expect(bom.declarations.assessors.map((assessor) => assessor.thirdParty)).toEqual([true, false]);
    expect(checker.map.map((entry) => entry.requirement)).toEqual(["csf-2026-06/SOV-6.3", "csf-2026-06/SOV-7.6"]);
    expect(supplier.map.map((entry) => entry.requirement)).toEqual(["csf-2026-06/SOV-1.1", "csf-2026-06/SOV-5.1"]);
    expect(supplier.summary).toContain("1 expired declarations are not included");
  });

  it("records a contradicting declaration as a counter claim and an agreeing one as a claim", () => {
    const [checker] = bom.declarations.attestations;
    expect(checker.map[0]).toMatchObject({
      claims: ["claim/SOV-6.3/measured"],
      counterClaims: ["claim/SOV-6.3/declared"],
      conformance: { score: 0.5 },
    });
    expect(checker.map[1].claims).toEqual(["claim/SOV-7.6/measured", "claim/SOV-7.6/declared"]);
    expect(checker.map[1].counterClaims).toBeUndefined();
  });

  it("lets a declaration win over a partial measurement and shows the measurement as a signal", () => {
    const signal: MeasuredAnswer = { frameworkId: "csf", questionId: "SOV-1.1", answerId: "2", evidence: [], checkId: "sov-1", confidence: "partial" };
    const withSignal = componentAttestationBom({
      framework: CSF,
      component: { owner: "example", repo: "app", repoUrl: "https://github.com/example/app" },
      merged: mergeAnswers([...measured, signal], declared, "csf"),
      timestamp: "2026-12-08T10:00:00Z",
    }) as typeof bom;
    expectValid(withSignal);
    const supplier = withSignal.declarations.attestations[1];
    const entry = supplier.map.find((item) => item.requirement === "csf-2026-06/SOV-1.1")! as { claims: string[]; counterClaims?: string[]; conformance: { rationale?: string } };
    expect(entry.claims).toEqual(["claim/SOV-1.1/declared", "claim/SOV-1.1/measured"]);
    expect(entry.counterClaims).toBeUndefined();
    expect(entry.conformance.rationale).toContain("the declaration wins over the checker's partial measurement (answer 2");
  });

  it("states the answer in each claim and dates declared evidence", () => {
    expect(bom.declarations.claims.find((claim) => claim["bom-ref"] === "claim/SOV-1.1/declared")?.predicate).toBe(
      "SOV-1.1: answer 4. Entirely within the EU (SEAL-4)."
    );
    expect(bom.declarations.claims.find((claim) => claim["bom-ref"] === "claim/SOV-5.1/declared")?.predicate).toBe(
      "SOV-5.1: not applicable to the software."
    );
    expect(bom.declarations.evidence.some((item) => item.expires === "2027-12-01T00:00:00Z")).toBe(true);
    expect(bom.serialNumber).toMatch(/^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});
