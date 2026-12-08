import { describe, expect, it } from "vitest";
import { CSF } from "@/lib/frameworks/csf";
import type { DeclaredAnswer } from "@/lib/declarations";
import {
  assessObjectives,
  assessQuestion,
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
  it("counts an unanswered question as SEAL-0 and 0 points", () => {
    const result = assessQuestion(question("SOV-8.1"), undefined, undefined);
    expect(result).toMatchObject({ answerId: null, seal: 0, points: 0, provenance: "unknown" });
    const objectives = assessObjectives({});
    expect(objectives.every((objective) => objective.seal === 0 && objective.points === 0)).toBe(true);
    expect(overallSeal(objectives)).toBe(0);
    expect(scoreToRating(sovereigntyScore(objectives))).toBe(0.5);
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

  it("shows a contradiction when a declaration claims more than the evidence allows, or less than a measured answer", () => {
    const github: Measurement = { answerId: "1", confidence: "measured", evidence: ["github.com"], maxAnswerId: "1" };
    const above = assessQuestion(question("SOV-4.5"), github, declared("SOV-4.5", "4"));
    expect(above.answerId).toBe("4");
    expect(above.contradiction).toBe("Declared answer 4, but the evidence allows at most answer 1.");

    const measured: Measurement = { answerId: "5", confidence: "measured", evidence: ["open source"] };
    expect(assessQuestion(question("SOV-7.7"), measured, declared("SOV-7.7", "2")).contradiction).toBe(
      "Declared answer 2, lower than the measured answer 5."
    );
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
