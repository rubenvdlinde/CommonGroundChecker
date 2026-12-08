import { describe, expect, it } from "vitest";
import { CSF } from "@/lib/frameworks/csf";
import type { DeclaredAnswer } from "@/lib/declarations";
import {
  assessObjectives,
  assessQuestion,
  objectiveNotApplicable,
  objectiveNotAssessed,
  overallCoverage,
  objectiveScore,
  overallSeal,
  provenanceCounts,
  scoreToRating,
  sovereigntyScore,
  type DeclaredAnswerLookup,
} from "@/lib/sovereignty/assess";
import type { Measurement } from "@/lib/sovereignty/measure";

const question = (id: string) => CSF.questions.find((item) => item.id === id)!;

function declared(questionId: string, answerId: string, overrides: Partial<DeclaredAnswer> = {}): DeclaredAnswer {
  return {
    questionId,
    answerId,
    evidence: [{ url: "https://example.nl/evidence", title: "Evidence" }],
    declaredBy: "Example B.V.",
    declaredAt: "2026-12-01",
    expired: false,
    file: "declarations.yml",
    ...overrides,
  };
}

function lookup(answers: DeclaredAnswer[]): DeclaredAnswerLookup {
  return (id) => answers.find((answer) => answer.questionId === id);
}

/** Every question answered with its top answer, as declarations. */
const allTop = lookup(CSF.questions.map((item) => declared(item.id, item.answers[item.answers.length - 1].id)));

