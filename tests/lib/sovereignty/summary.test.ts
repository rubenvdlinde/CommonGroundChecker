import { describe, expect, it } from "vitest";
import { compareSeals } from "@/lib/compare";
import { matchesFilter, parseHistoryFilter, type HistoryIndexEntry } from "@/lib/historyIndex";
import { buildHistoryHref } from "@/lib/historySearch";
import { matrixRows } from "@/lib/sovereignty/matrix";
import {
  OBJECTIVE_IDS,
  meetsTarget,
  objectiveState,
  parseSovereigntySummary,
  parseTargetProfile,
  sealCoverageText,
  shortfalls,
  sovereigntySummaryOf,
  targetProfileQuery,
  type SovereigntySummary,
} from "@/lib/sovereignty/summary";
import type { RepoSummary } from "@/generated/openapi-client";

function results(seals: Record<string, number | null>, provenance = "measured") {
  return OBJECTIVE_IDS.map((id) => ({
    id: id.toLowerCase(),
    sovereignty: { objectiveId: id, seal: id in seals ? seals[id] : 2, questions: [{ provenance }, { provenance: "unknown" }] },
  }));
}

const summary = (seals: Record<string, number | null>) => sovereigntySummaryOf(results(seals)) as SovereigntySummary;

describe("sovereignty summary", () => {
  it("gives the lowest objective SEAL and a marker per objective, and survives a JSON round trip", () => {
    const value = summary({ "SOV-3": 1, "SOV-6": 4 });
    expect(value.seal).toBe(1);
    expect(value.objectives["SOV-6"]).toEqual({
      seal: 4,
      marker: "measured",
      measured: 1,
      declared: 0,
      unknown: 1,
      answered: 1,
      applicable: 2,
    });
    expect([value.measured, value.declared, value.unknown, value.answered, value.applicable]).toEqual([8, 0, 8, 8, 16]);
    expect(parseSovereigntySummary(JSON.parse(JSON.stringify(value)))).toEqual(value);
    expect(sovereigntySummaryOf(results({}, "declared"))?.objectives["SOV-1"].marker).toBe("declared");
    expect(sovereigntySummaryOf([{ id: "license" }])).toBeNull();
    expect(parseSovereigntySummary("nonsense")).toBeNull();
  });

  it("skips an objective that does not apply in the overall SEAL", () => {
    expect(summary({ "SOV-8": null, "SOV-1": 3, "SOV-2": 3, "SOV-3": 3, "SOV-4": 3, "SOV-5": 3, "SOV-6": 3, "SOV-7": 3 }).seal).toBe(3);
    expect(objectiveState(summary({ "SOV-8": null }).objectives["SOV-8"])).toBe("not-applicable");
  });

  it("reads the SEAL from the answered questions, also of a result stored when unanswered meant SEAL-0", () => {
    const question = (answerId: string | null, seal: number | null) => ({ answerId, seal, provenance: answerId ? "measured" : "unknown" });
    const stored = OBJECTIVE_IDS.map((id) => ({
      id: id.toLowerCase(),
      sovereignty: {
        objectiveId: id,
        seal: 0,
        questions: id === "SOV-8" ? [question(null, 0)] : [question("3", 2), question(null, 0), question("not-applicable", null)],
      },
    }));
    const value = sovereigntySummaryOf(stored)!;
    expect(value.objectives["SOV-1"]).toMatchObject({ seal: 2, answered: 1, applicable: 2 });
    expect(objectiveState(value.objectives["SOV-8"])).toBe("not-assessed");
    expect(value.seal).toBe(2);
    expect(sealCoverageText(value.seal, value)).toBe("SEAL-2, 7 of 15 answered");
    expect(sealCoverageText(null, { answered: 0, applicable: 48 })).toBe("SEAL ?, 0 of 48 answered");
    const none = stored.map((item) => ({ ...item, sovereignty: { ...item.sovereignty, questions: [question(null, 0)] } }));
    expect(sovereigntySummaryOf(none)?.seal).toBeNull();
  });

  it("re-rates stored results: a question whose every answer allows SEAL-4 sets no objective SEAL", () => {
    const stored = OBJECTIVE_IDS.map((id) => ({
      id: id.toLowerCase(),
      sovereignty: {
        objectiveId: id,
        seal: id === "SOV-2" ? 4 : 2,
        questions:
          id === "SOV-2"
            ? [{ id: "SOV-2.5", answerId: "4", seal: 4, provenance: "measured" }, { id: "SOV-2.1", answerId: null, seal: null, provenance: "unknown" }]
            : [{ id: `${id}.1`, answerId: "3", seal: 2, provenance: "measured" }],
      },
    }));
    const value = sovereigntySummaryOf(stored)!;
    expect(value.objectives["SOV-2"]).toMatchObject({ seal: null, answered: 1, applicable: 2 });
    expect(objectiveState(value.objectives["SOV-2"])).toBe("not-assessed");
    expect(value.seal).toBe(2);
  });

  it("counts a not-assessed objective as missing a target", () => {
    const question = (answerId: string | null, seal: number | null) => ({ answerId, seal, provenance: answerId ? "measured" : "unknown" });
    const stored = OBJECTIVE_IDS.map((id) => ({
      id: id.toLowerCase(),
      sovereignty: { objectiveId: id, seal: 0, questions: id === "SOV-2" ? [question(null, 0)] : [question("5", 4)] },
    }));
    expect(shortfalls(sovereigntySummaryOf(stored), { "SOV-2": 1, "SOV-3": 4 })).toEqual(["SOV-2"]);
  });
});

