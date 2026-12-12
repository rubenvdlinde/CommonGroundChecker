/**
 * Same-machine comparison: a component and the reference components that ran
 * after it in the same job, on the same runner, under the same limits and load.
 */
import { BENCHMARK_OPERATIONS, type BenchmarkOperation, type BenchmarkRun, type OperationStats } from "./types";

/** A reference run, with the repository it measured. */
export interface ReferenceRun {
  url: string;
  run: BenchmarkRun | null;
}

/** One reference's figures for one operation at one number of virtual users. */
export interface ReferenceCell {
  url: string;
  p95Ms: number | null;
  throughput: number | null;
  errorRate: number | null;
  /** Reference p95 over component p95: above 1 the component is faster */
  ratio: number | null;
}

export interface ReferenceRow {
  operation: BenchmarkOperation;
  vus: number;
  component: { p95Ms: number | null; throughput: number | null; errorRate: number | null };
  references: ReferenceCell[];
}

function find(run: BenchmarkRun | null, operation: BenchmarkOperation, vus: number): OperationStats | null {
  if (!run || run.notMeasured) return null;
  return run.operations.find((stats) => stats.operation === operation && stats.vus === vus) ?? null;
}

/** Reference p95 over component p95, two decimals; null when either is missing or the component's is 0. */
export function p95Ratio(componentP95: number | null, referenceP95: number | null): number | null {
  if (componentP95 === null || referenceP95 === null || componentP95 <= 0) return null;
  return Math.round((referenceP95 / componentP95) * 100) / 100;
}

/**
 * The comparison rows: per operation and number of virtual users that the
 * component or a reference measured, the p95, throughput and error rate of
 * each, and the ratio. Operations in the usual order, then by virtual users.
 */
export function compareWithReferences(component: BenchmarkRun | null, references: ReferenceRun[], vus: number[]): ReferenceRow[] {
  const rows: ReferenceRow[] = [];
  for (const operation of BENCHMARK_OPERATIONS) {
    for (const count of vus) {
      const own = find(component, operation, count);
      const cells = references.map((reference) => {
        const stats = find(reference.run, operation, count);
        return {
          url: reference.url,
          p95Ms: stats?.p95Ms ?? null,
          throughput: stats?.throughput ?? null,
          errorRate: stats?.errorRate ?? null,
          ratio: p95Ratio(own?.p95Ms ?? null, stats?.p95Ms ?? null),
        };
      });
      if (!own && cells.every((cell) => cell.p95Ms === null)) continue;
      rows.push({
        operation,
        vus: count,
        component: { p95Ms: own?.p95Ms ?? null, throughput: own?.throughput ?? null, errorRate: own?.errorRate ?? null },
        references: cells,
      });
    }
  }
  return rows;
}

function shortName(url: string): string {
  return url.replace(/^https?:\/\/[^/]+\//, "");
}

function ms(value: number | null): string {
  return value === null ? "-" : String(Math.round(value));
}

function rate(value: number | null): string {
  return value === null ? "-" : String(Math.round(value * 10) / 10);
}

/**
 * The comparison as a markdown section: one table, a row per operation and
 * number of virtual users, with the component's p95 and req/s and per
 * reference its p95, req/s and ratio. A reference that was not measured is
 * named with its reason under the table.
 */
export function referenceMarkdown(componentUrl: string, component: BenchmarkRun | null, references: ReferenceRun[], vus: number[]): string {
  const lines = [`### ${shortName(componentUrl)} against the references on the same machine`, ""];
  const machines = [component, ...references.map((reference) => reference.run)]
    .map((entry) => entry?.machine?.cpuModel)
    .filter((model): model is string => typeof model === "string" && model !== "");
  if (machines.length > 0) lines.push(`CPU: ${[...new Set(machines)].join(", ")}`, "");
  const measured = [{ url: componentUrl, run: component }, ...references]
    .filter((entry): entry is { url: string; run: BenchmarkRun } => entry.run !== null)
    .map((entry) => `${shortName(entry.url)} ${entry.run.ref ?? "scanned commit"} ${entry.run.commit.slice(0, 12)}`);
  if (measured.length > 0) lines.push(`Commits: ${measured.join(", ")}`, "");
  if (!component || component.notMeasured) {
    lines.push(`The component was not measured${component?.notMeasured ? `: ${component.notMeasured}` : ""}.`, "");
  }
  const rows = compareWithReferences(component, references, vus);
  const names = references.map((reference) => shortName(reference.url));
  if (rows.length > 0) {
    lines.push(
      `| operation | VUs | ${shortName(componentUrl)} p95 ms | req/s | ${names.map((name) => `${name} p95 ms | req/s | ratio`).join(" | ")} |`,
      `|---|---|---|---|${names.map(() => "---|---|---|").join("")}`
    );
    for (const row of rows) {
      const cells = row.references.map((cell) => `${ms(cell.p95Ms)} | ${rate(cell.throughput)} | ${cell.ratio ?? "-"}`);
      lines.push(`| ${row.operation} | ${row.vus} | ${ms(row.component.p95Ms)} | ${rate(row.component.throughput)} | ${cells.join(" | ")} |`);
    }
    lines.push("", "Ratio: the reference's p95 over the component's; above 1 the component is faster.");
  }
  for (const reference of references) {
    if (!reference.run) lines.push(`- ${shortName(reference.url)}: no result (the job failed or timed out).`);
    else if (reference.run.notMeasured) lines.push(`- ${shortName(reference.url)}: not measured: ${reference.run.notMeasured}`);
  }
  lines.push("");
  return lines.join("\n");
}
