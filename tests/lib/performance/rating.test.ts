import { describe, expect, it } from "vitest";
import {
  comparisonKey,
  errorRateRating,
  latencyRating,
  likeForLike,
  overallErrorRate,
  peakOperations,
  ratePerformance,
} from "@/lib/performance/rating";
import { run, stats } from "./fixtures";

describe("latency rating", () => {
  it("hits the anchors exactly", () => {
    expect(latencyRating(100)).toBe(5.5);
    expect(latencyRating(200)).toBe(4.5);
    expect(latencyRating(500)).toBe(3);
    expect(latencyRating(1000)).toBe(1.5);
    expect(latencyRating(2000)).toBe(0.5);
  });

  it("caps at both ends", () => {
    expect(latencyRating(5)).toBe(5.5);
    expect(latencyRating(60_000)).toBe(0.5);
  });

  it("runs with the logarithm between anchors", () => {
    // 141 ms is the geometric middle of 100 and 200 ms.
    expect(latencyRating(Math.sqrt(100 * 200))).toBe(5);
    expect(latencyRating(300)).toBeGreaterThan(3);
    expect(latencyRating(300)).toBeLessThan(4.5);
  });
});

describe("error rate rating", () => {
  it("rates none at 5.5 and 10% or more at 0.5", () => {
    expect(errorRateRating(0)).toBe(5.5);
    expect(errorRateRating(0.001)).toBe(4.5);
    expect(errorRateRating(0.01)).toBe(3);
    expect(errorRateRating(0.05)).toBe(1.5);
    expect(errorRateRating(0.5)).toBe(0.5);
  });

  it("weighs the error rate by the requests of each operation", () => {
    expect(overallErrorRate([stats("list", 10, 1, 0.1, 100), stats("read", 10, 1, 0, 900)])).toBeCloseTo(0.01);
    expect(overallErrorRate([])).toBe(0);
  });
});

describe("ratePerformance", () => {
  it("rates the operations at the highest number of virtual users only", () => {
    expect(peakOperations(run().operations).map((item) => item.operation)).toEqual(["list", "search", "read", "create"]);
    const rated = ratePerformance(run())!;
    expect(rated.byOperation).toEqual({ list: 5.5, search: 4.5, read: 3, create: 1.5 });
    expect(rated.responseTime).toBe(3.6);
    expect(rated.errorRate).toBe(5.5);
    // (3.6 x 3 + 5.5) / 4
    expect(rated.rating).toBe(4.1);
  });

  it("returns null without operations", () => {
    expect(ratePerformance({ operations: [] })).toBeNull();
  });
});

describe("like for like", () => {
  it("compares runs with the same scenario, dataset, limits, load and runner", () => {
    expect(likeForLike(run(), run({ commit: "b".repeat(40) }))).toBe(true);
    expect(likeForLike(run(), run({ dataset: { objects: 10000, seed: "cgc-benchmark-1" } }))).toBe(false);
    expect(likeForLike(run(), run({ limits: { cpus: 4, memoryMb: 2048 } }))).toBe(false);
    expect(likeForLike(run(), run({ runnerVersion: "2.0.0" }))).toBe(false);
    expect(likeForLike(run(), run({ scenario: { id: "zgw-zaken", version: "2", title: "", generic: false } }))).toBe(false);
  });

  it("has no key for a run that did not measure", () => {
    expect(comparisonKey(run({ notMeasured: "no compose file" }))).toBeNull();
  });
});

describe("comparisonKey with Nextcloud settings", () => {
  it("stays the same for a default run and differs for a run with a setting", () => {
    const plain = comparisonKey(run())!;
    expect(comparisonKey(run({ nextcloudConfig: [] }))).toBe(plain);
    expect(comparisonKey(run({ nextcloudConfig: [{ scope: "system", key: "dbpersistent", value: "true", type: "boolean" }] }))).toBe(`${plain}|config:dbpersistent=true (system)`);
  });
});

describe("comparisonKey with the lean entry", () => {
  it("gets a suffix of its own", () => {
    const plain = comparisonKey(run())!;
    const variant = { name: "documented lean entry" as const, rule: [], switches: [], preflight: { leanPhp: true, trustedDomain: "", dataDirWritable: true, fullStackRequest: "" }, probe: { difference: null, v2Entry: "lean" }, entryCounts: {}, leanShare: 1, deviations: [] };
    expect(comparisonKey(run({ deploymentVariant: variant }))).toBe(`${plain}|variant:documented lean entry`);
  });
});
