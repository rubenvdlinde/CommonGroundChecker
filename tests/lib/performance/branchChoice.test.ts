import { describe, expect, it } from "vitest";
import { chooseBenchmarkRef, conductionAppName, parseFleetMainBranch, requestedRefNotUsed } from "@/lib/performance/branchChoice";

const fleet = parseFleetMainBranch({ swept: ["dossiq", "decidiq"], "main-branch": ["openregister", "dossiq", "Pipelinq"], deprecated: [] });

describe("parseFleetMainBranch", () => {
  it("reads the main-branch list, case-insensitively", () => {
    expect([...fleet!].sort()).toEqual(["dossiq", "openregister", "pipelinq"]);
    expect(parseFleetMainBranch({ swept: [] })).toBeNull();
    expect(parseFleetMainBranch(null)).toBeNull();
    expect(parseFleetMainBranch([])).toBeNull();
  });
});

describe("conductionAppName", () => {
  it("names a ConductionNL repository on GitHub only", () => {
    expect(conductionAppName("https://github.com/ConductionNL/dossiq")).toBe("dossiq");
    expect(conductionAppName("https://github.com/conductionnl/Dossiq.git")).toBe("dossiq");
    expect(conductionAppName("https://github.com/maykinmedia/open-klant")).toBeNull();
    expect(conductionAppName("https://codeberg.org/conduction/openregister")).toBeNull();
  });
});

describe("chooseBenchmarkRef", () => {
  const scannedDevelopment = { ref: "refs/heads/development", commit: "9".repeat(40) };

  it("measures main for an app that develops on main, when its scan used development", () => {
    expect(chooseBenchmarkRef({ url: "https://github.com/ConductionNL/dossiq", requestedRef: null, scanned: scannedDevelopment, mainBranchApps: fleet })).toEqual({
      source: "fleet-main-branch",
      ref: "main",
      reason: "main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used refs/heads/development",
    });
  });

  it("keeps the scan of a main-branch app that already scanned main", () => {
    expect(chooseBenchmarkRef({ url: "https://github.com/ConductionNL/openregister", requestedRef: null, scanned: { ref: "main", commit: "2".repeat(40) }, mainBranchApps: fleet })).toMatchObject({
      source: "scanned",
      reason: "the commit of its latest scan (main)",
    });
  });

  it("keeps the scan of other apps and of references, and says when the fleet list was unreadable", () => {
    expect(chooseBenchmarkRef({ url: "https://github.com/ConductionNL/decidiq", requestedRef: null, scanned: scannedDevelopment, mainBranchApps: fleet })).toMatchObject({ source: "scanned", ref: "refs/heads/development" });
    expect(chooseBenchmarkRef({ url: "https://github.com/maykinmedia/open-klant", requestedRef: null, scanned: { ref: "2.19.2", commit: "1".repeat(40) }, mainBranchApps: fleet })).toMatchObject({ source: "scanned", ref: "2.19.2" });
    expect(chooseBenchmarkRef({ url: "https://github.com/ConductionNL/dossiq", requestedRef: null, scanned: scannedDevelopment, mainBranchApps: null })).toMatchObject({
      source: "scanned",
      reason: "the commit of its latest scan (refs/heads/development); fleet-apps.json could not be read",
    });
  });

  it("follows a requested ref first, and the default branch without a scan", () => {
    expect(chooseBenchmarkRef({ url: "https://github.com/ConductionNL/dossiq", requestedRef: "perf/x", scanned: scannedDevelopment, mainBranchApps: fleet })).toEqual({ source: "requested", ref: "perf/x", reason: "requested with --ref perf/x" });
    expect(chooseBenchmarkRef({ url: "https://github.com/maykinmedia/open-klant", requestedRef: null, scanned: null, mainBranchApps: fleet })).toEqual({ source: "default-branch", reason: "the head of the default branch: no scan of it yet" });
    expect(chooseBenchmarkRef({ url: "https://github.com/ConductionNL/pipelinq", requestedRef: null, scanned: null, mainBranchApps: fleet })).toMatchObject({ source: "fleet-main-branch", ref: "main" });
  });
});

describe("requestedRefNotUsed", () => {
  it("records the requested ref and what was measured instead", () => {
    expect(requestedRefNotUsed("4aefee35", "main: ConductionNL/dossiq develops on main")).toBe(
      "requested 4aefee35, which this repository does not have (no branch, tag or commit of that name); measured instead main: ConductionNL/dossiq develops on main"
    );
  });
});
