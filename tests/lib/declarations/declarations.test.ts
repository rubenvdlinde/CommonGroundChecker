import { describe, expect, it } from "vitest";
import yaml from "js-yaml";
import { CSF, csfLimitsSeal, csfMeasurability } from "@/lib/frameworks/csf";
import {
  declaredAnswers,
  getAnswer,
  loadDeclarations,
  readDeclarationFiles,
  withExpiry,
  type RepoFileReader,
} from "@/lib/declarations";
import { confidenceOf, mergeAnswers, type MeasuredAnswer } from "@/lib/declarations/merge";
import { declarationsTemplate } from "@/lib/declarations/template";
import { checkDeclarations } from "@/lib/checkers/declarations";
import { EXAMPLE_DECLARATIONS } from "@/lib/declarations/example";
import { componentAttestation, frameworkFile, frameworkFileNames } from "@/lib/declarations/exports";
import type { CheckResult } from "@/lib/types";

const TODAY = "2026-12-08";

function reader(files: Record<string, string>): RepoFileReader {
  return (path) => files[path];
}

const VALID = `
schema-version: "1.0"
last-reviewed: 2026-12-01
declared-by: Example B.V.
csf:
  SOV-1.1:
    answer: 4
    evidence:
      - https://example.org/kvk
      - url: https://example.org/about
        title: About us
    valid-until: 2027-12-01
  SOV-2.1:
    answer: "3"
    declared-by: Example B.V., legal
    declared-at: 2026-11-15
    note: Dutch law applies to every contract.
  SOV-5.1:
    answer: not-applicable
`;

describe("the CSF question set", () => {
  it("has eight objectives whose weights add up to 100%, and 48 questions", () => {
    expect(CSF.objectives.map((objective) => objective.id)).toEqual([
      "SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-5", "SOV-6", "SOV-7", "SOV-8",
    ]);
    expect(CSF.objectives.reduce((sum, objective) => sum + objective.weight, 0)).toBeCloseTo(1, 6);
    expect(CSF.objectives.find((objective) => objective.id === "SOV-1")?.weight).toBe(0.2);
    expect(CSF.questions).toHaveLength(48);
    expect(new Set(CSF.questions.map((question) => question.id)).size).toBe(48);
  });

  it("gives every question answers with points and a SEAL level from 0 to 4", () => {
    for (const question of CSF.questions) {
      expect(question.answers.length, question.id).toBeGreaterThanOrEqual(3);
      expect(question.answers.map((answer) => answer.id)).toEqual(question.answers.map((_, index) => String(index + 1)));
      for (const answer of question.answers) expect([0, 1, 2, 3, 4]).toContain(answer.seal);
      expect(question.answers[0].points).toBe(0);
      expect(question.maxPoints).toBe(Math.max(...question.answers.map((answer) => answer.points)));
    }
  });

  it("keeps the calculator's text, points and levels", () => {
    const openSource = CSF.questions.find((question) => question.id === "SOV-6.3")!;
    expect(openSource.title).toBe("Open Source Availability");
    expect(openSource.answers.map((answer) => [answer.points, answer.seal])).toEqual([
      [0, 2], [50, 2], [100, 3], [150, 4], [200, 4],
    ]);
    expect(CSF.questions.find((question) => question.id === "SOV-2.1")!.answers).toHaveLength(3);
  });

  it("lists every question's answers worst first: points go up and the SEAL never goes down", () => {
    for (const question of CSF.questions) {
      const { answers } = question;
      for (let index = 1; index < answers.length; index++) {
        expect(answers[index].points, `${question.id} answer ${index + 1}`).toBeGreaterThan(answers[index - 1].points);
        expect(answers[index].seal!, `${question.id} answer ${index + 1}`).toBeGreaterThanOrEqual(answers[index - 1].seal!);
      }
      expect(answers[answers.length - 1].seal, question.id).toBe(4);
    }
  });

  it("marks the nine questions whose every answer allows SEAL-4 as not limiting the SEAL, as the calculator gives them", () => {
    const open = ["SOV-1.2", "SOV-1.4", "SOV-1.5", "SOV-1.6", "SOV-1.7", "SOV-2.5", "SOV-5.3", "SOV-7.2", "SOV-8.4"];
    expect(CSF.questions.filter((question) => question.limitsSeal === false).map((question) => question.id)).toEqual(open);
    for (const id of open) {
      const question = CSF.questions.find((item) => item.id === id)!;
      expect(question.answers.every((answer) => answer.seal === 4), id).toBe(true);
      expect(question.answers[0].points, id).toBe(0);
      expect(csfLimitsSeal(id)).toBe(false);
    }
    expect(CSF.questions.filter((question) => question.limitsSeal === true)).toHaveLength(39);
    expect(csfLimitsSeal("SOV-6.3")).toBe(true);
    expect(csfLimitsSeal("SOV-9.9")).toBe(true);
  });

  it("keeps the worst answers of the reported questions at 0 points, and the SEAL steps of SOV-2.6 and SOV-4.5", () => {
    const first = (id: string) => CSF.questions.find((question) => question.id === id)!.answers[0];
    expect(first("SOV-1.2")).toMatchObject({ text: "Very likely", points: 0 });
    expect(first("SOV-1.4")).toMatchObject({ text: "Almost entirely relying on non-EU funding", points: 0 });
    expect(first("SOV-1.5")).toMatchObject({ text: "Minimal", points: 0 });
    expect(first("SOV-1.6")).toMatchObject({ text: "No clear participation", points: 0 });
    expect(first("SOV-1.7")).toMatchObject({ text: "No evidence exist", points: 0 });
    expect(first("SOV-2.5")).toMatchObject({ text: "Entirely outside the EU", points: 0 });
    expect(first("SOV-5.3")).toMatchObject({ text: "No disclosure", points: 0 });
    expect(first("SOV-7.2")).toMatchObject({ text: "No evident adherence to any EU Regulations", points: 0 });
    expect(first("SOV-8.4")).toMatchObject({ text: "Non traceable", points: 0 });
    const steps = (id: string) => CSF.questions.find((question) => question.id === id)!.answers.map((answer) => [answer.text.split(" - ")[0], answer.seal]);
    expect(steps("SOV-2.6")).toEqual([
      ["non-EU law, one single country", 3],
      ["non-EU law, mixed non-EU countries", 3],
      ["Mixed law, some EU", 3],
      ["EU law with exceptions", 4],
      ["fully under EU law", 4],
    ]);
    expect(steps("SOV-4.5")).toEqual([
      ["Global/non-EU exposure", 0],
      ["EU optional, not enforced", 2],
      ["EU primary with non-EU fallback", 4],
      ["EU-only primary repositories", 4],
      ["EU-only end-to-end", 4],
    ]);
  });

  it("classes 11 questions measurable, 18 partly and 19 declaration only", () => {
    const tally = { measurable: 0, partly: 0, declaration: 0 };
    for (const question of CSF.questions) tally[question.measurability]++;
    expect(tally).toEqual({ measurable: 11, partly: 18, declaration: 19 });
    expect(csfMeasurability("SOV-6.3")).toBe("measurable");
    expect(csfMeasurability("SOV-8.1")).toBe("declaration");
  });
});

