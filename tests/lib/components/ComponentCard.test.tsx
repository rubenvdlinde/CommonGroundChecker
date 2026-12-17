/* @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

import ComparePageView from "@/components/ComparePageView";
import ComponentCard from "@/components/ComponentCard";
import HistoryPageClient from "@/components/HistoryPageClient";
import type { RepoSummary } from "@/generated/openapi-client";
import { compareSideFrom } from "@/lib/compareSide";
import { buildHistoryIndex } from "@/lib/historyIndex";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

afterEach(cleanup);

const checkedAt = "2026-11-11T15:39:33Z";

function summary(owner: string, name: string, rating: number, passed: boolean): RepoSummary {
  return {
    id: `${owner}-${name}`,
    owner,
    name,
    repoUrl: `https://github.com/${owner}/${name}`,
    helmChartLocations: [],
    dockerLocations: [],
    apiSpecificationLocations: [],
    documentationLocations: [],
    displayName: null,
    shortDescription: `What ${name} does.`,
    logoUrl: null,
    updatedAt: checkedAt,
    followed: true,
    checkIntervalHours: 168,
    lastCheckedAt: checkedAt,
    nextCheckAt: null,
    analysisCount: 3,
    openDropCount: 2,
    version: "1.2.3",
    latestAnalysis: {
      checkedAt,
      score: 80,
      rating,
      endorsement: { passed, reasons: passed ? [] : ["a"] },
      issueCounts: { errors: passed ? 0 : 1, warnings: 2 },
    },
  } as unknown as RepoSummary;
}

function cardOf(repository: RepoSummary) {
  return buildHistoryIndex([repository], { basisset: null, today: "2026-12-17" })[0];
}

function sideOf(repository: RepoSummary, withCard: boolean) {
  return compareSideFrom({
    owner: repository.owner,
    repo: repository.name,
    repoUrl: repository.repoUrl,
    analysis: {
      checkedAt,
      rating: (repository.latestAnalysis as { rating: number }).rating,
      results: [{ id: "license", title: "License", status: "pass", message: "" }],
    },
    card: withCard ? cardOf(repository) : null,
  });
}

describe("ComponentCard", () => {
  it("renders the component list's card unchanged", () => {
    const repository = summary("example", "card-repo", 3.4, true);
    const { container: list } = render(
      <HistoryPageClient sort="date" direction="desc" query="" repositories={[repository]} />
    );
    const listCard = within(list).getByRole("link", { name: /card-repo/ }).outerHTML;
    cleanup();

    const { container } = render(<ComponentCard repository={cardOf(repository)} />);
    expect(within(container).getByRole("link", { name: /card-repo/ }).outerHTML).toBe(listCard);
  });

  it("shows the name, rating, endorsement, drops, analyses and version", () => {
    render(<ComponentCard repository={cardOf(summary("example", "card-repo", 3.4, true))} />);
    const card = screen.getByRole("link", { name: /card-repo/ });

    expect(within(card).getByRole("img", { name: "Overall rating 3.4 of 5.5, 3 stars" })).toBeTruthy();
    expect(within(card).getByText("Suitable")).toBeTruthy();
    expect(within(card).getByText("What card-repo does.")).toBeTruthy();
    expect(within(card).getByText("3 analyses")).toBeTruthy();
    expect(within(card).getByText("2 open drops")).toBeTruthy();
    expect(within(card).getByText("Followed")).toBeTruthy();
    expect(within(card).getByText("Version: 1.2.3")).toBeTruthy();
  });
});

describe("the compare page shows the component list's card for each side", () => {
  it("renders both cards with name, stars and endorsement", () => {
    const a = sideOf(summary("example", "first", 4.2, true), true);
    const b = sideOf(summary("example", "second", 2.1, false), true);
    render(
      <ComparePageView options={[]} selectedA="example/first" selectedB="example/second" a={a} b={b} functionalityNames={{}} />
    );

    const first = screen.getByRole("link", { name: /example\/first/ });
    const second = screen.getByRole("link", { name: /example\/second/ });
    expect(within(first).getByRole("img", { name: "Overall rating 4.2 of 5.5, 4 stars" })).toBeTruthy();
    expect(within(first).getByText("Suitable")).toBeTruthy();
    expect(within(second).getByRole("img", { name: "Overall rating 2.1 of 5.5, 2 stars" })).toBeTruthy();
    expect(within(second).getByText("Not yet suitable")).toBeTruthy();
    expect(screen.queryByText(/^Checked /)).toBeNull();
  });

  it("keeps the short heading for a side the component list has no entry for", () => {
    const a = sideOf(summary("example", "first", 4.2, true), true);
    const b = sideOf(summary("example", "second", 2.1, false), false);
    render(
      <ComparePageView options={[]} selectedA="example/first" selectedB="example/second" a={a} b={b} functionalityNames={{}} />
    );

    expect(screen.getByRole("link", { name: /example\/first/ })).toBeTruthy();
    expect(screen.getAllByText(/^Checked /)).toHaveLength(1);
  });
});
