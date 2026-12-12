import { describe, expect, it } from "vitest";
import { compareWithReferences, p95Ratio, referenceMarkdown } from "@/lib/performance/reference";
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
