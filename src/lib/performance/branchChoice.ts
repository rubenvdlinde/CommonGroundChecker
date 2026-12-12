/**
 * Which line of a component the benchmark measures, and why.
 *
 * A component is measured at the commit of its latest scan, which follows the
 * scanRef of config/repositories.yml. Conduction apps that moved their
 * development to main (ADR-122) are listed under `main-branch` in
 * ConductionNL/.github fleet-apps.json; their `development` branch is locked,
 * so a scan pinned to development would measure a frozen line. For those apps
 * the benchmark measures main.
 */

/** The fleet list, read over raw.githubusercontent.com so no GitHub API call is spent on it. */
export const FLEET_APPS_URL = "https://raw.githubusercontent.com/ConductionNL/.github/HEAD/fleet-apps.json";

/** The apps of fleet-apps.json that develop on main; null when the file does not hold such a list. */
export function parseFleetMainBranch(value: unknown): Set<string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const list = (value as Record<string, unknown>)["main-branch"];
  if (!Array.isArray(list)) return null;
  return new Set(list.filter((entry): entry is string => typeof entry === "string").map((entry) => entry.toLowerCase()));
}

/** The app name of a ConductionNL repository on GitHub, or null for any other repository. */
export function conductionAppName(url: string): string | null {
  const match = /^https?:\/\/github\.com\/conductionnl\/([^/]+?)(?:\.git)?\/?$/i.exec(url.trim());
  return match ? match[1].toLowerCase() : null;
}

export type BenchmarkRefChoice =
  | { source: "requested"; ref: string; reason: string }
  | { source: "fleet-main-branch"; ref: "main"; reason: string }
  | { source: "scanned"; ref: string | null; commit: string; reason: string }
  | { source: "default-branch"; reason: string };

/**
 * The ref to measure: a requested --ref first; then main for an app that
 * fleet-apps.json lists as developing on main, when its scan used another
 * branch; then the commit of the latest scan; else the default branch.
 */
export function chooseBenchmarkRef(input: {
  url: string;
  requestedRef: string | null;
  scanned: { ref: string | null; commit: string } | null;
  /** null when fleet-apps.json could not be read */
  mainBranchApps: Set<string> | null;
}): BenchmarkRefChoice {
  if (input.requestedRef) return { source: "requested", ref: input.requestedRef, reason: `requested with --ref ${input.requestedRef}` };
  const app = conductionAppName(input.url);
  const scannedBranch = input.scanned?.ref?.replace(/^refs\/heads\//, "") ?? null;
  if (app && input.mainBranchApps?.has(app) && scannedBranch !== "main") {
    return {
      source: "fleet-main-branch",
      ref: "main",
      reason: `main: ConductionNL/${app} develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122)${
        input.scanned ? `; its latest scan used ${input.scanned.ref ?? "another commit"}` : ""
      }`,
    };
  }
  if (input.scanned) {
    const unread = app && input.mainBranchApps === null ? "; fleet-apps.json could not be read" : "";
    return {
      source: "scanned",
      ref: input.scanned.ref,
      commit: input.scanned.commit,
      reason: `the commit of its latest scan${input.scanned.ref ? ` (${input.scanned.ref})` : ""}${unread}`,
    };
  }
  return { source: "default-branch", reason: "the head of the default branch: no scan of it yet" };
}

/** Why a requested ref was not measured in a repository, and what was measured instead. */
export function requestedRefNotUsed(requestedRef: string, fallbackReason: string): string {
  return `requested ${requestedRef}, which this repository does not have (no branch, tag or commit of that name); measured instead ${fallbackReason}`;
}