describe("CSF assessment", () => {
  it("leaves an unanswered question out of the SEAL but counts it as 0 points", () => {
    const result = assessQuestion(question("SOV-8.1"), undefined, undefined);
    expect(result).toMatchObject({ answerId: null, seal: null, points: 0, provenance: "unknown" });
    const objectives = assessObjectives({});
    expect(objectives.every((objective) => objective.seal === null && objective.points === 0)).toBe(true);
    expect(objectives.every((objective) => objectiveNotAssessed(objective) && !objectiveNotApplicable(objective))).toBe(true);
    expect(overallSeal(objectives)).toBeNull();
    expect(overallCoverage(objectives)).toEqual({ answered: 0, applicable: 48 });
    expect(scoreToRating(sovereigntyScore(objectives))).toBe(0.5);
  });

  it("takes the SEAL of the answered questions only and gives their coverage", () => {
    const objectives = assessObjectives({ "SOV-6.3": { answerId: "3", confidence: "measured", evidence: ["licence"] } });
    const technology = objectives.find((objective) => objective.objectiveId === "SOV-6")!;
    expect(technology.seal).toBe(3);
    expect([technology.answered, technology.applicable]).toEqual([1, 5]);
    expect(objectiveScore(technology)).toBeLessThan(0.5);
    expect(overallSeal(objectives)).toBe(3);
    expect(overallCoverage(objectives)).toEqual({ answered: 1, applicable: 48 });
  });

  it("rolls each objective up to the lowest SEAL of its questions and the whole to the lowest objective", () => {
    const objectives = assessObjectives({}, allTop);
    expect(objectives.every((objective) => objective.seal === 4)).toBe(true);
    expect(overallSeal(objectives)).toBe(4);
    expect(scoreToRating(sovereigntyScore(objectives))).toBe(5.5);

    const oneWeak = assessObjectives({ "SOV-6.3": { answerId: "1", confidence: "measured", evidence: ["closed"] } }, (id) =>
      id === "SOV-6.3" ? undefined : allTop(id)
    );
    expect(oneWeak.find((objective) => objective.objectiveId === "SOV-6")?.seal).toBe(2);
    expect(oneWeak.filter((objective) => objective.seal === 4)).toHaveLength(7);
    expect(overallSeal(oneWeak)).toBe(2);
  });

  it("does not take an objective's SEAL from a question whose every answer allows SEAL-4", () => {
    const onlyOpen = assessObjectives({}, lookup([declared("SOV-2.5", "1")]));
    const legal = onlyOpen.find((objective) => objective.objectiveId === "SOV-2")!;
    expect(legal.questions.find((item) => item.id === "SOV-2.5")).toMatchObject({ answerId: "1", seal: 4, points: 0 });
    expect(legal.seal).toBeNull();
    expect([legal.answered, legal.applicable]).toEqual([1, 6]);
    expect(overallSeal(onlyOpen)).toBeNull();

    const withLimit = assessObjectives({}, lookup([declared("SOV-2.5", "1"), declared("SOV-2.1", "3")]));
    expect(withLimit.find((objective) => objective.objectiveId === "SOV-2")?.seal).toBe(4);
    const lowered = assessObjectives({}, lookup([declared("SOV-2.5", "5"), declared("SOV-2.2", "1")]));
    expect(lowered.find((objective) => objective.objectiveId === "SOV-2")?.seal).toBe(1);
  });

  it("weighs the objective scores with the 2026 weights", () => {
    const objectives = assessObjectives({}, (id) => (id.startsWith("SOV-1.") ? allTop(id) : undefined));
    expect(objectiveScore(objectives[0])).toBeCloseTo(1);
    expect(sovereigntyScore(objectives)).toBeCloseTo(0.2);
    expect(scoreToRating(sovereigntyScore(objectives))).toBeCloseTo(1.5);
  });

  it("lets a declaration set the answer above a partial measurement, without a contradiction", () => {
    const measurement: Measurement = { answerId: "3", confidence: "partial", evidence: ["signal"] };
    const result = assessQuestion(question("SOV-1.1"), measurement, declared("SOV-1.1", "4"));
    expect(result).toMatchObject({ answerId: "4", seal: 4, provenance: "declared", contradiction: null });
    expect(result.measured?.answerId).toBe("3");
    expect(result.declared?.evidence).toEqual(["Evidence: https://example.nl/evidence"]);
  });

  it("lets a full measurement win over a differing declaration and keeps the declaration as a contradiction", () => {
    const github: Measurement = { answerId: "1", confidence: "measured", evidence: ["github.com"], maxAnswerId: "1" };
    const above = assessQuestion(question("SOV-4.5"), github, declared("SOV-4.5", "4"));
    expect(above).toMatchObject({ answerId: "1", provenance: "measured" });
    expect(above.contradiction).toBe("Declared answer 4, but the scan measured answer 1; the measurement counts.");

    const measured: Measurement = { answerId: "5", confidence: "measured", evidence: ["open source"] };
    const below = assessQuestion(question("SOV-7.7"), measured, declared("SOV-7.7", "2"));
    expect(below.answerId).toBe("5");
    expect(below.contradiction).toBe("Declared answer 2, but the scan measured answer 5; the measurement counts.");
    expect(assessQuestion(question("SOV-7.7"), measured, declared("SOV-7.7", "5")).contradiction).toBeNull();
  });

  it("lets a declaration win over a partial measurement and flags one above what the evidence allows", () => {
    const signal: Measurement = { answerId: "1", confidence: "partial", evidence: ["owner outside the EU"], maxAnswerId: "2" };
    const result = assessQuestion(question("SOV-1.1"), signal, declared("SOV-1.1", "4"));
    expect(result).toMatchObject({ answerId: "4", provenance: "declared" });
    expect(result.measured?.answerId).toBe("1");
    expect(result.contradiction).toBe("Declared answer 4, but the evidence allows at most answer 2.");
  });

  it("does not count an expired declaration and falls back to the measurement", () => {
    const measurement: Measurement = { answerId: "2", confidence: "partial", evidence: ["signal"] };
    const result = assessQuestion(question("SOV-1.3"), measurement, declared("SOV-1.3", "4", { expired: true, validUntil: "2026-01-01" }));
    expect(result).toMatchObject({ answerId: "2", provenance: "partial", contradiction: null });
    expect(result.declared?.expired).toBe(true);
  });

  it("leaves a question declared not applicable out of its objective, and an objective of only those out of the weakest link", () => {
    const notApplicable = (id: string) => declared(id, "not-applicable", { note: "Software, no hardware" });
    const result = assessQuestion(question("SOV-5.1"), undefined, notApplicable("SOV-5.1"));
    expect(result).toMatchObject({ seal: null, maxPoints: 0, points: 0, provenance: "declared", answerText: "Not applicable" });

    const objectives = assessObjectives({}, (id) => (id.startsWith("SOV-8.") ? notApplicable(id) : allTop(id)));
    const environmental = objectives.find((objective) => objective.objectiveId === "SOV-8")!;
    expect(environmental.seal).toBeNull();
    expect(overallSeal(objectives)).toBe(4);
    expect(sovereigntyScore(objectives)).toBeCloseTo(1);
  });

  it("counts the answers by where they come from", () => {
    const objectives = assessObjectives(
      { "SOV-6.3": { answerId: "3", confidence: "measured", evidence: ["x"] }, "SOV-1.1": { answerId: "3", confidence: "partial", evidence: ["x"] } },
      lookup([declared("SOV-2.1", "3")])
    );
    expect(provenanceCounts(objectives)).toEqual({ measured: 1, partial: 1, declared: 1, unknown: 45 });
  });
});
