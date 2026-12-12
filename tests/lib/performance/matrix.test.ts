import { describe, expect, it } from "vitest";
import {
  CAPACITY_BAR,
  capacityFrom,
  capacityVus,
  cpuInWindow,
  describeCapacity,
  hostBusyBetween,
  judgeStep,
  k6Suspect,
  namedCauses,
  parseContainerStates,
  parseCpuPercent,
  parseOomKills,
  parseProcStat,
  phaseWindows,
  ratedOperations,
  scanLogForLimits,
  scenariosStart,
  stabilityOf,
  stepBreaks,
} from "@/lib/performance/matrix";
import type { PhaseStats } from "@/lib/performance/types";
import { stats } from "./fixtures";

function phase(overrides: Partial<PhaseStats> = {}): PhaseStats {
  return {
    phase: "rate40",
    requests: 1200,
    throughput: 40,
    errorRate: 0,
    p50Ms: 100,
    p95Ms: 300,
    p99Ms: 500,
    worstOperationP95Ms: 400,
    serverErrors: 0,
    clientErrors: 0,
    noResponse: 0,
    apdexCounts: { satisfied: 1000, tolerating: 200, frustrated: 0 },
    stability: { firstHalf: 40, secondHalf: 40, change: 0, unstable: false },
    ...overrides,
  };
}

describe("ratedOperations", () => {
  it("keeps the levels up to 10 virtual users, which the rating reads", () => {
    const ops = [stats("list", 1, 10), stats("list", 10, 20), stats("list", 50, 300), stats("list", 100, 900)];
    expect(ratedOperations(ops).map((op) => op.vus)).toEqual([1, 10]);
  });
});

describe("stabilityOf", () => {
  it("gives req/s per half and flags a drop of 15% or more", () => {
    expect(stabilityOf(600, 590, 60)).toEqual({ firstHalf: 20, secondHalf: 19.67, change: -0.017, unstable: false });
    expect(stabilityOf(600, 510, 60)).toMatchObject({ change: -0.15, unstable: true });
    expect(stabilityOf(600, 300, 60)).toMatchObject({ change: -0.5, unstable: true });
    expect(stabilityOf(600, 900, 60)).toMatchObject({ change: 0.5, unstable: false });
  });

  it("does not judge a half with too few requests", () => {
    expect(stabilityOf(10, 2, 60)).toEqual({ firstHalf: 0.33, secondHalf: 0.07, change: null, unstable: null });
  });
});

describe("capacity", () => {
  it("names every reason a step misses the bar", () => {
    expect(stepBreaks(40, phase())).toEqual([]);
    expect(stepBreaks(40, phase({ worstOperationP95Ms: 1000 }))).toEqual(["p95"]);
    expect(stepBreaks(40, phase({ errorRate: 0.01 }))).toEqual(["errors"]);
    expect(stepBreaks(40, phase({ throughput: 37.9 }))).toEqual(["rate"]);
    expect(stepBreaks(40, phase({ throughput: 38 }))).toEqual([]);
    expect(stepBreaks(40, phase({ throughput: 20, worstOperationP95Ms: 4000, errorRate: 0.2 }))).toEqual(["p95", "errors", "rate"]);
  });

  it("takes the highest step that passed before the first that did not", () => {
    const steps = [
      judgeStep(4, phase({ throughput: 4 }), 0),
      judgeStep(8, phase({ throughput: 8 }), 0),
      judgeStep(12, phase({ throughput: 9, worstOperationP95Ms: 1500 }), 12),
    ];
    const capacity = capacityFrom(steps);
    expect(capacity).toMatchObject({ reqPerSecond: 8, brokeAt: 12, broke: ["p95", "rate"], bar: CAPACITY_BAR });
    expect(describeCapacity(capacity)).toBe(
      "8 req/s; broke at 12 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 9 req/s, worst p95 1500 ms, 0% errors, 12 iterations dropped)"
    );
  });

  it("has no figure when the first step fails, and says when every step passed", () => {
    expect(capacityFrom([judgeStep(4, phase({ throughput: 4, errorRate: 0.5 }), 0)])).toMatchObject({ reqPerSecond: null, brokeAt: 4, broke: ["errors"] });
    const all = capacityFrom([judgeStep(4, phase({ throughput: 4 }), 0)]);
    expect(all).toMatchObject({ reqPerSecond: 4, brokeAt: null });
    expect(describeCapacity(all)).toBe("4 req/s (every step passed up to the cap)");
    expect(describeCapacity(null)).toBe("not measured");
  });

  it("sizes the virtual users of a step for the rate", () => {
    expect(capacityVus(4, 4)).toEqual({ preAllocated: 5, max: 10 });
    expect(capacityVus(40, 4)).toEqual({ preAllocated: 20, max: 80 });
    expect(capacityVus(400, 4)).toEqual({ preAllocated: 200, max: 400 });
  });
});

