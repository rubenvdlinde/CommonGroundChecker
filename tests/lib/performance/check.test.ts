import { describe, expect, it } from "vitest";
import { addRun, checkPerformance, currentRun, mergePerformanceFiles, parsePerformanceFile } from "@/lib/performance/check";
import { computeRatings, criterionRating } from "@/lib/ratings";
import { DEFAULT_CRITERION_CONFIG_BY_CHECK_ID } from "@/lib/checkers/config";
import { level, run, stats } from "./fixtures";

const NOW = new Date("2026-12-10T00:00:00Z");
const COMMIT = "a".repeat(40);

describe("checkPerformance", () => {
  it("is not measured without a benchmark, and counts in no rating", () => {
    const result = checkPerformance(null, { commit: COMMIT, now: NOW });
    expect(result.status).toBe("info");
    expect(result.message).toMatch(/^Not measured: no benchmark/);
    expect(criterionRating(result)).toBeNull();
  });

  it("rates a run of the scanned commit", () => {
    const result = checkPerformance({ schemaVersion: 1, runs: [run()] }, { commit: COMMIT, now: NOW });
    expect(result.rating).toBe(4.3);
    expect(result.status).toBe("pass");
    expect(result.starRating).toBe(4);
    expect(result.aspectRatings).toEqual({ grade: 4.3, "response-time": 4.5, load: 4 });
    expect(result.message).toContain("Grade 4.3 of 5");
    expect(result.message).toContain("list p95 40 ms");
    expect(result.message).toContain("Apdex 0.88 Good at 10 virtual users");
    expect(result.performance?.commit).toBe(COMMIT);
  });

  it("grades 1 and 10 virtual users and shows the heavier levels without grading them", () => {
    const heavy = run();
    heavy.operations.push(stats("list", 50, 5000, 0.5), stats("list", 100, 9000, 0.9));
    const result = checkPerformance({ schemaVersion: 1, runs: [heavy] }, { commit: COMMIT, now: NOW });
    expect(result.rating).toBe(4.3);
    expect(result.aspectRatings).toEqual({ grade: 4.3, "response-time": 4.5, load: 4 });
    expect(result.evidence).toContain("Stress at 50 virtual users, not graded: Apdex 0.25 Unacceptable");
    expect(result.evidence).toContain("Stress at 100 virtual users, not graded: Apdex 0.13 Unacceptable");
  });

  it("names a generic scenario as such, with the operations it measured", () => {
    const generic = run({
      scenario: { id: "generic-openapi-get", version: "1", title: "Generic read", generic: true },
      operations: [stats("list", 1, 40), stats("list", 10, 100)],
    });
    const result = checkPerformance({ schemaVersion: 1, runs: [generic] }, { commit: COMMIT, now: NOW });
    expect(result.message).toContain("generic: no standard API, only the operations it can read (list)");
  });

  it("shows capacity without grading it", () => {
    const capacity = { reqPerSecond: 50, brokeAt: 60, broke: ["p95" as const], bar: "bar", steps: [] };
    const result = checkPerformance({ schemaVersion: 1, runs: [run({ capacity })] }, { commit: COMMIT, now: NOW });
    expect(result.message).toContain("capacity 50 req/s, shown, not graded");
    expect(result.evidence).toContain("Capacity, not graded: 50 req/s, broke at 60 req/s");
    expect(result.rating).toBe(4.3);
  });

  it("shows a run from before the grade existed as not graded, without a crash", () => {
    const before = run({ levels: undefined });
    const result = checkPerformance({ schemaVersion: 1, runs: [before] }, { commit: COMMIT, now: NOW });
    expect(result.status).toBe("info");
    expect(result.rating).toBeUndefined();
    expect(result.message).toMatch(/^Not graded: this benchmark ran before the grade existed/);
    expect(result.performance).toBe(before);
    expect(criterionRating(result)).toBeNull();
    const noOperations = checkPerformance({ schemaVersion: 1, runs: [run({ levels: undefined, operations: [stats("list", 10, 100)] })] }, { commit: COMMIT, now: NOW });
    expect(noOperations.message).toMatch(/^Not graded: the benchmark has no operation measured at 1 virtual user/);
  });

  it("keeps a run of another commit for eight days, and says so", () => {
    const other = checkPerformance({ schemaVersion: 1, runs: [run()] }, { commit: "b".repeat(40), now: NOW });
    expect(other.rating).toBe(4.3);
    expect(other.message).toContain("not the scanned commit");
    const old = checkPerformance(
      { schemaVersion: 1, runs: [run({ measuredAt: "2026-11-20T00:00:00Z" })] },
      { commit: "b".repeat(40), now: NOW }
    );
    expect(old.status).toBe("info");
    expect(old.message).toMatch(/more than 8 days ago/);
  });

  it("ignores runs of another runner version", () => {
    const result = checkPerformance({ schemaVersion: 1, runs: [run({ runnerVersion: "0.9.0" })] }, { commit: COMMIT, now: NOW });
    expect(result.status).toBe("info");
    expect(result.message).toContain("runner 0.9.0");
  });

  it("passes on the reason of a run that could not measure", () => {
    const result = checkPerformance(
      { schemaVersion: 1, runs: [run({ notMeasured: "the repository has no compose file.", operations: [] })] },
      { commit: COMMIT, now: NOW }
    );
    expect(result.message).toBe("Not measured: the repository has no compose file.");
    expect(result.performance?.notMeasured).toBe("the repository has no compose file.");
  });

  it("warns and fails on slow runs", () => {
    const slow = (p95Ms: number, apdexCounts = { satisfied: 800, tolerating: 150, frustrated: 50 }) =>
      run({
        operations: (["list", "search", "read", "create"] as const).map((operation) => stats(operation, 1, p95Ms)),
        levels: [level(10, apdexCounts)],
      });
    // 1 star for response time and 4 for load: 2.5 capped at the weaker + 1 = 2, a warning.
    const warn = checkPerformance({ schemaVersion: 1, runs: [slow(700)] }, { commit: COMMIT, now: NOW });
    expect(warn.rating).toBe(2);
    expect(warn.status).toBe("warn");
    // 0 stars for response time and 1 for load: 0.5, a failure.
    const fail = checkPerformance({ schemaVersion: 1, runs: [slow(5000, { satisfied: 0, tolerating: 0, frustrated: 100 })] }, { commit: COMMIT, now: NOW });
    expect(fail.rating).toBe(0.5);
    expect(fail.status).toBe("fail");
  });
});

