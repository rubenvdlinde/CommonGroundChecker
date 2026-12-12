/**
 * Puts one benchmark run's results on top of the results branch as it is now,
 * for the store job when its push was rejected because another run pushed
 * first.
 *
 *   tsx scripts/benchmark/store-results.ts --worktree DIR --commit SHA
 *
 * DIR is a worktree of the results branch, already reset to its newest commit;
 * SHA is this run's own results commit. Every file the commit changed is
 * written again: a performance.json present on both sides becomes the union of
 * their runs (mergePerformanceFiles), so no run's result is lost; any other
 * file (the run's own summary, a runner.json, a log) is this run's version; a
 * file the commit deleted is deleted. Prints what it did.
 */
import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { mergePerformanceFiles, parsePerformanceFile } from "../../src/lib/performance/check";

function git(dir: string, args: string[]): string {
  const result = spawnSync("git", ["-C", dir, ...args], { encoding: "utf-8", maxBuffer: 256 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr.trim()}`);
  return result.stdout;
}

async function main(argv: string[]): Promise<void> {
  const option: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 2) option[argv[i].replace(/^--/, "")] = argv[i + 1];
  const dir = option.worktree;
  const commit = option.commit;
  if (!dir || !commit) throw new Error("--worktree and --commit are needed");
  const changes = git(dir, ["diff-tree", "--no-commit-id", "--name-status", "-r", "--no-renames", `${commit}^`, commit])
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status, ...rest] = line.split("\t");
      return { status, file: rest.join("\t") };
    });
  for (const { status, file } of changes) {
    const target = path.join(dir, file);
    if (status === "D") {
      await rm(target, { force: true });
      process.stdout.write(`deleted ${file}\n`);
      continue;
    }
    const ours = git(dir, ["show", `${commit}:${file}`]);
    let content = ours;
    if (path.basename(file) === "performance.json") {
      const theirs = await readFile(target, "utf-8").catch(() => null);
      if (theirs !== null) {
        const merged = mergePerformanceFiles(parsePerformanceFile(theirs), parsePerformanceFile(ours));
        content = `${JSON.stringify(merged, null, 1)}\n`;
        process.stdout.write(`merged ${file}: ${merged.runs.length} runs\n`);
      }
    }
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content);
  }
}

main(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`store-results: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(2);
});
