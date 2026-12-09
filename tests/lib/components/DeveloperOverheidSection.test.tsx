/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import CategoryRatings from "@/components/CategoryRatings";
import DeveloperOverheidSection from "@/components/DeveloperOverheidSection";
import { REPOSITORY_RULES } from "@/lib/developerOverheid/rules";
import type { CheckResult } from "@/lib/types";

function result(id: string, status: CheckResult["status"], extra: Partial<CheckResult> = {}): CheckResult {
  return { id, title: `${id} title`, description: "", status, message: "", ...extra };
}

const results = [
  ...REPOSITORY_RULES.map((rule, index) => result(rule.criterionId, index < 5 ? "pass" : "warn")),
  result("supportfile", "pass"),
  result("governancefile", "warn"),
  result("dco", "warn"),
  result("bestpracticesbadge", "warn"),
  result("opensourcehealth", "warn", {
    measurements: [
      { id: "vulnerabilities", title: "Vulnerabilities", aspects: ["vulnerabilities"], rows: [{ label: "Low", value: "2", thresholds: {}, stars: null }] },
    ],
  }),
];

describe("DeveloperOverheidSection", () => {
  afterEach(() => cleanup());

  it("shows their score, the seven rules with their level and the rating from the score", () => {
    render(<DeveloperOverheidSection results={results} rating={4.1} />);

    expect(screen.getByText("71%")).toBeTruthy();
    expect(document.body.textContent?.replace(/\s+/g, " ")).toContain("developer.overheid.nl score: 71%. 5 of 7 repository rules pass.");
    expect(screen.getByRole("img", { name: /developer\.overheid\.nl rating 4\.1 of 5\.5/ })).toBeTruthy();
    const table = screen.getByRole("table", { name: /The seven repository rules of their ORT configuration v0\.0\.4/ });
    const contributing = within(table).getByRole("row", { name: /CONTRIBUTING\.md/ });
    expect(within(contributing).getByText("Error")).toBeTruthy();
    expect(within(contributing).getByText("Passes")).toBeTruthy();
    const changelog = within(table).getByRole("row", { name: /CHANGELOG/ });
    expect(within(changelog).getByText("Warning")).toBeTruthy();
    expect(within(changelog).getByText("Fails")).toBeTruthy();
  });

  it("shows the OSV rule beside the score and the checklist items as not checked by their scan", () => {
    render(<DeveloperOverheidSection results={results} rating={4.1} />);

    expect(screen.getByText(/finds 2 dependencies with a known advisory, so this rule fails/)).toBeTruthy();
    expect(screen.getByRole("table", { name: /from the developer\.overheid\.nl checklist, not checked by their scan/ })).toBeTruthy();
    const link = screen.getByRole("link", { name: "ORT configuration v0.0.4" });
    expect(link.getAttribute("href")).toBe("https://github.com/developer-overheid-nl/ort-config/releases/tag/v0.0.4");
    expect(screen.getByText(/do not call their API/)).toBeTruthy();
  });

  it("says not measured for a scan from before the rules", () => {
    render(<DeveloperOverheidSection results={[result("license", "pass")]} rating={null} />);

    expect(screen.getByText(/Not measured: this scan ran before the checker applied the developer\.overheid\.nl rules/)).toBeTruthy();
  });

  it("is the developer.overheid.nl block of the category ratings", () => {
    render(<CategoryRatings results={results} categoryRatings={{ "developer.overheid.nl": 4.1 }} aspectRatings={{}} />);

    const heading = screen.getByRole("heading", { level: 4, name: "developer.overheid.nl" });
    expect(within(heading).getByRole("link").getAttribute("href")).toBe("/docs/developer-overheid-nl");
  });
});