describe("matrix target profile", () => {
  it("reads and writes the target in the URL, ignoring values outside 1 to 4", () => {
    const params = new URLSearchParams("sov-1=2&sov-6=3&sov-8=9&sov-2=0&only=1");
    const profile = parseTargetProfile((key) => params.get(key));
    expect(profile).toEqual({ "SOV-1": 2, "SOV-6": 3 });
    expect(targetProfileQuery(profile, { only: "1" })).toBe("sov-1=2&sov-6=3&only=1");
    expect(targetProfileQuery({})).toBe("");
  });

  it("names the objectives below the target, counts a missing summary as missing every target, and lets a not-applicable objective pass", () => {
    const value = summary({ "SOV-6": 4, "SOV-1": 1, "SOV-8": null });
    expect(shortfalls(value, { "SOV-1": 2, "SOV-6": 3, "SOV-8": 4 })).toEqual(["SOV-1"]);
    expect(meetsTarget(value, { "SOV-6": 3, "SOV-8": 4 })).toBe(true);
    expect(meetsTarget(null, { "SOV-6": 1 })).toBe(false);
    expect(meetsTarget(null, {})).toBe(true);
  });

  it("lists analysed components, highest overall SEAL first", () => {
    const repository = (name: string, sovereignty: unknown) =>
      ({ owner: "org", name, repoUrl: `https://github.com/org/${name}`, latestAnalysis: sovereignty === undefined ? null : { sovereignty } }) as unknown as RepoSummary;
    const rows = matrixRows([repository("b", summary({})), repository("a", null), repository("c", summary({ "SOV-1": 0 })), repository("d", undefined)]);
    expect(rows.map((row) => [row.name, row.summary?.seal ?? null])).toEqual([["org/b", 2], ["org/c", 0], ["org/a", null]]);
  });
});

describe("SEAL filter and compare", () => {
  it("filters the Components list on a minimum overall SEAL from ?seal=", () => {
    const filter = parseHistoryFilter(undefined, undefined, undefined, undefined, undefined, "2");
    expect(filter.minSeal).toBe(2);
    expect(parseHistoryFilter(undefined, undefined, undefined, undefined, undefined, "7").minSeal).toBeNull();
    const entry = (seal: number | null) =>
      ({ lifecycle: { status: "measured" }, basisset: { entries: [] }, sovereignty: seal === null ? null : { ...summary({}), seal } }) as unknown as HistoryIndexEntry;
    expect(matchesFilter(entry(2), filter)).toBe(true);
    expect(matchesFilter(entry(1), filter)).toBe(false);
    expect(matchesFilter(entry(null), filter)).toBe(false);
    expect(buildHistoryHref({ sort: "rating", direction: "desc", seal: 3 })).toBe("/components?sort=rating&direction=desc&seal=3");
  });

  it("compares the overall and per-objective SEALs, higher is better", () => {
    const rows = compareSeals(summary({ "SOV-6": 4 }), summary({ "SOV-6": 3, "SOV-8": null }));
    expect(rows[0]).toMatchObject({ id: "overall", winner: "equal" });
    expect(rows.find((row) => row.id === "SOV-6")?.winner).toBe("a");
    expect(rows.find((row) => row.id === "SOV-8")?.winner).toBe("not-comparable");
    expect(compareSeals(null, summary({}))[0].winner).toBe("not-comparable");
  });
});
