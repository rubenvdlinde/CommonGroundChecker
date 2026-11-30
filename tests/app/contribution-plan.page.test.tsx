/* @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({ notFound: vi.fn() }));

import ContributionPlanPage from "@/app/docs/contribution-plan/page";
import RatingGuidePage from "@/app/docs/page";
import AboutPage from "@/app/about/page";
import {
  CONTRIBUTION_PLAN_PATH,
  OPEN_QUESTIONS,
  PLAN_GROUPS,
  PLAN_ISSUE_URL,
  allPlannedPrs,
} from "@/lib/contributionPlan";

afterEach(() => cleanup());

describe("contribution plan page", () => {
  it("renders every group and every planned pull request in order", () => {
    render(<ContributionPlanPage />);
    for (const group of PLAN_GROUPS) {
      const section = document.getElementById(group.id)!;
      expect(within(section).getByRole("heading", { level: 2, name: group.title })).toBeTruthy();
      expect(Array.from(section.querySelectorAll("h3")).map((heading) => heading.textContent)).toEqual(
        group.prs.map((pr) => `${allPlannedPrs().indexOf(pr) + 1}. ${pr.title}`)
      );
    }
  });

  it("links each see it link, each replaced pull request and each dependency", () => {
    render(<ContributionPlanPage />);
    for (const pr of allPlannedPrs()) {
      const item = document.getElementById(`pr-${pr.id}`)!;
      const hrefs = Array.from(item.querySelectorAll("a")).map((link) => link.getAttribute("href"));
      for (const link of pr.seeIt) expect(hrefs, pr.id).toContain(link.href);
      for (const id of pr.dependsOn) expect(hrefs, pr.id).toContain(`#pr-${id}`);
      expect(hrefs.filter((href) => href?.includes("/pull/"))).toHaveLength(pr.replaces.length);
      if (pr.seeIt.length === 0) expect(within(item).getByText(pr.seeItNote!)).toBeTruthy();
    }
  });

  it("links issue #54, proposes closing only after agreement, and asks the open questions", () => {
    render(<ContributionPlanPage />);
    expect(screen.getAllByRole("link", { name: "issue #54" })[0].getAttribute("href")).toBe(PLAN_ISSUE_URL);
    expect(screen.getByText(/close the open pull requests in favour of this stack, after agreeing it with you/)).toBeTruthy();
    expect(screen.getByText(/83 pull requests/)).toBeTruthy();
    for (const question of OPEN_QUESTIONS) expect(screen.getByText(question)).toBeTruthy();
    expect(document.getElementById("stays-on-fork")).toBeTruthy();
  });

  it("is linked from the rating guide and from About", () => {
    render(<RatingGuidePage />);
    expect(screen.getByRole("link", { name: "The contribution plan" }).getAttribute("href")).toBe(CONTRIBUTION_PLAN_PATH);
    cleanup();
    render(<AboutPage />);
    const references = document.getElementById("references")!;
    expect(
      within(references).getByRole("link", { name: "The contribution plan for the upstream checker" }).getAttribute("href")
    ).toBe(CONTRIBUTION_PLAN_PATH);
  });

  it("checks every See it anchor on About against the rendered page", () => {
    render(<AboutPage />);
    for (const pr of allPlannedPrs()) {
      for (const link of pr.seeIt.filter((candidate) => candidate.href.startsWith("/about#"))) {
        expect(document.getElementById(link.href.split("#")[1]), link.href).toBeTruthy();
      }
    }
  });
});
