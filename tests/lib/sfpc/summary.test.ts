import { describe, expect, it } from "vitest";
import { compareSfpc } from "@/lib/compare";
import { checkSfpc } from "@/lib/sfpc/check";
import { compliancePercent, parseSfpcSummary, sfpcSummaryOf } from "@/lib/sfpc/summary";
import type { CheckResult } from "@/lib/types";

const context = { forgeHost: "github.com", hasIssues: true, description: "A register", code: null, repo: null };
const licence: CheckResult = { id: "license", title: "License", description: "", status: "pass", message: "EUPL-1.2.", evidence: ["LICENSE"] };

describe("the Standard for Public Code summary", () => {
  const results = checkSfpc([licence], context);
  const summary = sfpcSummaryOf(results)!;

  it("averages the criteria and counts the criteria that meet every MUST", () => {
    expect(Object.keys(summary.criteria)).toHaveLength(16);
    const mean = Object.values(summary.criteria).reduce((sum, item) => sum + (item.compliance ?? 0), 0) / 16;
    expect(summary.compliance).toBeCloseTo(mean, 10);
    expect(summary.criteriaApplicable).toBe(16);
    expect(summary.criteriaMet).toBe(Object.values(summary.criteria).filter((item) => item.mustsMet).length);
    expect(summary.version).toBe("0.8.0");
  });

  it("reads a stored summary back, and nothing from anything else", () => {
    expect(parseSfpcSummary(JSON.parse(JSON.stringify(summary)))).toEqual(summary);
    expect(parseSfpcSummary({ criteria: "x" })).toBeNull();
    expect(sfpcSummaryOf([{ id: "license" }])).toBeNull();
    expect(compliancePercent(0.456)).toBe("46%");
    expect(compliancePercent(null)).toBe("unknown");
  });

  it("compares two components overall and per criterion", () => {
    const better = sfpcSummaryOf(checkSfpc([licence, { ...licence, id: "contributing", message: "Found." }], context));
    const rows = compareSfpc(better, summary);
    expect(rows[0]).toMatchObject({ id: "overall", winner: "a" });
    expect(rows.find((row) => row.id === "welcome-contributors")?.winner).toBe("a");
    expect(rows.find((row) => row.id === "use-plain-english")?.winner).toBe("equal");
    expect(compareSfpc(null, summary)[0].winner).toBe("not-comparable");
  });
});
