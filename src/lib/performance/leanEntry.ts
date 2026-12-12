/**
 * OpenRegister's documented lean entry (docs/Installation/lean-api-entry.md,
 * ADR-015 in ConductionNL/openregister): an Apache rule that sends
 * /apps/openregister/api/v2/objects/ to lean.php, the switches that turn it on,
 * and the preflight conditions of the minimal boot. A run with it is a
 * labelled second result beside the default; it is never graded.
 */
import type { NextcloudConfigEntry } from "./nextcloudConfig";
import type { BenchmarkOperation } from "./types";

export const LEAN_ENTRY_VARIANT = "documented lean entry";

/** The label a summary shows for a run with the lean entry. */
export const LEAN_ENTRY_LABEL = "with the documented lean entry (not graded; official grade uses the default setup)";

/** The scenarios that call OpenRegister's objects API, the only ones the lean entry serves. */
export const LEAN_ENTRY_SCENARIOS = ["openregister-objects", "openregister-app-objects"];

/** The switches of the guide: reads, creates, and the minimal boot for reads. */
export const LEAN_ENTRY_SWITCHES: NextcloudConfigEntry[] = [
  { scope: "app", app: "openregister", key: "lean_api_enabled", value: "1" },
  { scope: "app", app: "openregister", key: "lean_api_create", value: "1" },
  { scope: "system", key: "openregister.lean_boot", value: "true", type: "boolean" },
];

const BEGIN = "# BEGIN Common Ground Checker benchmark: OpenRegister lean entry";
const END = "# END Common Ground Checker benchmark: OpenRegister lean entry";

/**
 * The guide's Apache rule for an apps directory served at /<appsUrlDir>. The
 * guide gives [QSA,L]; in the root .htaccess, [L] only ends the round, and the
 * internal request for lean.php then meets Nextcloud's own front-controller
 * rule in the same file, which sends it to index.php. [END] stops the rewriting
 * there, which is what the guide's "before Nextcloud's own rewrite rules" means.
 */
export function leanRewriteRule(appsUrlDir: string): string[] {
  return ["RewriteEngine On", `RewriteRule ^/?(?:index\\.php/)?apps/openregister/api/v2/objects/ /${appsUrlDir}/openregister/lean.php [QSA,END,E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]`];
}

/** The root .htaccess with the lean rule in front of everything else; applying it twice changes nothing. */
export function withLeanRule(htaccess: string, appsUrlDir: string): string {
  const start = htaccess.indexOf(BEGIN);
  const stop = htaccess.indexOf(END);
  const rest = start >= 0 && stop > start ? htaccess.slice(0, start) + htaccess.slice(stop + END.length).replace(/^\n/, "") : htaccess;
  return [BEGIN, "<IfModule mod_rewrite.c>", ...leanRewriteRule(appsUrlDir).map((line) => `  ${line}`), "</IfModule>", END, rest].join("\n");
}

/** True when `occ config:system:get trusted_domains` lists the host literally. */
export function trustedDomainListed(occOutput: string, host: string): boolean {
  return occOutput.split("\n").some((line) => line.trim() === host);
}

/** The headers and body of a `curl -i` answer; a 100 Continue block before the real answer is skipped. */
export function splitHttpResponse(text: string): { status: number; headers: Record<string, string>; body: string } {
  let rest = text.replace(/\r\n/g, "\n");
  for (;;) {
    const end = rest.indexOf("\n\n");
    const head = end >= 0 ? rest.slice(0, end) : rest;
    const status = Number(/^HTTP\/[\d.]+\s+(\d{3})/.exec(head)?.[1] ?? 0);
    const body = end >= 0 ? rest.slice(end + 2) : "";
    if (status === 100 && end >= 0) {
      rest = body;
      continue;
    }
    const headers: Record<string, string> = {};
    for (const line of head.split("\n").slice(1)) {
      const colon = line.indexOf(":");
      if (colon > 0) headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
    }
    return { status, headers, body };
  }
}

function shape(body: string): { keys: string[]; items: number | null } | null {
  try {
    const parsed = JSON.parse(body) as unknown;
    if (Array.isArray(parsed)) return { keys: ["(array)"], items: parsed.length };
    if (parsed && typeof parsed === "object") {
      const record = parsed as Record<string, unknown>;
      return { keys: Object.keys(record).sort(), items: Array.isArray(record.results) ? record.results.length : null };
    }
    return null;
  } catch {
    return null;
  }
}

