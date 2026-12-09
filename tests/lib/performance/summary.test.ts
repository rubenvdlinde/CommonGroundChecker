import { describe, expect, it } from "vitest";
import { checkPerformance } from "@/lib/performance/check";
import {
  matchesPerformanceFilter,
  parsePerformanceFilter,
  parsePerformanceSummary,
  performanceSummaryOf,
} from "@/lib/performance/summary";
import { comparePerformance, performanceComparable } from "@/lib/compare";
import { matchesFilter, parseHistoryFilter } from "@/lib/historyIndex";
import { run } from "./fixtures";

const NOW = new Date("2026-12-10T00:00:00Z");
const measured = checkPerformance({ schemaVersion: 1, runs: [run()] }, { commit: "a".repeat(40), now: NOW });
const notMeasured = checkPerformance(null, { commit: "a".repeat(40), now: NOW });

describe("performanceSummaryOf", () => {
  it("keeps the rating, the p95 per operation at peak and the comparison key", () => {
    const summary = performanceSummaryOf([measured])!;
    expect(summary.rating).toBe(4.1);
    expect(summary.p95Ms).toEqual({ list: 100, search: 200, read: 500, create: 1000 });
    expect(summary.comparisonKey).toContain("zgw-zaken@1");
    expect(parsePerformanceSummary(JSON.parse(JSON.stringify(summary)))).toEqual(summary);
  });

  it("keeps the reason when not measured, and is null without a result", () => {
    expect(performanceSummaryOf([notMeasured])?.notMeasured).toBe("no benchmark has run for this repository yet.");
    expect(performanceSummaryOf([])).toBeNull();
    expect(parsePerformanceSummary("x")).toBeNull();
  });
});

describe("the performance filter", () => {
  const good = performanceSummaryOf([measured]);
  const none = performanceSummaryOf([notMeasured]);

  it("reads ?performance=measured and ?performance=good", () => {
    expect(parsePerformanceFilter("good")).toBe("good");
    expect(parsePerformanceFilter("fast")).toBeNull();
    expect(parseHistoryFilter(undefined, undefined, undefined, undefined, undefined, undefined, "measured").performance).toBe("measured");
  });

  it("matches benchmarked components, and those rated 3.5 or more", () => {
    expect(matchesPerformanceFilter(good, "measured")).toBe(true);
    expect(matchesPerformanceFilter(good, "good")).toBe(true);
    expect(matchesPerformanceFilter(none, "measured")).toBe(false);
    expect(matchesPerformanceFilter(none, null)).toBe(true);
    expect(matchesPerformanceFilter({ ...good!, rating: 2 }, "good")).toBe(false);
    expect(matchesFilter({ lifecycle: null, basisset: null, performance: none } as never, { status: null, basisset: false, performance: "measured" })).toBe(false);
  });
});

describe("comparePerformance", () => {
  const a = performanceSummaryOf([measured])!;
  const faster = performanceSummaryOf([
    checkPerformance(
      { schemaVersion: 1, runs: [run({ operations: run().operations.map((stats) => ({ ...stats, p95Ms: stats.p95Ms / 2 })) })] },
      { commit: "a".repeat(40), now: NOW }
    ),
  ])!;

  it("names a winner only for like-for-like runs, lower latency and higher rating winning", () => {
    expect(performanceComparable(a, faster)).toBe(true);
    const rows = comparePerformance(a, faster);
    expect(rows.map((row) => row.id)).toEqual(["rating", "list", "search", "read", "create"]);
    expect(rows.every((row) => row.winner === "b")).toBe(true);
  });

  it("names no winner when the runs do not compare", () => {
    const other = { ...faster, comparisonKey: "other" };
    expect(comparePerformance(a, other).every((row) => row.winner === "not-comparable")).toBe(true);
    expect(comparePerformance(a, null)[0]).toMatchObject({ a: 4.1, b: null, winner: "not-comparable" });
  });
});
