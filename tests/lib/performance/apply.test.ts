import { describe, expect, it } from "vitest";
import { withPerformanceResult } from "@/lib/performance/apply";
import { checkPerformance } from "@/lib/performance/check";
import type { LatestFile } from "@/lib/staticSite/records";
import { run } from "./fixtures";

const NOW = new Date("2026-12-10T00:00:00Z");

function latest(): LatestFile {
  return {
    schemaVersion: 1,
    repository: { maintainedDecision: null } as unknown as LatestFile["repository"],
    slas: [],
    analysis: {
      scannedCommit: "a".repeat(40),
      rating: 5.5,
      categoryRatings: {},
      aspectRatings: {},
      endorsement: { passed: false, reasons: [] },
      issueCounts: { errors: 0, warnings: 0 },
      maintained: false,
      results: [
        { id: "license", title: "Licence", description: "", status: "pass", message: "", requirementLevel: "mandatory" },
        { id: "performance", title: "Performance benchmark", description: "", status: "info", message: "Not measured: old." },
      ],
    } as unknown as LatestFile["analysis"],
  };
}

describe("withPerformanceResult", () => {
  it("replaces the performance result and rates the analysis again", () => {
    const result = checkPerformance({ schemaVersion: 1, runs: [run()] }, { commit: "a".repeat(40), now: NOW });
    const next = withPerformanceResult(latest(), result, undefined, NOW);
    const performance = next.analysis.results.filter((item) => item.id === "performance");
    expect(performance).toHaveLength(1);
    expect(performance[0].rating).toBe(4.1);
    expect(performance[0].requirementLevel).toBe("recommended");
    expect(next.analysis.categoryRatings.Performance).toBe(4.1);
    expect(next.analysis.rating).toBe(4.9);
    expect(next.analysis.results.find((item) => item.id === "license")?.status).toBe("pass");
  });

  it("leaves Performance out when the benchmark did not measure", () => {
    const next = withPerformanceResult(latest(), checkPerformance(null, { commit: null, now: NOW }), undefined, NOW);
    expect(next.analysis.categoryRatings.Performance).toBeNull();
    expect(next.analysis.rating).toBe(5.5);
  });
});