describe("loadDeclarations", () => {
  it("reads a valid declarations.yml", () => {
    const decl = loadDeclarations(reader({ "declarations.yml": VALID }), { today: TODAY });
    expect(decl.files).toEqual([
      { path: "declarations.yml", valid: true, errors: [], schemaVersion: "1.0", lastReviewed: "2026-12-01" },
    ]);
    expect(getAnswer(decl, "csf", "SOV-1.1")).toEqual({
      questionId: "SOV-1.1",
      answerId: "4",
      seal: 4,
      evidence: [{ url: "https://example.org/kvk" }, { url: "https://example.org/about", title: "About us" }],
      declaredBy: "Example B.V.",
      declaredAt: "2026-12-01",
      validUntil: "2027-12-01",
      expired: false,
      file: "declarations.yml",
    });
    expect(getAnswer(decl, "csf", "SOV-2.1")).toMatchObject({
      answerId: "3",
      seal: 4,
      declaredBy: "Example B.V., legal",
      declaredAt: "2026-11-15",
      note: "Dutch law applies to every contract.",
    });
    expect(getAnswer(decl, "csf", "SOV-5.1")?.answerId).toBe("not-applicable");
    expect(getAnswer(decl, "csf", "SOV-5.1")?.seal).toBeUndefined();
    expect(getAnswer(decl, "csf", "SOV-3.1")).toBeUndefined();
    expect(getAnswer(decl, "sfpc", "SOV-1.1")).toBeUndefined();
  });

  it("returns no files and no answers when the repository has none", () => {
    const decl = loadDeclarations(reader({}), { today: TODAY });
    expect(decl).toEqual({ checkedOn: TODAY, files: [], answers: {}, warnings: [] });
  });

  it("reads .github/declarations.yml when the root has none, and only one generic file", () => {
    expect(loadDeclarations(reader({ ".github/declarations.yml": VALID }), { today: TODAY }).files[0].path).toBe(
      ".github/declarations.yml"
    );
    const both = loadDeclarations(reader({ "declarations.yml": VALID, ".github/declarations.yml": VALID }), { today: TODAY });
    expect(both.files.map((file) => file.path)).toEqual(["declarations.yml"]);
    expect(both.warnings).toEqual([".github/declarations.yml is not read: declarations.yml is."]);
  });

  it("flags an answer whose valid-until has passed as expired", () => {
    const decl = loadDeclarations(reader({ "declarations.yml": VALID }), { today: "2027-12-02" });
    expect(getAnswer(decl, "csf", "SOV-1.1")?.expired).toBe(true);
    expect(getAnswer(decl, "csf", "SOV-2.1")?.expired).toBe(false);
    expect(getAnswer(withExpiry(decl, "2027-01-01"), "csf", "SOV-1.1")?.expired).toBe(false);
  });

  it("ignores every answer of a file that does not match the schema, and lists why", () => {
    const decl = loadDeclarations(
      reader({
        "declarations.yml": `
schema-version: "1.0"
last-reviewed: 2026-12-01
csf:
  SOV-9.1:
    answer: 2
  SOV-1.1:
    answer: 2
    evidence: [http://insecure.example.org]
`,
      }),
      { today: TODAY }
    );
    expect(decl.files[0].valid).toBe(false);
    expect(decl.files[0].errors.join("\n")).toMatch(/SOV-9\.1|property name/);
    expect(decl.files[0].errors.join("\n")).toContain("/csf/SOV-1.1/evidence/0");
    expect(decl.answers).toEqual({});
  });

  it("rejects answers the framework does not have, a missing declarer and impossible dates", () => {
    const decl = loadDeclarations(
      reader({
        "declarations.yml": `
schema-version: "1.0"
last-reviewed: 2026-02-30
csf:
  SOV-2.1:
    answer: 5
    declared-by: X
  SOV-1.1:
    answer: 1
  SOV-1.2:
    answer: 1
    declared-by: X
    declared-at: 2026-12-01
    valid-until: 2026-11-01
`,
      }),
      { today: TODAY }
    );
    expect(decl.files[0].errors).toEqual([
      "/last-reviewed 2026-02-30 is not a date",
      "/csf/SOV-2.1/answer 5 is not an answer to SOV-2.1; choose 1 to 3 or not-applicable",
      "/csf/SOV-1.1 has no declared-by, and the file has none either",
      "/csf/SOV-1.2/valid-until 2026-11-01 is before declared-at 2026-12-01",
    ]);
    expect(decl.answers).toEqual({});
  });

  it("reports a file that is not YAML", () => {
    const decl = loadDeclarations(reader({ "declarations.yml": "csf: [unclosed" }), { today: TODAY });
    expect(decl.files[0].valid).toBe(false);
    expect(decl.files[0].errors[0]).toMatch(/^declarations\.yml is not valid YAML/);
  });

  it("warns about a framework it does not know and still reads the rest", () => {
    const decl = loadDeclarations(
      reader({ "declarations.yml": `${VALID}\niso27001:\n  A.5.1:\n    answer: 1\n` }),
      { today: TODAY }
    );
    expect(decl.files[0].valid).toBe(true);
    expect(decl.warnings).toEqual(['declarations.yml: the checker does not know the framework "iso27001"; its answers are not read.']);
    expect(declaredAnswers(decl, "csf")).toHaveLength(3);
  });

  it("reads the shorthand sovereignty.yml as the csf section, the generic file winning", () => {
    const shorthand = `
schema-version: "1.0"
last-reviewed: 2026-12-01
declared-by: Shorthand B.V.
SOV-1.1:
  answer: 1
SOV-8.4:
  answer: 5
`;
    const alone = loadDeclarations(reader({ "sovereignty.yml": shorthand }), { today: TODAY });
    expect(alone.files[0]).toMatchObject({ path: "sovereignty.yml", valid: true });
    expect(getAnswer(alone, "csf", "SOV-8.4")).toMatchObject({ answerId: "5", seal: 4, declaredBy: "Shorthand B.V." });

    const both = loadDeclarations(reader({ "declarations.yml": VALID, "sovereignty.yml": shorthand }), { today: TODAY });
    expect(getAnswer(both, "csf", "SOV-1.1")).toMatchObject({ answerId: "4", file: "declarations.yml" });
    expect(getAnswer(both, "csf", "SOV-8.4")).toMatchObject({ answerId: "5", file: "sovereignty.yml" });
    expect(both.warnings).toEqual(["sovereignty.yml: SOV-1.1 is also answered in declarations.yml, which is used."]);
  });

  it("builds its reader from the tree, fetching only the declaration files", async () => {
    const fetched: string[] = [];
    const read = await readDeclarationFiles(["README.md", "declarations.yml", "src/sovereignty.yml"], async (path) => {
      fetched.push(path);
      return VALID;
    });
    expect(fetched).toEqual(["declarations.yml"]);
    expect(read("declarations.yml")).toBe(VALID);
    expect(read("src/sovereignty.yml")).toBeUndefined();
  });
});