/** Why the v2 answer differs from the v1 answer (status, top-level keys, number of results), or null when they match. */
export function compareV1V2(v1: { status: number; body: string }, v2: { status: number; body: string }): string | null {
  if (v1.status !== v2.status) return `status ${v2.status} on v2, ${v1.status} on v1`;
  const a = shape(v1.body);
  const b = shape(v2.body);
  if (!a || !b) return a === b ? null : `body ${b ? "is" : "is not"} JSON on v2 and ${a ? "is" : "is not"} on v1`;
  if (a.keys.join(",") !== b.keys.join(",")) return `top-level keys ${b.keys.join(", ")} on v2, ${a.keys.join(", ")} on v1`;
  if (a.items !== b.items) return `${b.items ?? "no"} results on v2, ${a.items ?? "no"} on v1`;
  return null;
}

/** Answers of one operation by their X-OpenRegister-Entry header; `full` is absent in runs from before OpenRegister sent it. */
export interface EntryCount {
  leanMinimal: number;
  lean: number;
  /** Handed to the full stack by lean.php, such as for an app that listens to OpenRegister events */
  full?: number;
  none: number;
}

/** Responses per operation by their X-OpenRegister-Entry header. */
export type EntryCounts = Partial<Record<BenchmarkOperation, EntryCount>>;

/** The k6 tag value of an X-OpenRegister-Entry header (lean-minimal, lean, full, none for absent or anything else). */
export function entryTag(header: string | undefined | null): "lean-minimal" | "lean" | "full" | "none" {
  const value = (header ?? "").trim().toLowerCase();
  return value === "lean-minimal" || value === "lean" || value === "full" ? value : "none";
}

/** Slots the k6 script counts X-OpenRegister-Lean-Reason values in (REASON_SLOTS in scripts/benchmark/k6/lib.js). */
export const LEAN_REASON_SLOTS = 16;
/** Distinct reasons kept per operation; the rest are summed as "other". */
export const TOP_REASONS = 5;
/** What an answer without X-OpenRegister-Lean-Reason (an older OpenRegister, or nothing to report) is counted as. */
export const NO_REASON = "no reason header";

/** Reasons per operation with their counts, most frequent first. */
export type ReasonCounts = Partial<Record<BenchmarkOperation, Array<{ reason: string; count: number }>>>;

/** The reason text of each slot, from the `cgc-lean-reason <slot> <base64url>` lines the k6 script logs; a slot two reasons share lists both. */
export function parseReasonLog(log: string): Map<string, string[]> {
  const slots = new Map<string, string[]>();
  for (const match of log.matchAll(/cgc-lean-reason (\d+) ([A-Za-z0-9_-]*)/g)) {
    const text = Buffer.from(match[2], "base64url").toString("utf-8").slice(0, 80);
    const texts = slots.get(match[1]) ?? [];
    if (!texts.includes(text)) texts.push(text);
    slots.set(match[1], texts);
  }
  return slots;
}

/**
 * Reasons per operation from the counts per slot: each slot named by its text
 * ("a / b" when two reasons share it, "reason in slot N" when no text was
 * logged), "none" as NO_REASON; the TOP_REASONS most frequent, the rest as
 * "other".
 */
export function reasonCounts(slotCounts: Partial<Record<BenchmarkOperation, Record<string, number>>>, slotTexts: Map<string, string[]>): ReasonCounts {
  const out: ReasonCounts = {};
  for (const [operation, slots] of Object.entries(slotCounts) as Array<[BenchmarkOperation, Record<string, number>]>) {
    const list = Object.entries(slots)
      .filter(([, count]) => count > 0)
      .map(([slot, count]) => ({ reason: slot === "none" ? NO_REASON : (slotTexts.get(slot) ?? [`reason in slot ${slot}`]).join(" / "), count }))
      .sort((a, b) => b.count - a.count || a.reason.localeCompare(b.reason));
    if (list.length === 0) continue;
    const top = list.slice(0, TOP_REASONS);
    const other = list.slice(TOP_REASONS).reduce((sum, entry) => sum + entry.count, 0);
    out[operation] = other > 0 ? [...top, { reason: "other", count: other }] : top;
  }
  return out;
}

/** Reasons in words, such as "config unreadable 2845, no reason header 3". */
export function describeReasons(list: Array<{ reason: string; count: number }> | undefined): string {
  return list && list.length > 0 ? list.map((entry) => `${entry.reason} ${entry.count}`).join(", ") : NO_REASON;
}

/** One operation's answers in words, such as "read: 0 lean-minimal, 2845 lean (reason: config unreadable 2845)". */
export function describeLeanOperation(operation: string, count: EntryCount, reasons: ReasonCounts | undefined): string {
  const full = (count.full ?? 0) > 0 ? `, ${count.full} full` : "";
  const none = count.none > 0 ? `, ${count.none} without the entry header` : "";
  const why = reasons ? ` (reason: ${describeReasons(reasons[operation as BenchmarkOperation])})` : "";
  return `${operation}: ${count.leanMinimal} lean-minimal, ${count.lean} lean${full}${none}${why}`;
}

