/**
 * Says per planned component whether this workflow run measured it, for the
 * store job's summary.
 *
 *   tsx scripts/benchmark/this-run.ts --data DIR --earlier DIR --run-id ID --expected-cpu MODEL --plan FILE
 *
 * Reads <data>/repositories/<repo>/performance.json (from this run's artifacts)
 * and runner.json, and <earlier>/repositories/<repo>/performance.json (what the
 * results branch held before this run). Prints one JSON line per component:
 * { url, measured, reason, earlier }. A component this run did not measure gets
 * the earlier file back in <data>, so its history stays on the results branch;
 * the summary shows it only as an earlier result.
 */
import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { parsePerformanceFile } from "../../src/lib/performance/check";
import { thisRunResult } from "../../src/lib/performance/thisRun";

async function readText(file: string): Promise<string | null> {
  try {
    return await readFile(file, "utf-8");
  } catch {
    return null;
  }
}

async function main(argv: string[]): Promise<void> {
  const option: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith("--") || argv[i + 1] === undefined) throw new Error(`bad argument ${argv[i]}`);
    option[argv[i].slice(2)] = argv[i + 1];
  }
  for (const name of ["data", "earlier", "run-id", "plan"]) if (!option[name]) throw new Error(`--${name} is needed`);
  const plan = (await readFile(option.plan, "utf-8"))
    .split("\n")
    .filter((line) => line.trim().startsWith("{"))
    .map((line) => JSON.parse(line) as { url: string; deployment: string | null; notMeasured: string | null });
  for (const entry of plan) {
    if (entry.deployment === null || entry.notMeasured) continue;
    const rel = path.join("repositories", entry.url.replace(/^https?:\/\//, ""));
    const file = path.join(option.data, rel, "performance.json");
    const runner = JSON.parse((await readText(path.join(option.data, rel, "runner.json"))) ?? "null") as { cpuModel?: string } | null;
    const current = parsePerformanceFile(await readText(file));
    const earlierFile = path.join(option.earlier, rel, "performance.json");
    const earlier = parsePerformanceFile(await readText(earlierFile));
    const result = thisRunResult(current, option["run-id"], runner, option["expected-cpu"] || null);
    if (result.measured) {
      process.stdout.write(`${JSON.stringify({ url: entry.url, measured: true, reason: null, earlier: null })}\n`);
      continue;
    }
    // Whatever the artifact held is not this run's; the branch keeps the file it had before.
    await rm(file, { force: true });
    if (earlier) {
      await mkdir(path.dirname(file), { recursive: true });
      await copyFile(earlierFile, file);
    }
    const earlierRun = thisRunResult(earlier, option["run-id"], null, null);
    process.stdout.write(
      `${JSON.stringify({ url: entry.url, measured: false, reason: result.reason, earlier: (earlierRun.measured ? null : earlierRun.earlier) ?? result.earlier })}\n`
    );
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`this-run: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(2);
});