describe("the Performance category in the overall rating", () => {
  const config = { criterionConfigByCheckId: DEFAULT_CRITERION_CONFIG_BY_CHECK_ID };
  const other = { id: "license", status: "pass" as const };

  it("counts a measured benchmark with its weight", () => {
    const measured = checkPerformance({ schemaVersion: 1, runs: [run()] }, { commit: COMMIT, now: NOW });
    const ratings = computeRatings([other, measured], config);
    expect(ratings.categoryRatings.Performance).toBe(4.3);
    expect(ratings.aspectRatings.grade.rating).toBe(4.3);
    expect(ratings.aspectRatings["response-time"].rating).toBe(4.5);
    expect(ratings.aspectRatings.load.rating).toBe(4);
    // Governance 5.5 at 0.09, Performance 4.3 at 0.1
  });

  it("leaves a component that is not measured out of the category, not at 0", () => {
    const ratings = computeRatings([other, checkPerformance(null, { commit: COMMIT, now: NOW })], config);
    expect(ratings.categoryRatings.Performance).toBeNull();
    expect(ratings.rating).toBe(5.5);
  });
});

describe("addRun", () => {
  it("replaces the run of the same commit and runner, newest first, and keeps at most ten", () => {
    let file = addRun(null, run({ measuredAt: "2026-12-01T00:00:00Z" }));
    file = addRun(file, run({ measuredAt: "2026-12-02T00:00:00Z" }));
    expect(file.runs).toHaveLength(1);
    expect(file.runs[0].measuredAt).toBe("2026-12-02T00:00:00Z");
    for (let day = 3; day < 20; day += 1) {
      file = addRun(file, run({ commit: String(day).padStart(40, "c"), measuredAt: `2026-12-${String(day).padStart(2, "0")}T00:00:00Z` }));
    }
    expect(file.runs).toHaveLength(10);
    expect(file.runs[0].measuredAt).toBe("2026-12-19T00:00:00Z");
    expect(currentRun(file)?.measuredAt).toBe("2026-12-19T00:00:00Z");
  });
});

