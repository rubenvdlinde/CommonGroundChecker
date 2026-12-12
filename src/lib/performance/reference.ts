/**
 * Same-machine comparison: a component and the reference components that ran
 * after it in the same job, on the same runner, under the same limits and load.
 */
import { GRADE_NOTE, GRADE_TABLE_HEADER, apdex, gradeMarkdown } from "./grade";
import { LEAN_ENTRY_LABEL, describeLeanOperation, describeReasons, type LeanEntryRecord } from "./leanEntry";
import { describeSetup } from "./setup";
import { STABILITY_DROP, describeCapacity } from "./matrix";
import { describeNextcloudConfig } from "./nextcloudConfig";
import { BENCHMARK_OPERATIONS, type BenchmarkOperation, type BenchmarkRun, type LevelStats, type OperationStats } from "./types";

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

/** Component over reference, two decimals: above 1 the component does more; null when either is missing or the reference's is 0. */
export function throughputRatio(component: number | null, reference: number | null): number | null {
  if (component === null || reference === null || reference <= 0) return null;
  return Math.round((component / reference) * 100) / 100;
}

/** A run's figures at one level of virtual users, every operation together; null when it has none. */
export function levelOf(run: BenchmarkRun | null, vus: number): LevelStats | null {
  if (!run || run.notMeasured) return null;
  return run.levels?.find((level) => level.vus === vus) ?? null;
}

function percent(value: number | null | undefined): string {
  return value === null || value === undefined ? "-" : `${Math.round(value * 10000) / 100}%`;
}

/** The stability of a level, such as "12.1 / 11.8" or "12.1 / 9.0 drops 26%". */
export function stabilityCell(level: LevelStats | null): string {
  if (!level) return "-";
  const { firstHalf, secondHalf, change, unstable } = level.stability;
  const halves = `${firstHalf} / ${secondHalf}`;
  if (change === null) return `${halves} (too few requests)`;
  return unstable ? `${halves} drops ${Math.round(-change * 100)}%` : halves;
}

function levelCell(level: LevelStats | null): string {
  if (!level) return "-";
  return `${rate(level.throughput)}${level.k6Cpu?.suspect ? " (k6 suspect)" : ""}`;
}

/**
 * The levels as a markdown table: per level of virtual users, every operation
 * together, the component's req/s, p50/p95/p99, errors, 5xx and stability, and
 * per reference its req/s with the ratio, p95, errors and stability.
 */
export function levelMarkdown(componentName: string, component: BenchmarkRun | null, references: ReferenceRun[], vus: number[]): string[] {
  const names = references.map((reference) => shortName(reference.url));
  const lines = [
    `| VUs | ${componentName} req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | ${names
      .map((name) => `${name} req/s | ratio | p95 ms | errors | req/s 1st / 2nd half`)
      .join(" | ")} |`,
    `|---|---|---|---|---|---|${names.map(() => "---|---|---|---|---|").join("")}`,
  ];
  let any = false;
  for (const count of vus) {
    const own = levelOf(component, count);
    const others = references.map((reference) => levelOf(reference.run, count));
    if (!own && others.every((level) => !level)) continue;
    any = true;
    const ownCells = own
      ? `${levelCell(own)} | ${ms(own.p50Ms)} / ${ms(own.p95Ms)} / ${ms(own.p99Ms)} | ${percent(own.errorRate)} | ${own.serverErrors} | ${stabilityCell(own)}`
      : "- | - | - | - | -";
    const refCells = others.map(
      (level) =>
        `${levelCell(level)} | ${throughputRatio(own?.throughput ?? null, level?.throughput ?? null) ?? "-"} | ${ms(level?.p95Ms ?? null)} | ${percent(level?.errorRate)} | ${stabilityCell(level)}`
    );
    lines.push(`| ${count} | ${ownCells} | ${refCells.join(" | ")} |`);
  }
  return any ? lines : [];
}

/** The capacity of each run in a table, with the component's capacity over each reference's. */
export function capacityMarkdown(componentName: string, component: BenchmarkRun | null, references: ReferenceRun[]): string[] {
  const runs = [{ name: componentName, run: component }, ...references.map((reference) => ({ name: shortName(reference.url), run: reference.run }))];
  if (runs.every((entry) => !entry.run?.capacity)) return [];
  const own = component?.capacity?.reqPerSecond ?? null;
  const lines = ["| run | capacity req/s | component over this | how it ended |", "|---|---|---|---|"];
  for (const entry of runs) {
    const capacity = entry.run && !entry.run.notMeasured ? entry.run.capacity ?? null : null;
    const ratio = entry.run === component ? "-" : throughputRatio(own, capacity?.reqPerSecond ?? null) ?? "-";
    lines.push(`| ${entry.name} | ${capacity?.reqPerSecond ?? "-"} | ${ratio} | ${describeCapacity(capacity)} |`);
  }
  return lines;
}

