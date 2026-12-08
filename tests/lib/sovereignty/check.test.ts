import { describe, expect, it } from "vitest";
import { loadDeclarations } from "@/lib/declarations";
import { checkDeclarations } from "@/lib/checkers/declarations";
import { CATEGORY_WEIGHTS, CRITERION_VERSIONS, RESULT_CATEGORY_BY_ID } from "@/lib/criteria";
import { DEFAULT_CRITERION_CONFIG_BY_CHECK_ID, criterionFreshness } from "@/lib/checkers/config";
import { computeRatings } from "@/lib/ratings";
import { SOVEREIGNTY_CATEGORY, SOVEREIGNTY_CHECK_IDS, checkSovereignty, objectiveResult, storedCodeSignals } from "@/lib/sovereignty/check";
import { assessObjectives } from "@/lib/sovereignty/assess";
import type { CheckResult } from "@/lib/types";
import { codeSignals } from "./fixtures";

const pass = (id: string, extra: Partial<CheckResult> = {}): CheckResult => ({
  id,
  title: id,
  description: "",
  status: "pass",
  message: "",
  evidence: [],
  ...extra,
});

const RESULTS: CheckResult[] = [
  pass("license"),
  pass("security"),
  pass("documentation"),
  pass("contributing"),
  pass("tests"),
  pass("sbom"),
  pass("docker"),
];

const CONTEXT = { forgeHost: "github.com", hasIssues: true, code: codeSignals() };

