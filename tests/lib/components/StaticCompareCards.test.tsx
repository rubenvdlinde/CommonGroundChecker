/* @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

import StaticCompare from "@/components/StaticCompare";
import type { RepoSummary } from "@/generated/openapi-client";
import { buildHistoryIndex } from "@/lib/historyIndex";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("a=example/first&b=example/second"),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const checkedAt = "2026-11-11T15:39:33Z";

function summary(name: string, rating: number, passed: boolean): RepoSummary {
  return {
    id: name,
    owner: "example",
    name,
    repoUrl: `https://github.com/example/${name}`,
    displayName: null,
    analysisCount: 1,
    followed: false,
    version: null,
    latestAnalysis: { checkedAt, score: 80, rating, endorsement: { passed, reasons: passed ? [] : ["a"] } },
  } as unknown as RepoSummary;
}

const entry = (name: string) => ({
  owner: "example",
  name,
  displayName: null,
  repoUrl: `https://github.com/example/${name}`,
  path: `github.com/example/${name}`,
});
const latest = (rating: number) => ({
  analysis: { checkedAt, rating, results: [{ id: "license", title: "License", status: "pass", message: "" }] },
});

describe("the static compare page", () => {
  it("shows the build-time card of each side", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const body = url.endsWith("index.json")
          ? { repositories: [entry("first"), entry("second")] }
          : latest(url.includes("/first/") ? 4.2 : 2.1);
        return { ok: true, json: async () => body } as Response;
      })
    );
    const cards = Object.fromEntries(
      buildHistoryIndex([summary("first", 4.2, true), summary("second", 2.1, false)], { basisset: null, today: "2026-12-17" }).map(
        (card) => [`${card.owner}/${card.name}`, card]
      )
    );

    render(<StaticCompare options={[]} functionalityNames={{}} listed={{}} providers={{}} cards={cards} />);

    const first = await screen.findByRole("link", { name: /example\/first/ });
    expect(within(first).getByRole("img", { name: "Overall rating 4.2 of 5.5, 4 stars" })).toBeTruthy();
    expect(within(first).getByText("Suitable")).toBeTruthy();
    const second = screen.getByRole("link", { name: /example\/second/ });
    expect(within(second).getByText("Not yet suitable")).toBeTruthy();
  });
});