/** Per run, the limits it ran into and the levels k6 may have limited. */
export function limitsMarkdown(componentName: string, component: BenchmarkRun | null, references: ReferenceRun[]): string[] {
  const runs = [{ name: componentName, run: component }, ...references.map((reference) => ({ name: shortName(reference.url), run: reference.run }))];
  const lines: string[] = [];
  for (const entry of runs) {
    if (!entry.run || entry.run.notMeasured) continue;
    const causes = entry.run.runLimits?.causes ?? null;
    lines.push(`- ${entry.name}: ${causes === null ? "not read" : causes.length === 0 ? "no OOM kill, restart, logged limit, 5xx or lost request" : causes.join("; ")}`);
    const suspect = [
      ...(entry.run.levels ?? []).filter((level) => level.k6Cpu?.suspect).map((level) => `${level.vus} VUs (k6 ${level.k6Cpu?.meanCores} cores)`),
      ...(entry.run.capacity?.steps ?? []).filter((step) => step.k6Cpu?.suspect).map((step) => `step ${step.targetRate} req/s (k6 ${step.k6Cpu?.meanCores} cores)`),
    ];
    if (suspect.length > 0) lines.push(`  - k6 may have limited the load at ${suspect.join(", ")}`);
  }
  return lines;
}

/** The label, the rule, the switches and the proof of a run with the documented lean entry. */
export function leanEntryMarkdown(variant: LeanEntryRecord): string[] {
  const lines = [
    variant.applicable === false
      ? `**Measured with the documented lean entry set up, but it does not apply to this app: ${variant.notApplicableReason ?? "no reason header"}. lean.php handed the v2 requests to the full stack, so the load measured the full stack through v2 (not graded; official grade uses the default setup).**`
      : `**Measured ${LEAN_ENTRY_LABEL}.**`,
    "",
    `Rule in the root .htaccess: \`${variant.rule.join(" / ")}\`. Switches: ${variant.switches.map((entry) => `\`${entry}\``).join(", ")}.`,
    `Preflight: lean.php ${variant.preflight.leanPhp ? "present" : "missing"}, trusted domain ${variant.preflight.trustedDomain}, data directory writable ${variant.preflight.dataDirWritable}, full-stack request: ${variant.preflight.fullStackRequest}. Probe: v2 ${variant.probe.difference ? `differs from v1 (${variant.probe.difference})` : "answers as v1"}, X-OpenRegister-Entry ${variant.probe.v2Entry}${variant.probe.v2Reason ? ` (reason: ${variant.probe.v2Reason})` : ""}.`,
    "",
    "| operation | lean-minimal | lean | full | no header | why not lean-minimal (X-OpenRegister-Lean-Reason) |",
    "|---|---|---|---|---|---|",
  ];
  for (const [operation, count] of Object.entries(variant.entryCounts)) {
    // A run from before the reason was counted has no reasons at all, which is not the same as no reason header.
    const why = variant.reasons ? describeReasons(variant.reasons[operation as BenchmarkOperation]) : "not counted";
    if (count) lines.push(`| ${operation} | ${count.leanMinimal} | ${count.lean} | ${count.full ?? 0} | ${count.none} | ${why} |`);
  }
  lines.push("", ...Object.entries(variant.entryCounts).filter(([, count]) => count).map(([operation, count]) => `- ${describeLeanOperation(operation, count!, variant.reasons)}`));
  lines.push("", `Answers with a lean header: ${variant.leanShare === null ? "-" : `${Math.round(variant.leanShare * 1000) / 10}%`}${variant.deviations.length > 0 ? `; not as the guide says: ${variant.deviations.join("; ")}` : "; reads lean-minimal and creates lean, as the guide says"}.`, "");
  return lines;
}

/**
 * The default run and a run on another setup (the lean entry, a Nextcloud
 * setting) of one component side by side: per level req/s, p95 and Apdex, the
 * p95 per operation at 1 user, and the official grade against what the other
 * setup's grade would be.
 */
export function setupComparisonMarkdown(componentName: string, defaultRun: BenchmarkRun | null, otherRun: BenchmarkRun | null, vus: number[]): string[] {
  if (!defaultRun || !otherRun || defaultRun.notMeasured || otherRun.notMeasured) return [];
  const other = describeSetup(otherRun);
  const lines = [
    `#### ${componentName}: default setup against ${other}`,
    "",
    `Default: run ${defaultRun.runId ?? "unknown"}, ${defaultRun.ref ?? "scanned commit"} ${defaultRun.commit.slice(0, 12)}. ${other}: run ${otherRun.runId ?? "unknown"}, ${otherRun.ref ?? "scanned commit"} ${otherRun.commit.slice(0, 12)}${defaultRun.commit === otherRun.commit ? " (the same commit)" : " (another commit)"}.`,
    "",
    `| VUs | default req/s | ${other} req/s | ratio | default p95 ms | ${other} p95 ms | default Apdex | ${other} Apdex |`,
    "|---|---|---|---|---|---|---|---|",
  ];
  const apdexOf = (level: LevelStats | null) => {
    const result = level?.apdexCounts ? apdex(level.apdexCounts) : null;
    return result ? result.index.toFixed(2) : "-";
  };
  for (const count of vus) {
    const a = levelOf(defaultRun, count);
    const b = levelOf(otherRun, count);
    if (!a && !b) continue;
    lines.push(`| ${count} | ${rate(a?.throughput ?? null)} | ${rate(b?.throughput ?? null)} | ${throughputRatio(b?.throughput ?? null, a?.throughput ?? null) ?? "-"} | ${ms(a?.p95Ms ?? null)} | ${ms(b?.p95Ms ?? null)} | ${apdexOf(a)} | ${apdexOf(b)} |`);
  }
  lines.push("", `Ratio: ${other} req/s over the default's; above 1 it serves more.`, "", "| operation | default p95 at 1 user, ms | " + other + " p95 at 1 user, ms |", "|---|---|---|");
  for (const operation of BENCHMARK_OPERATIONS) {
    const a = find(defaultRun, operation, 1);
    const b = find(otherRun, operation, 1);
    if (a || b) lines.push(`| ${operation} | ${ms(a?.p95Ms ?? null)} | ${ms(b?.p95Ms ?? null)} |`);
  }
  lines.push("", ...GRADE_TABLE_HEADER, gradeMarkdown(`${componentName} (default, official)`, defaultRun), gradeMarkdown(componentName, otherRun), "");
  if (otherRun.deploymentVariant) lines.push(...leanEntryMarkdown(otherRun.deploymentVariant));
  return lines;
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
export function referenceMarkdown(componentUrl: string, component: BenchmarkRun | null, references: ReferenceRun[], vus: number[], componentNote: string | null = null): string {
  const lines = [`### ${shortName(componentUrl)} against the references on the same machine`, ""];
  const machines = [component, ...references.map((reference) => reference.run)]
    .map((entry) => entry?.machine?.cpuModel)
    .filter((model): model is string => typeof model === "string" && model !== "");
  if (machines.length > 0) lines.push(`CPU: ${[...new Set(machines)].join(", ")}`, "");
  const measured = [{ url: componentUrl, run: component }, ...references]
    .filter((entry): entry is { url: string; run: BenchmarkRun } => entry.run !== null)
    .map((entry) => `${shortName(entry.url)} ${entry.run.ref ?? "scanned commit"} ${entry.run.commit.slice(0, 12)}`);
  if (measured.length > 0) lines.push(`Commits: ${measured.join(", ")}`, "");
  if (component?.deploymentVariant) lines.push(...leanEntryMarkdown(component.deploymentVariant));
  if (componentNote) lines.push(`The component was ${componentNote}.`, "");
  else if (!component || component.notMeasured) {
    lines.push(`The component was not measured${component?.notMeasured ? `: ${component.notMeasured}` : ""}.`, "");
  }
  const configured = [{ url: componentUrl, run: component }, ...references].filter((entry) => entry.run?.nextcloudConfig && entry.run.nextcloudConfig.length > 0);
  for (const entry of configured) lines.push(`Nextcloud config of ${shortName(entry.url)}: ${describeNextcloudConfig(entry.run!.nextcloudConfig)}. Not a default run.`, "");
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
  const levels = levelMarkdown(shortName(componentUrl), component, references, vus);
  if (levels.length > 0) {
    lines.push(
      "",
      "#### Per level, every operation together",
      "",
      ...levels,
      "",
      `Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has ${STABILITY_DROP * 100}% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.`
    );
  }
  const capacity = capacityMarkdown(shortName(componentUrl), component, references);
  if (capacity.length > 0) {
    const bar = [component, ...references.map((reference) => reference.run)].find((entry) => entry?.capacity)?.capacity?.bar;
    lines.push("", "#### Capacity", "", `The highest stepped request rate with ${bar ?? "the bar met"}.`, "", ...capacity);
  }
  if ([component, ...references.map((reference) => reference.run)].some((entry) => entry?.levels)) {
    lines.push(
      "",
      "#### Grade",
      "",
      ...GRADE_TABLE_HEADER,
      gradeMarkdown(shortName(componentUrl), component),
      ...references.map((reference) => gradeMarkdown(shortName(reference.url), reference.run)),
      "",
      GRADE_NOTE
    );
  }
  const limits = limitsMarkdown(shortName(componentUrl), component, references);
  if (limits.length > 0) lines.push("", "#### Limits the runs ran into", "", ...limits);
  for (const reference of references) {
    if (!reference.run) lines.push(`- ${shortName(reference.url)}: no result (the job failed or timed out).`);
    else if (reference.run.notMeasured) lines.push(`- ${shortName(reference.url)}: not measured: ${reference.run.notMeasured}`);
  }
  lines.push("");
  return lines.join("\n");
}
