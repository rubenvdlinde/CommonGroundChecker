import { describe, expect, it } from "vitest";
import { droppedIterations, parseK6Summary, parseMemoryMb, parsePhase, parseStepOperations } from "@/lib/performance/k6Summary";

describe("parseK6Summary", () => {
  const summary = {
    metrics: {
      "http_req_duration{phase:vus10,op:list}": { values: { avg: 50, "p(50)": 40, "p(95)": 120.44, "p(99)": 300, count: 600 } },
      "http_reqs{phase:vus10,op:list}": { values: { count: 600, rate: 2 } },
      "http_req_failed{phase:vus10,op:list}": { values: { rate: 0.005 } },
      "http_req_duration{op:read,phase:vus1}": { values: { "p(50)": 10, "p(95)": 20, "p(99)": 30 } },
      "http_reqs{op:read,phase:vus1}": { values: { count: 120 } },
      "http_req_failed{op:create}": { values: { rate: 0.02 } },
      http_req_duration: { values: { "p(95)": 999 } },
    },
    setup_data: { zaaktype: "http://web/zt/1" },
  };

  it("reads each operation per number of virtual users, whatever the tag order", () => {
    const parsed = parseK6Summary(summary, [1, 10], 60);
    expect(parsed.operations).toEqual([
      { operation: "read", vus: 1, requests: 120, throughput: 2, errorRate: 0, p50Ms: 10, p95Ms: 20, p99Ms: 30 },
      { operation: "list", vus: 10, requests: 600, throughput: 10, errorRate: 0.005, p50Ms: 40, p95Ms: 120.4, p99Ms: 300 },
    ]);
    expect(parsed.setupData).toEqual({ zaaktype: "http://web/zt/1" });
    expect(parsed.seedErrorRate).toBe(0.02);
  });

  it("reads the --summary-export shape, which has no values wrapper", () => {
    const exported = {
      metrics: {
        "http_req_duration{phase:vus10,op:read}": { "p(50)": 5, "p(95)": 9, "p(99)": 12 },
        "http_reqs{phase:vus10,op:read}": { count: 60 },
        "http_req_failed{phase:vus10,op:read}": { value: 0 },
      },
    };
    expect(parseK6Summary(exported, [10], 60).operations[0]).toMatchObject({ operation: "read", p95Ms: 9, requests: 60, throughput: 1 });
  });

  it("returns nothing for an empty summary", () => {
    expect(parseK6Summary(null, [10])).toEqual({ operations: [], setupData: null, seedErrorRate: null });
  });
});

describe("parsePhase", () => {
  const summary = {
    metrics: {
      "http_req_duration{phase:vus50}": { values: { "p(50)": 300, "p(95)": 900.04, "p(99)": 1500 } },
      "http_reqs{phase:vus50}": { values: { count: 1200, rate: 3 } },
      "http_req_failed{phase:vus50}": { values: { rate: 0.025 } },
      "http_reqs{phase:vus50,half:1}": { values: { count: 700 } },
      "http_reqs{half:2,phase:vus50}": { values: { count: 500 } },
      "cgc_failures{phase:vus50,class:5xx}": { values: { count: 25 } },
      "cgc_failures{phase:vus50,class:none}": { values: { count: 5 } },
      "cgc_apdex{phase:vus50,zone:s}": { values: { count: 600 } },
      "cgc_apdex{phase:vus50,zone:t}": { values: { count: 400 } },
      "cgc_apdex{phase:vus50,zone:f}": { values: { count: 200 } },
      "http_req_duration{phase:vus50,op:list}": { values: { "p(50)": 300, "p(95)": 800, "p(99)": 900 } },
      "http_reqs{phase:vus50,op:list}": { values: { count: 600 } },
      "http_req_duration{phase:vus50,op:create}": { values: { "p(50)": 400, "p(95)": 1300, "p(99)": 1600 } },
      "http_reqs{phase:vus50,op:create}": { values: { count: 600 } },
      "dropped_iterations{scenario:rate40}": { values: { count: 7 } },
    },
  };

  it("reads every request of a phase together: errors per class, halves, Apdex zones and the worst operation", () => {
    expect(parsePhase(summary, "vus50", 60)).toEqual({
      phase: "vus50",
      requests: 1200,
      throughput: 20,
      errorRate: 0.025,
      p50Ms: 300,
      p95Ms: 900,
      p99Ms: 1500,
      worstOperationP95Ms: 1300,
      serverErrors: 25,
      clientErrors: 0,
      noResponse: 5,
      apdexCounts: { satisfied: 600, tolerating: 400, frustrated: 200 },
      stability: { firstHalf: 23.33, secondHalf: 16.67, change: -0.286, unstable: true },
    });
  });

  it("returns null for a phase without requests", () => {
    expect(parsePhase(summary, "vus100", 60)).toBeNull();
  });

  it("reads the operations of a step and the iterations k6 dropped", () => {
    expect(parseStepOperations(summary, "vus50", 60).map((op) => [op.operation, op.throughput])).toEqual([
      ["list", 10],
      ["create", 10],
    ]);
    expect(droppedIterations(summary, "rate40")).toBe(7);
    expect(droppedIterations(summary, "rate50")).toBe(0);
  });
});

describe("parseMemoryMb", () => {
  it("reads the used part of docker stats", () => {
    expect(parseMemoryMb("512.5MiB / 2GiB")).toBe(512.5);
    expect(parseMemoryMb("1.5GiB / 2GiB")).toBe(1536);
    expect(parseMemoryMb("2048KiB / 2GiB")).toBe(2);
    expect(parseMemoryMb("--")).toBe(0);
  });
});