describe("mergeAnswers", () => {
  const measured = (questionId: string, answerId: string, confidence?: "measured" | "partial"): MeasuredAnswer => ({
    frameworkId: "csf",
    questionId,
    answerId,
    evidence: [{ url: "https://example.org/LICENSE" }],
    checkId: "sovereignty",
    ...(confidence ? { confidence } : {}),
  });
  const decl = loadDeclarations(reader({ "declarations.yml": VALID }), { today: TODAY });

  it("lets a full measurement win and records a contradiction", () => {
    const merged = mergeAnswers(
      [measured("SOV-2.1", "1", "measured"), measured("SOV-6.3", "3", "measured")],
      declaredAnswers(decl, "csf"),
      "csf"
    );
    expect(merged.map((answer) => [answer.questionId, answer.answerId, answer.source, answer.contradiction])).toEqual([
      ["SOV-1.1", "4", "declared", false],
      ["SOV-2.1", "1", "measured", true],
      ["SOV-5.1", "not-applicable", "declared", false],
      ["SOV-6.3", "3", "measured", false],
    ]);
    expect(merged[1].seal).toBe(1);
    expect(merged[1].declared?.answerId).toBe("3");
  });

  it("lets a declaration win over a partial measurement and keeps the measurement as a signal", () => {
    const merged = mergeAnswers([measured("SOV-1.1", "2", "partial")], declaredAnswers(decl, "csf"), "csf");
    expect(merged[0]).toMatchObject({ questionId: "SOV-1.1", answerId: "4", source: "declared", contradiction: false });
    expect(merged[0].measured?.answerId).toBe("2");
  });

  it("reads the confidence of an older answer from its rationale, else from the framework", () => {
    expect(confidenceOf({ ...measured("SOV-6.3", "3"), rationale: "Partly measured: a signal." })).toBe("partial");
    expect(confidenceOf(measured("SOV-6.3", "3"))).toBe("measured");
    expect(confidenceOf(measured("SOV-1.1", "3"))).toBe("partial");
    const merged = mergeAnswers([measured("SOV-2.1", "1")], declaredAnswers(decl, "csf"), "csf");
    expect(merged.find((answer) => answer.questionId === "SOV-2.1")).toMatchObject({ answerId: "3", source: "declared" });
  });

  it("leaves out expired declarations", () => {
    const later = withExpiry(decl, "2028-01-01");
    expect(mergeAnswers([], declaredAnswers(later, "csf"), "csf").map((answer) => answer.questionId)).toEqual([
      "SOV-2.1",
      "SOV-5.1",
    ]);
  });
});

