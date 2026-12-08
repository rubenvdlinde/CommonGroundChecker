import { describe, expect, it } from "vitest";
import { loadDeclarations } from "@/lib/declarations";
import { SFPC } from "@/lib/frameworks/sfpc";
import { assessCriteria, assessRequirement, complianceOf, complianceToRating, sfpcDeclarations } from "@/lib/sfpc/assess";
import { checkSfpc, criterionResult, statusOf } from "@/lib/sfpc/check";
import type { Measurement } from "@/lib/sfpc/measure";
import type { CheckResult, SfpcRequirementResult } from "@/lib/types";

const TODAY = "2026-12-08";

function requirement(level: "MUST" | "SHOULD" | "MAY", answerId: string | null): SfpcRequirementResult {
  return { id: `x.${Math.random()}`, level, text: "", answerId, provenance: "measured", measured: null, declared: null, contradiction: null };
}

function declarations(sfpc: string) {
  return loadDeclarations(
    (file) => (file === "declarations.yml" ? `schema-version: "1.0"\nlast-reviewed: 2026-12-01\ndeclared-by: Supplier B.V.\nsfpc:\n${sfpc}` : null),
    { today: TODAY }
  );
}

const question = (id: string) => SFPC.questions.find((item) => item.id === id)!;

describe("compliance", () => {
  it("weighs a MUST three times a SHOULD and leaves a MAY out", () => {
    expect(complianceOf([requirement("MUST", "met"), requirement("SHOULD", "not-met")])).toBe(0.75);
    expect(complianceOf([requirement("MUST", "not-met"), requirement("SHOULD", "met")])).toBe(0.25);
    expect(complianceOf([requirement("MUST", "partly"), requirement("MAY", "not-met")])).toBe(0.5);
    expect(complianceOf([requirement("MUST", "met"), requirement("SHOULD", null)])).toBe(0.75);
  });

  it("leaves a requirement declared not applicable out, and has no compliance when nothing counts", () => {
    expect(complianceOf([requirement("MUST", "not-applicable"), requirement("SHOULD", "met")])).toBe(1);
    expect(complianceOf([requirement("MUST", "not-applicable"), requirement("MAY", "met")])).toBeNull();
  });

  it("maps compliance onto 0.5 to 5.5 and passes only with every MUST met", () => {
    expect(complianceToRating(0)).toBe(0.5);
    expect(complianceToRating(1)).toBe(5.5);
    expect(statusOf(0.9, true)).toBe("pass");
    expect(statusOf(0.9, false)).toBe("warn");
    expect(statusOf(0.3, true)).toBe("fail");
  });
});

describe("assessRequirement", () => {
  const measured: Measurement = { answerId: "met", confidence: "measured", evidence: ["Licence file: LICENSE."] };
  const signal: Measurement = { answerId: "not-met", confidence: "partial", evidence: ["No GOVERNANCE file."] };

  it("lets a measurement win and records a declaration that says otherwise", () => {
    const decl = declarations("  publish-with-an-open-license.3:\n    answer: not-met\n");
    const result = assessRequirement(question("publish-with-an-open-license.3"), measured, sfpcDeclarations(decl)("publish-with-an-open-license.3"));
    expect(result).toMatchObject({ answerId: "met", provenance: "measured", level: "MUST" });
    expect(result.contradiction).toBe("Declared not met, but the scan measured met; the measurement counts.");
  });

  it("lets a declaration override a signal", () => {
    const decl = declarations("  welcome-contributors.3:\n    answer: met\n    evidence:\n      - https://example.org/governance\n");
    const result = assessRequirement(question("welcome-contributors.3"), signal, sfpcDeclarations(decl)("welcome-contributors.3"));
    expect(result).toMatchObject({ answerId: "met", provenance: "declared", contradiction: null });
    expect(result.declared?.evidence).toEqual(["https://example.org/governance"]);
  });

  it("ignores an expired declaration and keeps an unanswered requirement unknown", () => {
    const decl = declarations("  maintain-version-control.2:\n    answer: met\n    declared-at: 2026-11-01\n    valid-until: 2026-12-05\n");
    const result = assessRequirement(question("maintain-version-control.2"), undefined, sfpcDeclarations(decl)("maintain-version-control.2"));
    expect(result).toMatchObject({ answerId: null, provenance: "unknown" });
    expect(result.declared?.expired).toBe(true);
  });

  it("rejects an answer outside met, partly, not-met and not-applicable", () => {
    const decl = declarations("  maintain-version-control.2:\n    answer: 3\n");
    expect(decl.files[0].valid).toBe(false);
  });
});