describe("k6 CPU", () => {
  it("reads docker stats and /proc/stat", () => {
    expect(parseCpuPercent("153.20%")).toBe(1.532);
    expect(parseCpuPercent("--")).toBeNull();
    const before = parseProcStat("cpu  100 0 100 800 0 0 0 0 0 0\ncpu0 1 2 3 4\n")!;
    const after = parseProcStat("cpu  200 0 200 900 0 0 0 0 0 0\n")!;
    expect(before).toEqual({ idle: 800, total: 1000 });
    expect(hostBusyBetween(before, after)).toBe(0.667);
    expect(hostBusyBetween(after, after)).toBeNull();
    expect(parseProcStat("nothing")).toBeNull();
  });

  it("flags k6 at 80% of its 2 CPUs, or at one core on a host that is 95% busy", () => {
    expect(k6Suspect(1.6, 0.5)).toBe(true);
    expect(k6Suspect(1.59, 0.5)).toBe(false);
    expect(k6Suspect(1, 0.95)).toBe(true);
    expect(k6Suspect(0.99, 0.99)).toBe(false);
    expect(k6Suspect(null, 1)).toBe(false);
  });

  it("averages the samples inside a period", () => {
    const samples = [
      { at: 1000, k6Cores: 0.2, hostBusy: 0.3 },
      { at: 2000, k6Cores: 1.8, hostBusy: 0.9 },
      { at: 3000, k6Cores: 1.6, hostBusy: 1 },
      { at: 9000, k6Cores: 0.1, hostBusy: 0.1 },
    ];
    expect(cpuInWindow(samples, 1500, 3500)).toEqual({ meanCores: 1.7, peakCores: 1.8, hostBusy: 0.95, suspect: true });
    expect(cpuInWindow(samples, 4000, 5000)).toEqual({ meanCores: null, peakCores: null, hostBusy: null, suspect: false });
  });

  it("lines the periods up with the moment the scenarios started", () => {
    expect(scenariosStart('time="..." level=info msg="cgc-scenarios-start 1765530000123" source=console')).toBe(1765530000123);
    expect(scenariosStart("nothing")).toBeNull();
    expect(phaseWindows(0, 30, 60, [1, 10])).toEqual([
      { phase: "warmup", start: 0, end: 30000 },
      { phase: "vus1", start: 35000, end: 95000 },
      { phase: "vus10", start: 100000, end: 160000 },
    ]);
  });
});

describe("limits", () => {
  const inspect = JSON.stringify([
    { Id: "aaa", Name: "/p-nextcloud", RestartCount: 0, State: { OOMKilled: false, Status: "running", ExitCode: 0, FinishedAt: "0001-01-01T00:00:00Z" } },
    { Id: "bbb", Name: "/p-db", RestartCount: 2, State: { OOMKilled: true, Status: "exited", ExitCode: 137, FinishedAt: "2026-12-12T10:05:00Z" } },
    { Id: "ccc", Name: "/p-init", RestartCount: 0, State: { OOMKilled: false, Status: "exited", ExitCode: 0, FinishedAt: "2026-12-12T09:00:00Z" } },
  ]);

  it("reads OOM kills, restarts and stops during the load", () => {
    const states = parseContainerStates(inspect, Date.parse("2026-12-12T10:00:00Z"), { aaa: 3, bbb: null });
    expect(states).toEqual([
      { name: "p-nextcloud", oomKilled: false, oomKillEvents: 3, restarts: 0, status: "running", exitCode: 0, stoppedDuringLoad: false },
      { name: "p-db", oomKilled: true, oomKillEvents: null, restarts: 2, status: "exited", exitCode: 137, stoppedDuringLoad: true },
      { name: "p-init", oomKilled: false, oomKillEvents: null, restarts: 0, status: "exited", exitCode: 0, stoppedDuringLoad: false },
    ]);
    expect(parseContainerStates("not json", 0)).toEqual([]);
    expect(parseOomKills("low 0\nhigh 0\nmax 4\noom 2\noom_kill 2\n")).toBe(2);
    expect(parseOomKills("")).toBeNull();
  });

  it("counts the limits a log names", () => {
    const log = [
      "2026-12-12 FATAL:  sorry, too many clients already",
      "2026-12-12 FATAL:  sorry, too many clients already",
      "WARNING C-0x1: (nodb)/(nouser)@1.2.3.4:5 pooler error: no more connections allowed (max_client_conn)",
      "[mpm_prefork:error] [pid 1] AH00161: server reached MaxRequestWorkers setting, consider raising the MaxRequestWorkers setting",
      "PHP Fatal error:  Allowed memory size of 536870912 bytes exhausted",
      "*** uWSGI listen queue of socket \":8000\" (fd: 3) full !!! (101/100) ***",
      "GET /status.php 200",
    ].join("\n");
    const events = scanLogForLimits("p-x", log);
    expect(events.map((event) => [event.limit, event.count])).toEqual([
      ["Postgres connection limit", 2],
      ["PgBouncer client limit", 1],
      ["PgBouncer pool wait timeout", 1],
      ["Apache MaxRequestWorkers reached", 1],
      ["PHP memory_limit exhausted", 1],
      ["uWSGI listen queue full", 1],
    ]);
    expect(events[0].example).toBe("2026-12-12 FATAL:  sorry, too many clients already");
    expect(scanLogForLimits("p-x", "all fine\n")).toEqual([]);
  });

  it("names every cause in words", () => {
    const states = parseContainerStates(inspect, Date.parse("2026-12-12T10:00:00Z"), { aaa: 3 });
    const causes = namedCauses(states, [{ container: "p-db", limit: "Postgres connection limit", count: 2, example: "too many clients" }], [
      { vus: 50, serverErrors: 0, noResponse: 0 },
      { vus: 100, serverErrors: 12, noResponse: 3 },
    ]);
    expect(causes).toEqual([
      "p-nextcloud: 3 process(es) killed for memory (cgroup oom_kill)",
      "p-db was killed for memory (OOMKilled)",
      "p-db restarted 2 time(s)",
      "p-db stopped during the load (exited, exit 137)",
      "p-db: Postgres connection limit, 2 log line(s), first: too many clients",
      "12 5xx response(s) at 100 VUs",
      "3 request(s) without a response (timeout or refused) at 100 VUs",
    ]);
    expect(namedCauses([], [], [{ vus: 10, serverErrors: 0, noResponse: 0 }])).toEqual([]);
  });
});
