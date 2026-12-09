/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import FeatureComparison from "@/components/FeatureComparison";
import FeaturesSection from "@/components/FeaturesSection";
import { compareSideFrom } from "@/lib/compareSide";
import type { FeatureReport, StandardClaim } from "@/lib/features/claims";
import { componentFunctions, featureSummaryOf, functionIds, parseFeatureSummary, summariseFeatures } from "@/lib/features/summary";
import { buildLandscape, describeFeatureOverlap, functionalityOverlap } from "@/lib/functionalities/overlap";
import { EMPTY_TAXONOMY } from "@/lib/functionalities/taxonomy";

afterEach(cleanup);

const zaken = (status: StandardClaim["status"], version = "1.5.1"): StandardClaim => ({
  id: "zgw-zaken",
  name: "Zaken API",
  version,
  source: "declarations",
  evidence: [],
  status,
  reason: `Compared, ${status}.`,
  operations: { total: 69, present: 68, missing: ["HEAD /zaakobjecten/{}"] },
  reference: { version, url: "https://example.org/zaken.yaml", repository: "VNG-Realisatie/gemma-zaken", commit: "abc", publisher: "VNG Realisatie" },
  conformance: [{ id: "vng-zgw-oas", name: "ZGW OAS tests", collectionUrl: "https://example.org/c.json" }],
});

const fn = (id: string, name: string, status: StandardClaim["status"]) => ({
  id,
  name,
  source: "declarations" as const,
  evidence: [],
  standards: [],
  status,
  reason: `${name} is ${status}.`,
});

const reportA: FeatureReport = {
  functions: [fn("zaken", "Registreren en delen van zaken", "verified"), fn("documenten", "Registreren en delen van documenten", "not-verifiable")],
  standards: [zaken("verified")],
  warnings: [],
};
const reportB: FeatureReport = {
  functions: [fn("zaken", "Registreren en delen van zaken", "not-verifiable"), fn("documenten", "Registreren en delen van documenten", "verified")],
  standards: [zaken("partly", "1.4.0")],
  warnings: ["A warning."],
};
const names = { zaken: "Registreren en delen van zaken", documenten: "Registreren en delen van documenten", klanten: "Klanten" };

function side(owner: string, report: FeatureReport | null, functionalities: string[] = []) {
  return compareSideFrom({
    owner,
    repo: "app",
    displayName: owner,
    repoUrl: `https://github.com/${owner}/app`,
    analysis: {
      results: [
        { id: "license", title: "License", status: "pass", message: "" },
        ...(report ? [{ id: "features", title: "Features", status: "info", message: "", features: report }] : []),
      ],
    },
    functionalities,
  });
}

describe("feature summaries", () => {
  it("summarises a report and reads it back from index.json", () => {
    const summary = summariseFeatures(reportA);
    expect(summary.standards[0]).toEqual({
      id: "zgw-zaken",
      name: "Zaken API",
      version: "1.5.1",
      status: "verified",
      source: "declarations",
      operations: { present: 68, total: 69 },
    });
    expect(parseFeatureSummary(JSON.parse(JSON.stringify(summary)))).toEqual(summary);
    expect(parseFeatureSummary({ functions: [] })).toBeNull();
    expect(featureSummaryOf([{ id: "features", features: reportA }])?.functions).toHaveLength(2);
    expect(functionIds(summary, "verified")).toEqual(["zaken"]);
    expect(functionIds(null)).toEqual([]);
  });

  it("takes the declared functions, else the curated ones verified through the summary's standards", () => {
    expect(componentFunctions(summariseFeatures(reportA), ["klanten"])).toMatchObject({
      source: "declarations",
      ids: ["zaken", "documenten"],
    });
    const curated = componentFunctions(
      { functions: [], standards: [{ ...summariseFeatures(reportA).standards[0] }] },
      ["registreren-en-delen-van-zaken", "klanten"]
    );
    expect(curated).toEqual({
      source: "curated",
      ids: ["registreren-en-delen-van-zaken", "klanten"],
      statuses: { "registreren-en-delen-van-zaken": "verified", klanten: "not-verifiable" },
    });
  });
});

