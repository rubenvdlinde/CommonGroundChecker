import { describe, expect, it } from "vitest";
import {
  answerSourceCounts,
  answerSourceOf,
  provenanceLines,
  questionList,
  questionTypeCounts,
  type ScannedAnswer,
} from "@/lib/frameworks/answerSource";
import { CSF } from "@/lib/frameworks/csf";
import { CSF_MEASURES } from "@/lib/frameworks/csf.measures";
import { SFPC } from "@/lib/frameworks/sfpc";
import { SFPC_MEASURES } from "@/lib/frameworks/sfpc.measures";
import { DERIVED_REQUIREMENTS } from "@/lib/sfpc/measure";
import { CSF_DERIVATIONS } from "@/lib/sovereignty/measure";

describe("the question lists", () => {
  it("list all 48 CSF questions by objective, each with a type: 11 measured, 18 signal, 19 declared", () => {
    const groups = questionList(CSF);
    expect(groups.map((group) => group.objective.id)).toEqual(CSF.objectives.map((objective) => objective.id));
    const questions = groups.flatMap((group) => group.questions);
    expect(questions).toHaveLength(48);
    expect(new Set(questions.map((question) => question.id)).size).toBe(48);
    for (const question of questions) expect(["measured", "signal", "declared"]).toContain(question.type);
    expect(questionTypeCounts(CSF.questions)).toEqual({ measured: 11, signal: 18, declared: 19 });
  });

  it("list all 112 requirements of the Standard for Public Code, each with a type", () => {
    const questions = questionList(SFPC).flatMap((group) => group.questions);
    expect(questions).toHaveLength(112);
    for (const question of questions) expect(["measured", "signal", "declared"]).toContain(question.type);
  });

  it("say what the checker looks at for every measured and signal question, and only for those", () => {
    for (const framework of [CSF, SFPC]) {
      for (const question of questionList(framework).flatMap((group) => group.questions)) {
        if (question.type === "declared") expect(question.measures, question.id).toBeUndefined();
        else expect(question.measures, question.id).toMatch(/\S.*\.$/);
      }
    }
  });

  it("describe exactly the questions the measurement code derives, so the list stays in step", () => {
    expect(Object.keys(CSF_MEASURES).sort()).toEqual(Object.keys(CSF_DERIVATIONS).sort());
    expect(Object.keys(SFPC_MEASURES).sort()).toEqual([...DERIVED_REQUIREMENTS].sort());
  });

  it("put every fully measured CSF question in SOV-4 to SOV-7, and none in SOV-8", () => {
    const measured = CSF.questions.filter((question) => question.measurability === "measurable");
    expect(new Set(measured.map((question) => question.objectiveId))).toEqual(new Set(["SOV-4", "SOV-5", "SOV-6", "SOV-7"]));
    expect(CSF.questions.filter((question) => question.objectiveId === "SOV-8").every((question) => question.measurability === "declaration")).toBe(true);
  });
});

function answer(overrides: Partial<ScannedAnswer>): ScannedAnswer {
  return { answerId: null, provenance: "unknown", measured: null, declared: null, ...overrides };
}

const label = (id: string) => `answer ${id}`;

describe("answer sources", () => {
  it("count measured, signal, declared, unknown and not applicable", () => {
    const counts = answerSourceCounts([
      answer({ answerId: "3", provenance: "measured" }),
      answer({ answerId: "2", provenance: "partial" }),
      answer({ answerId: "4", provenance: "declared" }),
      answer({ answerId: "not-applicable", provenance: "declared" }),
      answer({}),
    ]);
    expect(counts).toEqual({ measured: 1, signal: 1, declared: 1, unknown: 1, "not-applicable": 1 });
    expect(answerSourceOf({ answerId: "2", provenance: "partial" })).toBe("signal");
  });

  it("show a measurement as measured, with its evidence", () => {
    const lines = provenanceLines(
      answer({ answerId: "4", provenance: "measured", measured: { answerId: "4", confidence: "measured", evidence: ["SBOM published."] } }),
      label
    );
    expect(lines).toEqual([{ source: "measured", text: "answer 4", evidence: ["SBOM published."] }]);
  });

  it("show a declaration over a signal as both, the declaration with its evidence", () => {
    const lines = provenanceLines(
      answer({
        answerId: "5",
        provenance: "declared",
        measured: { answerId: "2", confidence: "partial", evidence: ["2 of 30 commits from the EU/EEA."] },
        declared: { answerId: "5", evidence: ["https://example.org/team"], expired: false },
      }),
      label
    );
    expect(lines).toEqual([
      { source: "signal", text: "answer 2", evidence: ["2 of 30 commits from the EU/EEA."] },
      { source: "declared", text: "answer 5 (1 evidence link)", evidence: ["https://example.org/team"] },
    ]);
  });

  it("say evidence to follow for a declaration without evidence, and expired for an expired one", () => {
    expect(provenanceLines(answer({ answerId: "4", provenance: "declared", declared: { answerId: "4", evidence: [], expired: false } }), label)).toEqual([
      { source: "declared", text: "answer 4 (evidence to follow)", evidence: [] },
    ]);
    expect(provenanceLines(answer({ declared: { answerId: "4", evidence: ["https://example.org"], expired: true } }), label)).toEqual([
      { source: "declared", text: "answer 4 (expired, does not count)", evidence: [] },
    ]);
  });

  it("give no lines for an unknown answer", () => {
    expect(provenanceLines(answer({}), label)).toEqual([]);
  });
});
