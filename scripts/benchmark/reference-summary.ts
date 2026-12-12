/**
 * Prints, per component, the same-machine comparison with the reference
 * components as markdown.
 *
 *   tsx scripts/benchmark/reference-summary.ts --data DIR --reference DIR [--vus 1,10] [--run-id ID] [--compare-run ID] --component URL... --with URL...
 *
 * The component's run is read from <data>/repositories/<host>/<owner>/<repo>/performance.json,
 * each reference's from <reference>/<component host/owner/repo>/repositories/<host>/<owner>/<repo>/performance.json,
 * where the benchmark job stored it with --results. With --run-id, a run that
 * another workflow run measured is shown as not measured in this run. With
 * --compare-run, each component's run of that other workflow run (read from the
 * same performance.json, which keeps a default run and a run on another setup
 * of a commit side by side) is set beside this run's in one table, such as the
 * default setup against the documented lean entry.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { referenceMarkdown, setupComparisonMarkdown, type ReferenceRun } from "../../src/lib/performance/reference";
import { isDefaultSetup } from "../../src/lib/performance/setup";
import { describeEarlier, thisRunResult } from "../../src/lib/performance/thisRun";
import { parsePerformanceFile } from "../../src/lib/performance/check";
import type { BenchmarkRun } from "../../src/lib/performance/types";
import { DEFAULT_LOAD } from "../../src/lib/performance/version";
import { normalizeRepositoryUrl } from "../../src/lib/staticSite/config";

async function latestRun(file: string, runId: string | null): Promise<{ run: BenchmarkRun | null; note: string | null }> {
  let text: string | null = null;
  try {
    text = await readFile(file, "utf-8");
  } catch {
    return { run: null, note: null };
  }
  const parsed = parsePerformanceFile(text);
  if (!runId) return { run: parsed?.runs[0] ?? null, note: null };
  const result = thisRunResult(parsed, runId, null, null);
  if (result.measured) return { run: result.run, note: null };
  return { run: null, note: `not measured in this run; last earlier result: ${describeEarlier(result.earlier)}` };
}

function repoDir(url: string): string {
  return url.replace(/^https?:\/\//, "");
}

async function main(argv: string[]): Promise<void> {
  let data = "data";
  let reference = "reference";
  let vus = DEFAULT_LOAD.vus;
  let runId: string | null = null;
  let compareRun: string | null = null;
  const components: string[] = [];
  const references: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (value === undefined) throw new Error(`${flag} needs a value`);
    if (flag === "--data") data = value;
    else if (flag === "--reference") reference = value;
    else if (flag === "--vus") vus = value.split(",").map(Number);
    else if (flag === "--run-id") runId = value;
    else if (flag === "--compare-run") compareRun = value;
    else if (flag === "--component") components.push(normalizeRepositoryUrl(value));
    else if (flag === "--with") references.push(normalizeRepositoryUrl(value));
    else throw new Error(`unknown argument ${flag}`);
    i += 1;
  }
  const sections: string[] = [];
  for (const component of components) {
    const own = await latestRun(path.join(data, "repositories", repoDir(component), "performance.json"), runId);
    const runs: ReferenceRun[] = await Promise.all(
      references
        .filter((url) => url !== component)
        .map(async (url) => ({
          url,
          run: (await latestRun(path.join(reference, repoDir(component), "repositories", repoDir(url), "performance.json"), runId)).run,
        }))
    );
    if (runs.length > 0) sections.push(referenceMarkdown(component, own.run, runs, vus, own.note));
    if (compareRun) {
      const file = parsePerformanceFile(await readFile(path.join(data, "repositories", repoDir(component), "performance.json"), "utf-8").catch(() => null));
      const other = file?.runs.find((entry) => entry.runId === compareRun) ?? null;
      // The default run goes on the left, whichever of the two runs it is.
      const [left, right] = own.run && !isDefaultSetup(own.run) ? [other, own.run] : [own.run, other];
      const table = setupComparisonMarkdown(repoDir(component).replace(/^[^/]+\//, ""), left, right, vus);
      sections.push(table.length > 0 ? table.join("\n") : `#### ${component}: no run of workflow run ${compareRun} to compare with.\n`);
    }
  }
  process.stdout.write(sections.join("\n"));
}

main(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`reference-summary: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(2);
});
