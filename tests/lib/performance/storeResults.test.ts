import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { run } from "./fixtures";

const ROOT = path.resolve(__dirname, "../../..");
const dir = mkdtempSync(path.join(os.tmpdir(), "cgc-store-"));
const git = (...args: string[]) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf-8" }).trim();
const file = (name: string, content: string) => {
  mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
  writeFileSync(path.join(dir, name), content);
};
const perf = (...runs: ReturnType<typeof run>[]) => `${JSON.stringify({ schemaVersion: 1, runs }, null, 1)}\n`;
const PERF = "repositories/github.com/ConductionNL/openregister/performance.json";

afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("store-results.ts", () => {
  it("replays a run's results on a branch another run pushed to first, keeping the runs of both", () => {
    git("init", "-q", "-b", "results");
    git("config", "user.email", "t@example.org");
    git("config", "user.name", "t");
    const earlier = run({ runId: "100", measuredAt: "2026-12-10T09:00:00.000Z" });
    file(PERF, perf(earlier));
    file("repositories/github.com/x/old.json", "old\n");
    git("add", "-A");
    git("commit", "-q", "-m", "base");
    const base = git("rev-parse", "HEAD");

    // This run: its own result, its summary, a removed file.
    const ours = run({ runId: "200", measuredAt: "2026-12-12T09:00:00.000Z" });
    file(PERF, perf(ours, earlier));
    file("benchmarks/2026-12-12-run-200/summary.md", "run 200\n");
    rmSync(path.join(dir, "repositories/github.com/x/old.json"));
    git("add", "-A");
    git("commit", "-q", "-m", "run 200");
    const oursCommit = git("rev-parse", "HEAD");

    // Another run pushed first.
    git("checkout", "-q", "-b", "theirs", base);
    const theirs = run({ runId: "300", measuredAt: "2026-12-12T09:05:00.000Z" });
    file(PERF, perf(theirs, earlier));
    file("benchmarks/2026-12-12-run-300/summary.md", "run 300\n");
    git("add", "-A");
    git("commit", "-q", "-m", "run 300");

    execFileSync("npx", ["tsx", path.join(ROOT, "scripts/benchmark/store-results.ts"), "--worktree", dir, "--commit", oursCommit], { cwd: ROOT, encoding: "utf-8" });

    const merged = JSON.parse(readFileSync(path.join(dir, PERF), "utf-8")) as { runs: Array<{ runId: string }> };
    expect(merged.runs.map((entry) => entry.runId)).toEqual(["300", "200", "100"]);
    expect(readFileSync(path.join(dir, "benchmarks/2026-12-12-run-200/summary.md"), "utf-8")).toBe("run 200\n");
    expect(readFileSync(path.join(dir, "benchmarks/2026-12-12-run-300/summary.md"), "utf-8")).toBe("run 300\n");
    expect(existsSync(path.join(dir, "repositories/github.com/x/old.json"))).toBe(false);
  }, 60_000);
});
