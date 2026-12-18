import { describe, expect, it } from "vitest";
import { capacityFrom, judgeStep } from "@/lib/performance/matrix";
import { compareWithReferences, leanEntryMarkdown, levelMarkdown, p95Ratio, referenceMarkdown, setupComparisonMarkdown, stabilityCell, throughputRatio } from "@/lib/performance/reference";
import type { LevelStats } from "@/lib/performance/types";
import { run, stats } from "./fixtures";

const component = run({
  repoUrl: "https://github.com/ConductionNL/openregister",
  operations: [stats("list", 1, 50), stats("list", 10, 200), stats("read", 1, 40)],
});
const klant = run({
  repoUrl: "https://github.com/maykinmedia/open-klant",
  operations: [stats("list", 1, 100, 0, 600), stats("list", 10, 100), stats("create", 10, 300)],
});

describe("p95Ratio", () => {
  it("divides the reference's p95 by the component's", () => {
    expect(p95Ratio(50, 100)).toBe(2);
    expect(p95Ratio(300, 100)).toBe(0.33);
    expect(p95Ratio(null, 100)).toBeNull();
    expect(p95Ratio(50, null)).toBeNull();
    expect(p95Ratio(0, 100)).toBeNull();
  });
});

describe("compareWithReferences", () => {
  it("lines up every operation and VU count either side measured", () => {
    const rows = compareWithReferences(component, [{ url: "https://github.com/maykinmedia/open-klant", run: klant }], [1, 10]);
    expect(rows.map((row) => `${row.operation}@${row.vus}`)).toEqual(["list@1", "list@10", "read@1", "create@10"]);
    expect(rows[0]).toEqual({
      operation: "list",
      vus: 1,
      component: { p95Ms: 50, throughput: 1000 / 60, errorRate: 0 },
      references: [{ url: "https://github.com/maykinmedia/open-klant", p95Ms: 100, throughput: 10, errorRate: 0, ratio: 2 }],
    });
    expect(rows[1].references[0].ratio).toBe(0.5);
    expect(rows[2].references[0]).toMatchObject({ p95Ms: null, ratio: null });
    expect(rows[3].component.p95Ms).toBeNull();
  });

  it("counts a reference that was not measured or has no result as empty", () => {
    const rows = compareWithReferences(
      component,
      [
        { url: "a", run: run({ notMeasured: "it did not start", operations: [stats("list", 1, 10)] }) },
        { url: "b", run: null },
      ],
      [1]
    );
    expect(rows.map((row) => row.operation)).toEqual(["list", "read"]);
    expect(rows[0].references.map((cell) => cell.p95Ms)).toEqual([null, null]);
  });
});

describe("referenceMarkdown", () => {
  it("writes one table with the ratio per reference and names the ones not measured", () => {
    const markdown = referenceMarkdown(
      "https://github.com/ConductionNL/openregister",
      component,
      [
        { url: "https://github.com/maykinmedia/open-klant", run: klant },
        { url: "https://github.com/open-zaak/open-zaak", run: run({ notMeasured: "seeding failed" }) },
        { url: "https://github.com/x/y", run: null },
      ],
      [1, 10]
    );
    expect(markdown).toContain("### ConductionNL/openregister against the references on the same machine");
    expect(markdown).toContain(
      "| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio | x/y p95 ms | req/s | ratio |"
    );
    expect(markdown).toContain("| list | 1 | 50 | 16.7 | 100 | 10 | 2 | - | - | - | - | - | - |");
    expect(markdown).toContain("- open-zaak/open-zaak: not measured: seeding failed");
    expect(markdown).toContain("- x/y: no result (the job failed or timed out).");
  });

  it("names the CPU the runs had", () => {
    const machine = { cpuModel: "Neoverse-N2", cpus: 4, memoryMb: 16000, os: "Linux", docker: "28", k6: "1.4.2" };
    const markdown = referenceMarkdown("https://github.com/a/b", run({ machine }), [{ url: "https://github.com/c/d", run: run({ machine }) }], [1]);
    expect(markdown).toContain("CPU: Neoverse-N2");
  });

  it("names the ref and commit each run measured", () => {
    const markdown = referenceMarkdown(
      "https://github.com/a/b",
      run({ ref: "refs/heads/perf/xyz", commit: "1".repeat(40) }),
      [{ url: "https://github.com/c/d", run: run({ ref: null, commit: "2".repeat(40) }) }, { url: "https://github.com/e/f", run: null }],
      [1]
    );
    expect(markdown).toContain(`Commits: a/b refs/heads/perf/xyz ${"1".repeat(12)}, c/d scanned commit ${"2".repeat(12)}`);
  });

  it("says so when the component was not measured", () => {
    const markdown = referenceMarkdown("https://github.com/a/b", run({ notMeasured: "no scenario", operations: [] }), [{ url: "https://github.com/c/d", run: null }], [1]);
    expect(markdown).toContain("The component was not measured: no scenario.");
    expect(markdown).not.toContain("| operation |");
  });
});