describe("runs with Nextcloud settings", () => {
  const flagged = run({ measuredAt: "2026-12-12T09:00:00.000Z", nextcloudConfig: [{ scope: "system", key: "openregister.lean_boot", value: "true", type: "boolean" }] });
  const plain = run({ measuredAt: "2026-12-11T09:00:00.000Z" });

  it("never count as the current run, so a feature flag cannot pass as a default run", () => {
    expect(currentRun({ schemaVersion: 1, runs: [flagged, plain] })).toBe(plain);
    expect(currentRun({ schemaVersion: 1, runs: [flagged] })).toBeNull();
  });

  it("are kept beside the default run of the same commit", () => {
    const file = addRun(addRun(null, plain), flagged);
    expect(file.runs).toEqual([flagged, plain]);
    expect(addRun(file, run({ measuredAt: "2026-12-12T10:00:00.000Z" })).runs.length).toBe(2);
  });
});

describe("runs with the documented lean entry", () => {
  const variant = {
    name: "documented lean entry" as const,
    rule: ["RewriteEngine On"],
    switches: [],
    preflight: { leanPhp: true, trustedDomain: "nextcloud listed", dataDirWritable: true, fullStackRequest: "x" },
    probe: { difference: null, v2Entry: "lean-minimal" },
    entryCounts: {},
    leanShare: 1,
    deviations: [],
  };
  const lean = run({ measuredAt: "2026-12-12T09:00:00.000Z", deploymentVariant: variant });
  const plain = run({ measuredAt: "2026-12-11T09:00:00.000Z" });

  it("never count as the current run, so the official grade and rating stay on the default setup", () => {
    expect(currentRun({ schemaVersion: 1, runs: [lean, plain] })).toBe(plain);
    expect(currentRun({ schemaVersion: 1, runs: [lean] })).toBeNull();
    expect(checkPerformance({ schemaVersion: 1, runs: [lean] }, { commit: COMMIT, now: NOW }).status).toBe("info");
  });

  it("are kept beside the default run of the same commit", () => {
    expect(addRun(addRun(null, plain), lean).runs).toEqual([lean, plain]);
  });
});

describe("parsePerformanceFile", () => {
  it("reads a stored file", () => {
    const file = { schemaVersion: 1 as const, runs: [run()] };
    expect(parsePerformanceFile(JSON.stringify(file))).toEqual(file);
  });

  it("treats an absent, empty or invalid file as absent, so a crashed run does not stop the next one", () => {
    for (const text of [null, undefined, "", "  \n", "{", "null", "[]", '"text"', "{}", '{"runs": null}', '{"runs": [null]}', '{"runs": [1]}']) {
      expect(parsePerformanceFile(text)).toBeNull();
    }
  });

  it("lets addRun start a new file after an empty one", () => {
    expect(addRun(parsePerformanceFile(""), run()).runs).toHaveLength(1);
  });
});

describe("mergePerformanceFiles", () => {
  it("keeps the runs of both versions, once each, newest first", () => {
    const shared = run({ runId: "1", measuredAt: "2026-12-10T09:00:00.000Z" });
    const plain = run({ runId: "2", measuredAt: "2026-12-12T09:00:00.000Z" });
    const lean = run({ runId: "3", measuredAt: "2026-12-12T09:05:00.000Z", nextcloudConfig: [{ scope: "system", key: "x", value: "1", type: "integer" }] });
    const merged = mergePerformanceFiles({ schemaVersion: 1, runs: [plain, shared] }, { schemaVersion: 1, runs: [lean, shared] });
    expect(merged.runs.map((entry) => entry.runId)).toEqual(["3", "2", "1"]);
    expect(mergePerformanceFiles(null, { schemaVersion: 1, runs: [plain] }).runs).toEqual([plain]);
    expect(mergePerformanceFiles({ schemaVersion: 1, runs: [plain, lean, shared] }, null, 2).runs).toHaveLength(2);
  });
});