describe("overlap on verified features", () => {
  it("counts a component for a functionality only when verified, with verifiedOnly", () => {
    const taxonomy = {
      ...EMPTY_TAXONOMY,
      functionalities: [{ id: "zaken", name: "Zaken", gemmaId: "1", description: null }],
    };
    const components = [
      { owner: "a", name: "a", displayName: null, functionalities: ["zaken"], draft: false, statuses: { zaken: "verified" as const } },
      { owner: "b", name: "b", displayName: null, functionalities: ["zaken"], draft: false, statuses: { zaken: "partly" as const } },
    ];
    expect(buildLandscape(taxonomy, components)[0].kind).toBe("overlap");
    expect(buildLandscape(taxonomy, components, { verifiedOnly: true })[0].components.map((item) => item.owner)).toEqual(["a"]);
  });

  it("describes the verified overlap with the declared one next to it", () => {
    const declared = functionalityOverlap(["zaken", "documenten"], ["zaken", "documenten"]);
    expect(describeFeatureOverlap(functionalityOverlap(["zaken"], ["documenten"]), declared, "A", "B")).toBe(
      "On verified functionalities A and B share 0 of 2 (0%). On declared functionalities the overlap is 100%."
    );
    expect(describeFeatureOverlap(functionalityOverlap([], []), declared, "A", "B")).toMatch(/^Neither A nor B has a verified functionality yet/);
  });
});

describe("FeatureComparison", () => {
  it("shows declared and verified side by side and filters on verified only", () => {
    render(<FeatureComparison a={side("alpha", reportA)} b={side("beta", reportB)} functionalityNames={names} />);
    expect(screen.getByText("On verified functionalities alpha and beta share 0 of 2 (0%). On declared functionalities the overlap is 100%.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Both (2)" })).toBeTruthy();
    expect(screen.getByText("alpha: declared, verified. beta: declared, not verifiable.")).toBeTruthy();
    const row = screen.getByRole("row", { name: /Zaken API/ });
    expect(within(row).getByText("1.5.1: Verified, 68 of 69 operations")).toBeTruthy();
    expect(within(row).getByText("1.4.0: Partly verified, 68 of 69 operations")).toBeTruthy();

    fireEvent.click(screen.getByLabelText(/Verified only/));
    expect(screen.getByRole("heading", { name: "Both (0)" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Only alpha (1)" })).toBeTruthy();
    expect(screen.getByRole("row", { name: /Zaken API/ })).toBeTruthy();
  });

  it("keeps the curated comparison without a features result, with no filter", () => {
    render(<FeatureComparison a={side("alpha", null, ["zaken"])} b={side("beta", null, ["zaken", "klanten"])} functionalityNames={names} />);
    expect(screen.queryByLabelText(/Verified only/)).toBeNull();
    expect(screen.getByText(/alpha and beta share 1 of the 2 functionalities/)).toBeTruthy();
  });
});

describe("FeaturesSection", () => {
  it("lists standards and functions with status, source, coverage and conformance tests", () => {
    render(<FeaturesSection report={reportB} curated={[]} functionNames={names} />);
    expect(screen.getByRole("heading", { name: "Features" })).toBeTruthy();
    expect(screen.getByText("Zaken API 1.4.0")).toBeTruthy();
    expect(screen.getAllByText("Partly verified")).toHaveLength(1);
    expect(screen.getByText(/Operations of the official specification the file does not have \(1\)/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "the official specification 1.4.0" }).getAttribute("href")).toBe("https://example.org/zaken.yaml");
    expect(screen.getByText(/Conformance tests exist: ZGW OAS tests/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Registreren en delen van documenten" }).getAttribute("href")).toBe("/functionalities/documenten");
    expect(screen.getByText("A warning.")).toBeTruthy();
  });

  it("falls back to the curated list before the first features scan", () => {
    render(<FeaturesSection report={null} curated={["klanten"]} functionNames={names} />);
    expect(screen.getByText(/The latest scan ran before the checker verified features/)).toBeTruthy();
    expect(screen.getByText("curated by the checker")).toBeTruthy();
    expect(screen.getByText("Declared only: curated by the checker, without evidence.")).toBeTruthy();
  });
});