describe("criteria", () => {
  it("rates a criterion whose requirements are all declared not applicable as not applicable", () => {
    const decl = declarations(
      ["1", "2", "3", "4"].map((n) => `  bundle-policy-and-source-code.${n}:\n    answer: not-applicable\n`).join("")
    );
    const criteria = assessCriteria({}, sfpcDeclarations(decl));
    const bundle = criteria.find((criterion) => criterion.criterionId === "bundle-policy-and-source-code")!;
    expect(bundle.applicable).toBe(false);
    const result = criterionResult(bundle);
    expect(result).toMatchObject({ id: "sfpc-bundle-policy-and-source-code", notApplicable: true, status: "info" });
    expect(result.rating).toBeUndefined();
  });

  it("rates an unanswered criterion 0.5 and fails it", () => {
    const result = criterionResult(assessCriteria({})[1]);
    expect(result).toMatchObject({ rating: 0.5, status: "fail" });
    expect(result.message).toContain("0% compliant");
  });

  it("puts every measurement with its confidence on the result, so the CycloneDX export applies the same precedence", () => {
    const criteria = assessCriteria({
      "code-in-the-open.3": { answerId: "met", confidence: "measured", evidence: ["Gitleaks found nothing."] },
      "code-in-the-open.1": { answerId: "met", confidence: "partial", evidence: ["Public on github.com."] },
    });
    const result = criterionResult(criteria[0]);
    expect(result.frameworkAnswers?.map((answer) => [answer.questionId, answer.answerId, answer.checkId, answer.confidence])).toEqual([
      ["code-in-the-open.1", "met", "sfpc-code-in-the-open", "partial"],
      ["code-in-the-open.3", "met", "sfpc-code-in-the-open", "measured"],
    ]);
  });
});

describe("checkSfpc on a scan", () => {
  const results: CheckResult[] = [
    { id: "license", title: "License", description: "", status: "pass", message: "EUPL-1.2 is OSI-approved.", evidence: ["LICENSE"] },
    { id: "secretscanning", title: "Secret scanning", description: "", status: "pass", message: "No secrets." },
    {
      id: "openssfscorecard",
      title: "OpenSSF Scorecard",
      description: "",
      status: "pass",
      message: "",
      scorecardChecks: [
        { name: "Code-Review", score: 10, reason: "all changesets reviewed" },
        { name: "CI-Tests", score: 5 },
      ],
    },
  ];

  it("gives sixteen criteria in the order of the Standard, with the measured requirements answered", () => {
    const sfpc = checkSfpc(results, { forgeHost: "github.com", hasIssues: true, description: "A register", code: null, repo: null });
    expect(sfpc.map((result) => result.id)).toEqual(SFPC.objectives.map((criterion) => `sfpc-${criterion.id}`));
    const review = sfpc.find((result) => result.id === "sfpc-require-review-of-contributions")!.sfpc!;
    expect(review.requirements[0]).toMatchObject({ answerId: "met", provenance: "measured" });
    expect(review.requirements[0].measured?.evidence[0]).toBe("OpenSSF Scorecard Code-Review: 10 / 10 (all changesets reviewed).");
    const licence = sfpc.find((result) => result.id === "sfpc-publish-with-an-open-license")!.sfpc!;
    expect(licence.requirements.slice(0, 3).map((item) => item.answerId)).toEqual(["met", "met", "met"]);
    const ci = sfpc.find((result) => result.id === "sfpc-use-continuous-integration")!.sfpc!;
    expect(ci.requirements[1]).toMatchObject({ answerId: "partly", provenance: "measured" });
  });
});
