import { describe, expect, it } from "vitest";
import { APDEX_BANDS, apdex, combineStars, gradeMarkdown, gradePerformance, responseTimeStars } from "@/lib/performance/grade";
import type { LevelStats } from "@/lib/performance/types";
import { run, stats } from "./fixtures";

function level(vus: number, satisfied: number, tolerating: number, frustrated: number): LevelStats {
  return {
    phase: `vus${vus}`,
    vus,
    requests: satisfied + tolerating + frustrated,
    throughput: 10,
    errorRate: 0,
    p50Ms: 100,
    p95Ms: 300,
    p99Ms: 500,
    worstOperationP95Ms: 300,
    serverErrors: 0,
    clientErrors: 0,
    noResponse: 0,
    apdexCounts: { satisfied, tolerating, frustrated },
    stability: { firstHalf: 10, secondHalf: 10, change: 0, unstable: false },
  };
}

describe("responseTimeStars", () => {
  it("gives the stars of each band, a bound itself still in the band", () => {
    expect(responseTimeStars(0)).toBe(5);
    expect(responseTimeStars(50)).toBe(5);
    expect(responseTimeStars(50.1)).toBe(4);
    expect(responseTimeStars(100)).toBe(4);
    expect(responseTimeStars(100.1)).toBe(3);
    expect(responseTimeStars(200)).toBe(3);
    expect(responseTimeStars(200.1)).toBe(2);
    expect(responseTimeStars(500)).toBe(2);
    expect(responseTimeStars(500.1)).toBe(1);
    expect(responseTimeStars(1000)).toBe(1);
    expect(responseTimeStars(1000.1)).toBe(0);
  });
});

describe("apdex", () => {
  it("counts tolerating requests half and frustrated ones, failed requests included, not at all", () => {
    expect(apdex({ satisfied: 80, tolerating: 10, frustrated: 10 })).toEqual({ index: 0.85, rating: "Good", stars: 4, samples: 100, smallSample: false });
    expect(apdex({ satisfied: 0, tolerating: 0, frustrated: 500 })).toMatchObject({ index: 0, rating: "Unacceptable", stars: 1 });
    expect(apdex({ satisfied: 0, tolerating: 0, frustrated: 0 })).toBeNull();
  });

  it("puts each band boundary in the higher band, on the index rounded to two decimals", () => {
    const at = (index: number) => apdex({ satisfied: Math.round(index * 1000), tolerating: 0, frustrated: 1000 - Math.round(index * 1000) })!;
    expect([at(1), at(0.94), at(0.939), at(0.935), at(0.85), at(0.849), at(0.7), at(0.69), at(0.5), at(0.49)].map((r) => [r.index, r.stars])).toEqual([
      [1, 5],
      [0.94, 5],
      [0.94, 5],
      [0.94, 5],
      [0.85, 4],
      [0.85, 4],
      [0.7, 3],
      [0.69, 2],
      [0.5, 2],
      [0.49, 1],
    ]);
    expect(at(0.934).stars).toBe(4);
    expect(APDEX_BANDS.map((band) => band.min)).toEqual([0.94, 0.85, 0.7, 0.5, 0]);
  });

  it("marks fewer than 100 requests as a small sample", () => {
    expect(apdex({ satisfied: 99, tolerating: 0, frustrated: 0 })?.smallSample).toBe(true);
    expect(apdex({ satisfied: 100, tolerating: 0, frustrated: 0 })?.smallSample).toBe(false);
  });
});

describe("combineStars", () => {
  it("takes the mean, at most the weakest part + 1", () => {
    expect(combineStars([5, 5, 5, 5])).toBe(5);
    expect(combineStars([5, 4, 4, 3])).toBe(4);
    expect(combineStars([5, 5, 5, 1])).toBe(2);
    expect(combineStars([5, 5, 5, 0])).toBe(1);
    expect(combineStars([5, 5, 3])).toBe(4);
    expect(combineStars([5, 5, 2])).toBe(3);
    expect(combineStars([4, 3])).toBe(3.5);
    expect(combineStars([])).toBeNull();
  });
});