describe("Sovereignty (CSF) criteria", () => {
  it("are eight recommended, per-run criteria in a counted category of 10%, introduced in 2026.3", () => {
    expect(SOVEREIGNTY_CHECK_IDS).toEqual(["sov-1", "sov-2", "sov-3", "sov-4", "sov-5", "sov-6", "sov-7", "sov-8"]);
    for (const id of SOVEREIGNTY_CHECK_IDS) {
      expect(RESULT_CATEGORY_BY_ID[id]).toBe(SOVEREIGNTY_CATEGORY);
      expect(DEFAULT_CRITERION_CONFIG_BY_CHECK_ID[id]).toEqual({ weight: 1, requirementLevel: "recommended" });
      expect(criterionFreshness(id)).toBe("per-run");
      expect(CRITERION_VERSIONS[id]).toEqual({ introducedIn: "2026.3" });
    }
    expect(CATEGORY_WEIGHTS[SOVEREIGNTY_CATEGORY]).toBe(0.1);
    expect(Object.values(CATEGORY_WEIGHTS).reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1);
  });

  it("rate each objective, keep the code signals on the first, and mark an objective without answers not assessed", () => {
    const results = checkSovereignty(RESULTS, CONTEXT);
    expect(results.map((result) => result.id)).toEqual(SOVEREIGNTY_CHECK_IDS);
    expect(results[0].sovereignty?.codeSignals).toEqual(CONTEXT.code);
    expect(results.slice(1).every((result) => result.sovereignty?.codeSignals === undefined)).toBe(true);
    const environmental = results.find((result) => result.id === "sov-8")!;
    expect(environmental).toMatchObject({ status: "warn", rating: 0.5 });
    expect(environmental.sovereignty?.seal).toBeNull();
    expect(environmental.message).toContain("Not assessed: none of its 4 questions is answered");
    const answered = results.find((result) => result.sovereignty?.seal !== null)!;
    expect(answered.message).toMatch(/SEAL-\d [^,]+, \d+ of \d+ answered/);
    expect(answered.frameworkAnswers?.every((answer) => answer.confidence === "measured" || answer.confidence === "partial")).toBe(true);
    const technology = results.find((result) => result.id === "sov-6")!;
    expect(technology.frameworkAnswers?.map((answer) => answer.questionId)).toEqual(
      expect.arrayContaining(["SOV-6.3", "SOV-6.4"])
    );
    expect(storedCodeSignals(results)).toEqual(CONTEXT.code);
    expect(storedCodeSignals([])).toBeNull();
  });

  it("explain an objective answered only on questions that never lower the SEAL, and leave those out of the weakest", () => {
    const measured = (answerId: string) => ({ answerId, confidence: "measured" as const, evidence: ["signal"] });
    const [, legal] = assessObjectives({ "SOV-2.5": measured("4") });
    const onlyOpen = objectiveResult(legal);
    expect(onlyOpen.sovereignty?.seal).toBeNull();
    expect(onlyOpen.message).toContain("Not assessed: only SOV-2.5 is answered, and the CSF calculator gives every answer to that question SEAL-4");
    expect(onlyOpen.message).toContain("1 of 6 answered");
    const [, both] = assessObjectives({ "SOV-2.5": measured("5"), "SOV-2.1": measured("3") });
    expect(objectiveResult(both).message).toContain("the lowest SEAL of its answered questions (SOV-2.1)");
  });

  it("raise SOV-4.5 for a mirror declared in declarations.yml, without a contradiction", () => {
    const file = [
      'schema-version: "1.0"',
      'last-reviewed: "2026-12-01"',
      'declared-by: "Example B.V."',
      "csf:",
      "  SOV-4.5:",
      "    answer: 2",
      "    evidence:",
      "      - https://codeberg.org/example/app",
    ].join("\n");
    const declarations = checkDeclarations(
      loadDeclarations((path) => (path === "declarations.yml" ? file : null), { today: "2026-12-08" })
    );
    const results = checkSovereignty([...RESULTS, declarations], { ...CONTEXT, forgeHost: "github.com" });
    const hosting = results.find((result) => result.id === "sov-4")!.sovereignty!.questions.find((item) => item.id === "SOV-4.5")!;
    expect(hosting).toMatchObject({ answerId: "2", provenance: "measured", contradiction: null });
  });

  it("read the supplier's answers from the declarations result", () => {
    const file = [
      'schema-version: "1.0"',
      'last-reviewed: "2026-12-01"',
      'declared-by: "Example B.V."',
      "csf:",
      "  SOV-8.1:",
      "    answer: 5",
      "    evidence:",
      "      - https://example.nl/pue",
      "  SOV-5.1:",
      "    answer: not-applicable",
      "    note: Software only.",
    ].join("\n");
    const declarations = checkDeclarations(
      loadDeclarations((path) => (path === "declarations.yml" ? file : null), { today: "2026-12-08" })
    );
    const results = checkSovereignty([...RESULTS, declarations], CONTEXT);
    const question = results.find((result) => result.id === "sov-8")!.sovereignty!.questions.find((item) => item.id === "SOV-8.1")!;
    expect(declarations.declarations?.files[0]?.errors ?? []).toEqual([]);
    expect(question).toMatchObject({ answerId: "5", provenance: "declared", seal: 4 });
    const hardware = results.find((result) => result.id === "sov-5")!.sovereignty!.questions.find((item) => item.id === "SOV-5.1")!;
    expect(hardware).toMatchObject({ answerId: "not-applicable", seal: null, declared: { note: "Software only." } });
  });

  it("count in the overall rating with the CSF weights per objective", () => {
    const results = checkSovereignty(RESULTS, CONTEXT).map((result) => ({ ...result, requirementLevel: "recommended" as const }));
    const ratings = computeRatings(results, { criterionConfigByCheckId: DEFAULT_CRITERION_CONFIG_BY_CHECK_ID });
    const weighted =
      results.reduce((sum, result) => sum + (result.rating ?? 0) * (result.sovereignty?.weight ?? 0), 0) /
      results.reduce((sum, result) => sum + (result.sovereignty?.weight ?? 0), 0);
    expect(ratings.categoryRatings[SOVEREIGNTY_CATEGORY]).toBeCloseTo(weighted, 1);
    expect(ratings.rating).toBe(ratings.categoryRatings[SOVEREIGNTY_CATEGORY]);
  });
});