/** Below this share of lean answers the lean entry did not take effect, and the run is not measured. */
export const LEAN_MIN_SHARE = 0.5;

export interface LeanVerdict {
  /** Share of answers with a lean header (lean-minimal or lean), 0 to 1; null without requests. `full` does not count */
  leanShare: number | null;
  /** Share of answers lean.php handed to the full stack (`full`), 0 to 1; null without requests */
  fullShare: number | null;
  inEffect: boolean;
  /** Most answers were `full`: the lean entry is set up but does not apply to this app; measured, not stopped */
  notApplicable: boolean;
  /** Operations that did not answer as the guide says: reads lean-minimal, creates lean */
  deviations: string[];
}

/**
 * Whether the lean entry took effect: at least LEAN_MIN_SHARE of all answers
 * carry a lean header (lean-minimal or lean). When instead most answers are
 * `full`, lean.php handed them to the full stack on purpose (an app that
 * listens to OpenRegister events): the lean entry does not apply to this app,
 * which is a result, not a failure. Reads are expected lean-minimal and
 * creates lean; any other mix is named, not failed.
 */
export function leanVerdict(counts: EntryCounts, reasons?: ReasonCounts): LeanVerdict {
  let lean = 0;
  let full = 0;
  let total = 0;
  const deviations: string[] = [];
  for (const [operation, count] of Object.entries(counts)) {
    if (!count) continue;
    const all = count.leanMinimal + count.lean + (count.full ?? 0) + count.none;
    if (all === 0) continue;
    lean += count.leanMinimal + count.lean;
    full += count.full ?? 0;
    total += all;
    const expected = operation === "create" ? count.lean : count.leanMinimal;
    if (expected < all) {
      const why = reasons ? `; reason: ${describeReasons(reasons[operation as BenchmarkOperation])}` : "";
      const fullPart = (count.full ?? 0) > 0 ? `, ${count.full} full` : "";
      deviations.push(`${operation}: ${count.leanMinimal} lean-minimal, ${count.lean} lean${fullPart}, ${count.none} without the header (expected ${operation === "create" ? "lean" : "lean-minimal"}${why})`);
    }
  }
  const share = (value: number) => (total > 0 ? Math.round((value / total) * 1000) / 1000 : null);
  const leanShare = share(lean);
  const fullShare = share(full);
  const inEffect = leanShare !== null && leanShare >= LEAN_MIN_SHARE;
  return { leanShare, fullShare, inEffect, notApplicable: !inEffect && fullShare !== null && fullShare >= LEAN_MIN_SHARE, deviations };
}

/** The most frequent reason over every operation, for "not applicable: <reason>"; NO_REASON when none was sent. */
export function mainReason(reasons: ReasonCounts | undefined): string {
  const totals = new Map<string, number>();
  for (const list of Object.values(reasons ?? {})) {
    for (const entry of list ?? []) if (entry.reason !== NO_REASON && entry.reason !== "other") totals.set(entry.reason, (totals.get(entry.reason) ?? 0) + entry.count);
  }
  const [top] = [...totals.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return top ? top[0] : NO_REASON;
}

/** The label of a lean run the lean entry does not apply to. */
export function notApplicableLabel(reason: string): string {
  return `lean entry set up, not applicable: ${reason}`;
}

/** The entry counts in words, such as "list 600 lean-minimal / 0 lean / 0 none, create 600 / 0 / 0". */
export function describeEntryCounts(counts: EntryCounts): string {
  return Object.entries(counts)
    .filter(([, count]) => count)
    .map(([operation, count]) => `${operation} ${count!.leanMinimal} lean-minimal / ${count!.lean} lean / ${count!.full ?? 0} full / ${count!.none} none`)
    .join(", ");
}

/** What a run with the lean entry records: the rule and switches exactly, the preflight and the proof. */
export interface LeanEntryRecord {
  name: typeof LEAN_ENTRY_VARIANT;
  /** The Apache rule as put in the root .htaccess */
  rule: string[];
  switches: string[];
  preflight: { leanPhp: boolean; trustedDomain: string; dataDirWritable: boolean | null; fullStackRequest: string };
  /** v2 against v1 on one list request before the load: null when they match; the reason header when v2 sent one */
  probe: { difference: string | null; v2Entry: string; v2Reason?: string | null };
  /** False when lean.php hands this app's requests to the full stack (`full`): the load then measured the full stack through v2 */
  applicable?: boolean;
  /** Why the lean entry does not apply, from X-OpenRegister-Lean-Reason */
  notApplicableReason?: string;
  entryCounts: EntryCounts;
  /** Answers per operation by X-OpenRegister-Lean-Reason, top TOP_REASONS plus "other"; absent for runs before it was counted */
  reasons?: ReasonCounts;
  leanShare: number | null;
  deviations: string[];
}