describe("the declarations criterion", () => {
  it("is info without a file, passes with a valid one and warns on errors or expiry", () => {
    expect(checkDeclarations(loadDeclarations(reader({}), { today: TODAY }))).toMatchObject({
      id: "declarations",
      status: "info",
    });
    const valid = checkDeclarations(loadDeclarations(reader({ "declarations.yml": VALID }), { today: TODAY }));
    expect(valid.status).toBe("pass");
    expect(valid.message).toContain("3 answers to the EU Cloud Sovereignty Framework.");
    expect(valid.declarations?.answers.csf["SOV-1.1"].answerId).toBe("4");

    const expired = checkDeclarations(loadDeclarations(reader({ "declarations.yml": VALID }), { today: "2028-01-01" }));
    expect(expired.status).toBe("warn");
    expect(expired.message).toContain("expired, so counted as unanswered: SOV-1.1 (valid until 2027-12-01)");

    const invalid = checkDeclarations(
      loadDeclarations(reader({ "declarations.yml": 'schema-version: "1.0"\n' }), { today: TODAY })
    );
    expect(invalid.status).toBe("warn");
    expect(invalid.message).toMatch(/^declarations\.yml is invalid, so its answers are ignored: .*last-reviewed/);
  });
});

describe("declarationsTemplate", () => {
  const template = declarationsTemplate(CSF, { docsUrl: "https://example.org/docs/declarations", today: TODAY });

  it("names every question and every answer", () => {
    for (const question of CSF.questions) expect(template).toContain(`  # ${question.id}:\n`);
    expect(template).toContain("#   3: Mostly within the EU (SEAL-3)");
    expect(template).toContain("#   1: Very likely\n");
    expect(template).toContain("# Every answer allows SEAL-4: this question adds points but does not lower the SEAL.");
    expect(template).not.toMatch(/[—]/);
  });

  it("is valid as it is, and stays valid when a question is filled in", () => {
    const asIs = loadDeclarations(reader({ "declarations.yml": template }), { today: TODAY });
    expect(asIs.files[0]).toMatchObject({ valid: true, errors: [] });
    expect(declaredAnswers(asIs, "csf")).toHaveLength(0);

    const filled = template.replace(
      "  # SOV-6.3:\n  #   answer: \n",
      "  SOV-6.3:\n    answer: 3\n"
    );
    const decl = loadDeclarations(reader({ "declarations.yml": filled }), { today: TODAY });
    expect(decl.files[0].valid).toBe(true);
    expect(getAnswer(decl, "csf", "SOV-6.3")).toMatchObject({ answerId: "3", declaredBy: "Name of your organisation" });
    expect(yaml.load(filled)).toBeTruthy();
  });
});

