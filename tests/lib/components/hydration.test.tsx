/* @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";

import DropsCard from "@/components/DropsCard";
import HistoryPageClient from "@/components/HistoryPageClient";
import type { MaintenanceDrop, RepoSummary } from "@/generated/openapi-client";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}));

const ORIGINAL_TZ = process.env.TZ;
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/**
 * Renders on the "server" in UTC (the container's time zone) and hydrates in
 * a browser time zone on another calendar day, as React #418 needs.
 */
async function hydrationErrors(element: ReactElement): Promise<string[]> {
  process.env.TZ = "UTC";
  const html = renderToString(element);
  process.env.TZ = "Pacific/Kiritimati";
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.appendChild(container);
  const errors: string[] = [];
  const consoleError = vi.spyOn(console, "error").mockImplementation((...args) => errors.push(args.map(String).join(" ")));
  await act(async () => {
    hydrateRoot(container, element, { onRecoverableError: (error) => errors.push(String(error)) });
  });
  consoleError.mockRestore();
  container.remove();
  return errors;
}

// 23:30 UTC is already the next day in Kiritimati (UTC+14) and in Amsterdam it is 00:30.
const LATE = "2026-11-01T23:30:00Z";

describe("server and browser render the same dates", () => {
  afterEach(() => {
    process.env.TZ = ORIGINAL_TZ;
  });

  it("the Components list hydrates without a text mismatch", async () => {
    const repository = {
      id: "repo-1",
      owner: "open-zaak",
      name: "open-zaak",
      repoUrl: "https://github.com/open-zaak/open-zaak",
      analysisCount: 1,
      followed: true,
      nextCheckAt: LATE,
      latestAnalysis: { checkedAt: LATE, score: 71 },
    } as unknown as RepoSummary;
    const element = <HistoryPageClient sort="date" direction="desc" query="" repositories={[repository]} today="2026-11-02" />;
    expect(await hydrationErrors(element)).toEqual([]);
    process.env.TZ = "UTC";
    expect(renderToString(element).replaceAll("<!-- -->", "")).toContain("Last: 2-11-2026, 00:30:00");
  });

  it("the drops card hydrates without a text mismatch", async () => {
    const drop = {
      id: "d1",
      repoId: "repo-id",
      analysisId: "a2",
      previousAnalysisId: "a1",
      scannedRefKind: "release",
      kind: "criterion",
      subject: "license",
      label: "License",
      from: "pass",
      to: "fail",
      detectedAt: LATE,
      fixTermDays: 30,
      fixBy: LATE,
      resolvedAt: null,
      resolvedAnalysisId: null,
      overdue: false,
    } as MaintenanceDrop;
    const element = <DropsCard drops={[drop]} />;
    expect(await hydrationErrors(element)).toEqual([]);
    process.env.TZ = "UTC";
    expect(renderToString(element).replaceAll("<!-- -->", "")).toContain("fix by 2-11-2026");
  });
});