function level(vus: number, throughput: number, overrides: Partial<LevelStats> = {}): LevelStats {
  return {
    phase: `vus${vus}`,
    vus,
    requests: throughput * 60,
    throughput,
    errorRate: 0,
    p50Ms: 100,
    p95Ms: 400,
    p99Ms: 800,
    worstOperationP95Ms: 500,
    serverErrors: 0,
    clientErrors: 0,
    noResponse: 0,
    apdexCounts: { satisfied: 0, tolerating: 0, frustrated: 0 },
    stability: { firstHalf: throughput, secondHalf: throughput, change: 0, unstable: false },
    ...overrides,
  };
}

describe("the load matrix in the summary", () => {
  const step = (target: number, throughput: number, p95 = 300) => judgeStep(target, { ...level(0, throughput), phase: `rate${target}`, worstOperationP95Ms: p95 }, 0);
  const own = run({
    levels: [level(10, 40), level(100, 30, { errorRate: 0.02, serverErrors: 12, stability: { firstHalf: 36, secondHalf: 24, change: -0.333, unstable: true }, k6Cpu: { meanCores: 1.7, peakCores: 1.9, hostBusy: 0.9, suspect: true } })],
    capacity: capacityFrom([step(40, 40), step(50, 49), step(60, 52, 1400)]),
    runLimits: { containers: [], logEvents: [], causes: ["12 5xx response(s) at 100 VUs"] },
  });
  const klant = run({
    levels: [level(10, 60), level(100, 60)],
    capacity: capacityFrom([step(40, 40), step(50, 50), step(60, 60), step(80, 80), step(100, 70, 2000)]),
    runLimits: { containers: [], logEvents: [], causes: [] },
  });

  it("divides the component's req/s by the reference's and writes the halves", () => {
    expect(throughputRatio(30, 60)).toBe(0.5);
    expect(throughputRatio(30, 0)).toBeNull();
    expect(stabilityCell(level(10, 40))).toBe("40 / 40");
    expect(stabilityCell(own.levels![1])).toBe("36 / 24 drops 33%");
    expect(stabilityCell(level(1, 1, { stability: { firstHalf: 0.3, secondHalf: 0.3, change: null, unstable: null } }))).toBe("0.3 / 0.3 (too few requests)");
    expect(stabilityCell(null)).toBe("-");
  });

  it("writes a row per level with the ratio, errors, 5xx and k6 suspect levels", () => {
    const lines = levelMarkdown("a/b", own, [{ url: "https://github.com/maykinmedia/open-klant", run: klant }], [1, 10, 100]);
    expect(lines[0]).toBe("| VUs | a/b req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |");
    expect(lines).toContain("| 10 | 40 | 100 / 400 / 800 | 0% | 0 | 40 / 40 | 60 | 0.67 | 400 | 0% | 60 / 60 |");
    expect(lines).toContain("| 100 | 30 (k6 suspect) | 100 / 400 / 800 | 2% | 12 | 36 / 24 drops 33% | 60 | 0.5 | 400 | 0% | 60 / 60 |");
    expect(lines.some((line) => line.startsWith("| 1 |"))).toBe(false);
  });

  it("adds the capacity with ratios and the limits each run ran into", () => {
    const markdown = referenceMarkdown("https://github.com/a/b", own, [{ url: "https://github.com/maykinmedia/open-klant", run: klant }, { url: "https://github.com/c/d", run: null }], [10, 100]);
    expect(markdown).toContain("#### Per level, every operation together");
    expect(markdown).toContain("#### Capacity");
    expect(markdown).toContain("| a/b | 50 | - | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 52 req/s, worst p95 1400 ms, 0% errors) |");
    expect(markdown).toContain("| maykinmedia/open-klant | 80 | 0.63 | 80 req/s; broke at 100 req/s:");
    expect(markdown).toContain("| c/d | - | - | not measured |");
    expect(markdown).toContain("- a/b: 12 5xx response(s) at 100 VUs");
    expect(markdown).toContain("  - k6 may have limited the load at 100 VUs (k6 1.7 cores)");
    expect(markdown).toContain("- maykinmedia/open-klant: no OOM kill, restart, logged limit, 5xx or lost request");
  });

  it("leaves the matrix sections out for runs without them", () => {
    const markdown = referenceMarkdown("https://github.com/a/b", run({ levels: undefined }), [{ url: "https://github.com/c/d", run: run({ levels: undefined }) }], [1, 10]);
    expect(markdown).not.toContain("#### Per level");
    expect(markdown).not.toContain("#### Capacity");
    expect(markdown).toContain("- a/b: not read");
  });
});

describe("a component another run measured", () => {
  it("is named as not measured in this run, and a flagged run says so", () => {
    const markdown = referenceMarkdown("https://github.com/a/b", null, [{ url: "https://github.com/c/d", run: run({ nextcloudConfig: [{ scope: "system", key: "x", value: "1", type: "integer" }] }) }], [1], "not measured in this run; last earlier result: run 111, 2026-12-12, main 2fa5dca7fd8c");
    expect(markdown).toContain("The component was not measured in this run; last earlier result: run 111, 2026-12-12, main 2fa5dca7fd8c.");
    expect(markdown).not.toContain("The component was not measured.");
    expect(markdown).toContain("Nextcloud config of c/d: x=1 (system). Not a default run.");
  });
});

