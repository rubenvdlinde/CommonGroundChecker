import { describe, expect, it } from "vitest";
import { describeEarlier, thisRunResult } from "@/lib/performance/thisRun";
import { run } from "./fixtures";

describe("thisRunResult", () => {
  const ours = run({ runId: "222" });
  const older = run({ runId: "111", measuredAt: "2026-12-12T11:00:00.000Z", ref: "refs/heads/main", commit: "2fa5dca7fd8c".padEnd(40, "0") });

  it("takes the newest run when this workflow run measured it", () => {
    expect(thisRunResult({ schemaVersion: 1, runs: [ours, older] }, "222", null, "Neoverse-N2")).toEqual({ measured: true, run: ours });
  });

  it("finds this run's result also when a parallel run stored a newer one beside it", () => {
    const newer = run({ runId: "333", measuredAt: "2026-12-13T00:00:00.000Z" });
    expect(thisRunResult({ schemaVersion: 1, runs: [newer, ours, older] }, "222", null, "Neoverse-N2")).toEqual({ measured: true, run: ours });
  });

  it("never passes an earlier run off as this run's, and says the CPU guard stopped the job", () => {
    const result = thisRunResult({ schemaVersion: 1, runs: [older] }, "222", { cpuModel: "Neoverse-V3" }, "Neoverse-N2");
    expect(result).toEqual({
      measured: false,
      reason: "CPU guard: the job got a Neoverse-V3 runner, not Neoverse-N2",
      earlier: { runId: "111", measuredAt: "2026-12-12T11:00:00.000Z", commit: older.commit, ref: "refs/heads/main" },
    });
    expect(describeEarlier(result.measured ? null : result.earlier)).toBe("run 111, 2026-12-12, refs/heads/main 2fa5dca7fd8c");
  });

  it("calls any other missing result a failed job, also a run without a run id", () => {
    const legacy = run();
    expect(thisRunResult({ schemaVersion: 1, runs: [legacy] }, "222", { cpuModel: "Neoverse-N2" }, "Neoverse-N2")).toMatchObject({
      measured: false,
      reason: "the job failed or timed out before it measured",
      earlier: { runId: null },
    });
    expect(thisRunResult(null, "222", null, "Neoverse-N2")).toEqual({ measured: false, reason: "the job failed or timed out before it measured", earlier: null });
    expect(describeEarlier(null)).toBe("none");
  });
});