describe("the docs example", () => {
  it("is valid and answers five questions", () => {
    const decl = loadDeclarations(reader({ "declarations.yml": EXAMPLE_DECLARATIONS }), { today: TODAY });
    expect(decl.files[0]).toMatchObject({ valid: true, errors: [] });
    expect(declaredAnswers(decl, "csf").map((answer) => answer.questionId)).toEqual([
      "SOV-1.1", "SOV-2.1", "SOV-4.4", "SOV-5.1", "SOV-6.3",
    ]);
  });
});

describe("the published framework files", () => {
  it("names a CycloneDX file and a template per framework", () => {
    expect(frameworkFileNames()).toEqual([
      "csf.cdx.json",
      "csf-declarations-template.yml",
      "sfpc.cdx.json",
      "sfpc-declarations-template.yml",
      "docs.cdx.json",
      "docs-declarations-template.yml",
      "features-declarations-template.yml",
    ]);
  });

  it("serves the standard as CycloneDX JSON and the template as YAML", () => {
    const standard = frameworkFile("csf.cdx.json", TODAY)!;
    expect(standard.contentType).toBe("application/vnd.cyclonedx+json");
    expect(JSON.parse(standard.body)).toMatchObject({ bomFormat: "CycloneDX", specVersion: "1.7" });
    const template = frameworkFile("csf-declarations-template.yml", TODAY)!;
    expect(template.body).toContain(`last-reviewed: "${TODAY}"`);
    expect(frameworkFile("unknown.cdx.json", TODAY)).toBeNull();
    expect(frameworkFile("csf.txt", TODAY)).toBeNull();
  });

  it("builds a component's attestation from its stored results", () => {
    const declarations = checkDeclarations(loadDeclarations(reader({ "declarations.yml": VALID }), { today: TODAY }));
    const measuring: CheckResult = {
      id: "sovereignty",
      title: "Sovereignty",
      description: "",
      status: "info",
      message: "",
      frameworkAnswers: [{ frameworkId: "csf", questionId: "SOV-6.3", answerId: "3", evidence: [], checkId: "sovereignty" }],
    };
    const bom = componentAttestation(
      CSF,
      { owner: "o", repo: "r", repoUrl: "https://github.com/o/r" },
      [declarations, measuring],
      { today: "2028-01-01", timestamp: "2028-01-01T00:00:00Z" }
    ) as { declarations: { attestations: Array<{ map: Array<{ requirement: string }> }> } };
    const requirements = bom.declarations.attestations.flatMap((attestation) => attestation.map.map((entry) => entry.requirement));
    expect(requirements.sort()).toEqual(["csf-2026-06/SOV-2.1", "csf-2026-06/SOV-5.1", "csf-2026-06/SOV-6.3"]);
  });
});