describe("the documented lean entry in the summary", () => {
  const variant = {
    name: "documented lean entry" as const,
    rule: ["RewriteEngine On", "RewriteRule ^/?(?:index\\.php/)?apps/openregister/api/v2/objects/ /custom_apps/openregister/lean.php [QSA,END,E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]"],
    switches: ["occ config:app:set openregister lean_api_enabled --value=1"],
    preflight: { leanPhp: true, trustedDomain: "nextcloud listed", dataDirWritable: true, fullStackRequest: "the consumer probe" },
    probe: { difference: null, v2Entry: "lean-minimal" },
    entryCounts: { list: { leanMinimal: 600, lean: 0, none: 0 }, create: { leanMinimal: 0, lean: 600, none: 0 } },
    leanShare: 1,
    deviations: [],
  };

  it("labels the run as not graded and shows the header counts", () => {
    const lines = leanEntryMarkdown(variant);
    expect(lines[0]).toBe("**Measured with the documented lean entry (not graded; official grade uses the default setup).**");
    expect(lines).toContain("| list | 600 | 0 | 0 | 0 | not counted |");
    expect(lines).toContain("| create | 0 | 600 | 0 | 0 | not counted |");
    const withReasons = leanEntryMarkdown({ ...variant, reasons: { list: [{ reason: "no reason header", count: 600 }], create: [{ reason: "config unreadable", count: 600 }] } });
    expect(withReasons).toContain("| create | 0 | 600 | 0 | 0 | config unreadable 600 |");
    expect(withReasons).toContain("- create: 0 lean-minimal, 600 lean (reason: config unreadable 600)");
    expect(withReasons).toContain("- list: 600 lean-minimal, 0 lean (reason: no reason header 600)");
    expect(lines.join("\n")).toContain("Answers with a lean header: 100%; reads lean-minimal and creates lean, as the guide says.");
    const markdown = referenceMarkdown("https://github.com/ConductionNL/openregister", run({ deploymentVariant: variant, levels: [level(10, 40)] }), [{ url: "https://github.com/c/d", run: run() }], [1]);
    expect(markdown).toContain("**Measured with the documented lean entry");
    expect(markdown).toContain("| ConductionNL/openregister (documented lean entry, not graded) |");
  });

  it("sets the default run and the lean run of one commit side by side", () => {
    const plain = run({ runId: "1", levels: [level(10, 40)] });
    const lean = run({ runId: "2", levels: [level(10, 80)], deploymentVariant: variant });
    const lines = setupComparisonMarkdown("openregister", plain, lean, [10]);
    expect(lines[0]).toBe("#### openregister: default setup against documented lean entry");
    expect(lines[2]).toContain("(the same commit)");
    expect(lines).toContain("| 10 | 40 | 80 | 2 | 400 | 400 | - | - |");
    expect(lines.some((line) => line.startsWith("| openregister (default, official) |"))).toBe(true);
    expect(lines.some((line) => line.startsWith("| openregister (documented lean entry, not graded) | would be:"))).toBe(false);
    expect(setupComparisonMarkdown("x", plain, null, [10])).toEqual([]);
  });
});

describe("a lean run the lean entry does not apply to", () => {
  it("says so in the section and the grade row", () => {
    const variant = {
      name: "documented lean entry" as const,
      rule: ["RewriteEngine On"],
      switches: [],
      preflight: { leanPhp: true, trustedDomain: "nextcloud listed", dataDirWritable: true, fullStackRequest: "the consumer probe" },
      probe: { difference: null, v2Entry: "full", v2Reason: "event listeners" },
      applicable: false,
      notApplicableReason: "event listeners",
      entryCounts: { list: { leanMinimal: 0, lean: 0, full: 600, none: 0 } },
      reasons: { list: [{ reason: "event listeners", count: 600 }] },
      leanShare: 0,
      deviations: [],
    };
    const lines = leanEntryMarkdown(variant);
    expect(lines[0]).toBe(
      "**Measured with the documented lean entry set up, but it does not apply to this app: event listeners. lean.php handed the v2 requests to the full stack, so the load measured the full stack through v2 (not graded; official grade uses the default setup).**"
    );
    expect(lines.join("\n")).toContain("X-OpenRegister-Entry full (reason: event listeners).");
    expect(lines).toContain("| list | 0 | 0 | 600 | 0 | event listeners 600 |");
    const markdown = referenceMarkdown("https://github.com/ConductionNL/dossiq", run({ deploymentVariant: variant, levels: [level(10, 40)] }), [{ url: "https://github.com/c/d", run: run() }], [1]);
    expect(markdown).toContain("| ConductionNL/dossiq (lean entry set up, not applicable: event listeners, not graded) | - | would be: 4.5 |");
  });
});
