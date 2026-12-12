/**
 * Prints, per component, the same-machine comparison with the reference
 * components as markdown.
 *
 *   tsx scripts/benchmark/reference-summary.ts --data DIR --reference DIR [--vus 1,10] --component URL... --with URL...
 *
 * The component's run is read from <data>/repositories/<host>/<owner>/<repo>/performance.json,
 * each reference's from <reference>/<component host/owner/repo>/repositories/<host>/<owner>/<repo>/performance.json,
 * where the benchmark job stored it with --results.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { referenceMarkdown, type ReferenceRun } from "../../src/lib/performance/reference";
import { parsePerformanceFile } from "../../src/lib/performance/check";
import type { BenchmarkRun } from "../../src/lib/performance/types";
import { DEFAULT_LOAD } from "../../src/lib/performance/version";
import { normalizeRepositoryUrl } from "../../src/lib/staticSite/config";

async function latestRun(file: string): Promise<BenchmarkRun | null> {
  try {
    return parsePerformanceFile(await readFile(file, "utf-8"))?.runs[0] ?? null;
  } catch {
    return null;
  }
}

function repoDir(url: string): string {
  return url.replace(/^https?:\/\//, "");
}

async function main(argv: string[]): Promise<void> {
  let data = "data";
  let reference = "reference";
  let vus = DEFAULT_LOAD.vus;
  const components: string[] = [];
  const references: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (value === undefined) throw new Error(`${flag} needs a value`);
    if (flag === "--data") data = value;
    else if (flag === "--reference") reference = value;
    else if (flag === "--vus") vus = value.split(",").map(Number);
    else if (flag === "--component") components.push(normalizeRepositoryUrl(value));
    else if (flag === "--with") references.push(normalizeRepositoryUrl(value));
    else throw new Error(`unknown argument ${flag}`);
    i += 1;
  }
  const sections: string[] = [];
  for (const component of components) {
    const run = await latestRun(path.join(data, "repositories", repoDir(component), "performance.json"));
    const runs: ReferenceRun[] = await Promise.all(
      references
        .filter((url) => url !== component)
        .map(async (url) => ({
          url,
          run: await latestRun(path.join(reference, repoDir(component), "repositories", repoDir(url), "performance.json")),
        }))
    );
    if (runs.length > 0) sections.push(referenceMarkdown(component, run, runs, vus));
  }
  process.stdout.write(sections.join("\n"));
}

main(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`reference-summary: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(2);
});
