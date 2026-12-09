import { describe, expect, it } from "vitest";
import { parseK6Summary, parseMemoryMb } from "@/lib/performance/k6Summary";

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

describe("parseMemoryMb", () => {
  it("reads the used part of docker stats", () => {
    expect(parseMemoryMb("512.5MiB / 2GiB")).toBe(512.5);
    expect(parseMemoryMb("1.5GiB / 2GiB")).toBe(1536);
    expect(parseMemoryMb("2048KiB / 2GiB")).toBe(2);
    expect(parseMemoryMb("--")).toBe(0);
  });
});