describe("gradePerformance", () => {
  const graded = run({
    operations: [stats("list", 1, 40), stats("search", 1, 90), stats("read", 1, 150), stats("create", 1, 1200), stats("list", 10, 900)],
    levels: [level(10, 900, 100, 0), level(50, 600, 300, 100), level(100, 300, 300, 400)],
  });

  it("grades response time at 1 user, capped, and load by the Apdex at 10 users only", () => {
    const grade = gradePerformance(graded)!;
    expect(grade.responseTimeByOperation).toEqual({
      list: { p95Ms: 40, stars: 5 },
      search: { p95Ms: 90, stars: 4 },
      read: { p95Ms: 150, stars: 3 },
      create: { p95Ms: 1200, stars: 0 },
    });
    expect(grade.responseTime).toBe(1);
    expect(grade.loadApdex).toMatchObject({ index: 0.95, stars: 5 });
    expect(grade.stressApdex.map((entry) => [entry.vus, entry.apdex?.index])).toEqual([
      [50, 0.75],
      [100, 0.45],
    ]);
    expect(grade.load).toBe(5);
    expect(grade.overall).toBe(2);
  });

  it("does not let the stress levels move the load grade", () => {
    const calm = gradePerformance(run({ operations: [stats("list", 1, 40)], levels: [level(10, 850, 0, 150)] }))!;
    const stressed = gradePerformance(run({ operations: [stats("list", 1, 40)], levels: [level(10, 850, 0, 150), level(50, 0, 0, 1000), level(100, 0, 0, 1000)] }))!;
    expect(calm).toMatchObject({ load: 4, overall: 4.5 });
    expect(stressed).toMatchObject({ load: 4, overall: 4.5 });
    expect(calm.stressApdex.map((entry) => entry.apdex)).toEqual([null, null]);
  });

  it("leaves the load and the total out without the 10-user level, and grades nothing not measured", () => {
    const partial = gradePerformance(run({ operations: [stats("list", 1, 40)], levels: [level(50, 100, 0, 0)] }))!;
    expect(partial).toMatchObject({ responseTime: 5, load: null, overall: null });
    expect(gradePerformance(run({ notMeasured: "no scenario" }))).toBeNull();
  });

  it("writes a summary row with the stress levels without stars", () => {
    expect(gradeMarkdown("a/b", graded)).toBe(
      "| a/b | 2 | 1 | list 40 ms 5, search 90 ms 4, read 150 ms 3, create 1200 ms 0 | 5 | 0.95 Excellent | 50: 0.75 Fair, 100: 0.45 Unacceptable |"
    );
    expect(gradeMarkdown("c/d", null)).toBe("| c/d | - | - | - | - | - | - |");
  });
});

describe("the grade of a run on another setup", () => {
  it("is shown as what it would be, never as the official grade", () => {
    const variant = { name: "documented lean entry" as const, rule: [], switches: [], preflight: { leanPhp: true, trustedDomain: "", dataDirWritable: true, fullStackRequest: "" }, probe: { difference: null, v2Entry: "lean" }, entryCounts: {}, leanShare: 1, deviations: [] };
    const lean = run({ operations: [stats("list", 1, 40)], levels: [level(10, 1000, 0, 0)], deploymentVariant: variant });
    expect(gradeMarkdown("a/b", lean)).toBe("| a/b (documented lean entry, not graded) | would be: 5 | would be: 5 | list 40 ms 5 | would be: 5 | 1.00 Excellent | 50: -, 100: - |");
    expect(gradeMarkdown("a/b", run({ operations: [stats("list", 1, 40)], levels: [level(10, 1000, 0, 0)] }))).toBe("| a/b | 5 | 5 | list 40 ms 5 | 5 | 1.00 Excellent | 50: -, 100: - |");
  });
});
