import { describe, expect, it } from "vitest";
import { REPOSITORY_RULES } from "@/lib/developerOverheid/rules";
import {
  developerOverheidRating,
  developerOverheidSummaryOf,
  matchesDeveloperOverheidFilter,
  parseDeveloperOverheidFilter,
  parseDeveloperOverheidSummary,
} from "@/lib/developerOverheid/summary";
import { withRuleCounting } from "@/lib/developerOverheid/counting";
import { computeRatings } from "@/lib/ratings";
import type { CheckResult } from "@/lib/types";

function result(id: string, status: CheckResult["status"], extra: Partial<CheckResult> = {}): CheckResult {
  return { id, title: id, description: "", status, message: "", ...extra };
}

const rules = (passing: number) =>
  REPOSITORY_RULES.map((rule, index) => result(rule.criterionId, index < passing ? "pass" : "warn"));

describe("developerOverheidSummaryOf", () => {
  it("scores the passing rules out of seven as a whole percentage, as their register does", () => {
    expect([0, 1, 4, 5, 6, 7].map((passing) => developerOverheidSummaryOf(rules(passing))?.score)).toEqual([0, 14, 57, 71, 86, 100]);
  });

  it("counts the dependencies with an advisory and the launch checklist items found", () => {
    const summary = developerOverheidSummaryOf([
      ...rules(7),
      result("supportfile", "pass"),
      result("dco", "warn"),
      result("opensourcehealth", "fail", {
        measurements: [
          {
            id: "vulnerabilities",
            title: "Vulnerabilities",
            aspects: ["vulnerabilities"],
            rows: [
              { label: "Critical or high", value: "2", thresholds: {}, stars: 2 },
              { label: "Low", value: "3", thresholds: {}, stars: null },
            ],
          },
        ],
      }),
    ]);
    expect(summary).toMatchObject({ vulnerableDependencies: 5, checklistFound: 1, checklistMeasured: 2, configVersion: "v0.0.4" });
  });

  it("has no score while a rule is missing, and no summary without any rule", () => {
    expect(developerOverheidSummaryOf(rules(7).slice(1))).toMatchObject({ score: null, measured: 6 });
    expect(developerOverheidSummaryOf([result("license", "pass")])).toBeNull();
  });

  it("reads a stored summary back and rejects anything else", () => {
    const summary = developerOverheidSummaryOf(rules(5))!;
    expect(parseDeveloperOverheidSummary(JSON.parse(JSON.stringify(summary)))).toEqual(summary);
    expect(parseDeveloperOverheidSummary({ score: 50 })).toBeNull();
  });
});

describe("the category rating and the filter", () => {
  it("maps 0% to 0.5 and 100% to 5.5 on a straight line", () => {
    expect(developerOverheidRating(0)).toBe(0.5);
    expect(developerOverheidRating(57)).toBeCloseTo(3.35, 10);
    expect(developerOverheidRating(100)).toBe(5.5);
    expect(developerOverheidRating(null)).toBeNull();
  });

  it("rates the repository rules aspect and the category from the score", () => {
    const ratings = computeRatings(rules(4), { criterionConfigByCheckId: {} });
    expect(ratings.aspectRatings["repository-rules"]).toEqual({ rating: 3.4, found: 4, expected: 7 });
    expect(ratings.categoryRatings["developer.overheid.nl"]).toBe(3.4);
  });

  it("filters on all seven rules or at least five", () => {
    expect(parseDeveloperOverheidFilter("7")).toBe(7);
    expect(parseDeveloperOverheidFilter("5")).toBe(5);
    expect(parseDeveloperOverheidFilter("6")).toBeNull();
    const five = developerOverheidSummaryOf(rules(5));
    expect(matchesDeveloperOverheidFilter(five, 5)).toBe(true);
    expect(matchesDeveloperOverheidFilter(five, 7)).toBe(false);
    expect(matchesDeveloperOverheidFilter(null, null)).toBe(true);
    expect(matchesDeveloperOverheidFilter(null, 5)).toBe(false);
  });
});

describe("withRuleCounting", () => {
  it("leaves the licence and publiccode.yml criteria out of the rating when their file rule already counts the missing file", () => {
    const counted = withRuleCounting([
      result("license", "fail"),
      result("licensefile", "warn"),
      result("publiccode", "fail"),
      result("publiccodefile", "pass"),
    ]);
    expect(counted.find((item) => item.id === "license")?.countedUnder).toBe("licensefile");
    expect(counted.find((item) => item.id === "publiccode")?.countedUnder).toBeUndefined();
    const ratings = computeRatings(counted, { criterionConfigByCheckId: {} });
    expect(ratings.aspectRatings.licensing).toEqual({ rating: null });
    expect(ratings.aspectRatings.ownership).toEqual({ rating: 0.5 });
  });

  it("keeps a passing deeper criterion as it is", () => {
    const counted = withRuleCounting([result("license", "pass"), result("licensefile", "warn")]);
    expect(counted[0]).not.toHaveProperty("countedUnder");
  });
});

describe("compareDeveloperOverheid", () => {
  it("compares the score, then each rule; a missing side is not comparable", async () => {
    const { compareDeveloperOverheid } = await import("@/lib/compare");
    const rows = compareDeveloperOverheid(developerOverheidSummaryOf(rules(5)), developerOverheidSummaryOf(rules(4)));
    expect(rows[0]).toEqual({ id: "score", title: "developer.overheid.nl score", a: 71, b: 57, winner: "a" });
    expect(rows.find((row) => row.id === "MISSING_SECURITY_FILE")).toMatchObject({ a: 100, b: 0, winner: "a" });
    expect(rows.find((row) => row.id === "MISSING_README_FILE")?.winner).toBe("equal");
    expect(compareDeveloperOverheid(null, developerOverheidSummaryOf(rules(5)))[0].winner).toBe("not-comparable");
  });
});

describe("the list filter in the URL", () => {
  it("keeps ?dev-overheid= in the Components link and matches entries on it", async () => {
    const { buildHistoryHref } = await import("@/lib/historySearch");
    const { matchesFilter } = await import("@/lib/historyIndex");
    expect(buildHistoryHref({ sort: "rating", direction: "desc", developerOverheid: 7 })).toContain("dev-overheid=7");
    const entry = { lifecycle: null, basisset: { entries: [] }, developerOverheid: developerOverheidSummaryOf(rules(6)) };
    expect(matchesFilter(entry as never, { status: null, basisset: false, minDeveloperOverheid: 5 })).toBe(true);
    expect(matchesFilter(entry as never, { status: null, basisset: false, minDeveloperOverheid: 7 })).toBe(false);
  });
});
