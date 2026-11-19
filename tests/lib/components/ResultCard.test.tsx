/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ResultCard from "@/components/ResultCard";
import { PUBLICCODE_PROFILE_PATH } from "@/lib/publiccodeProfile";

function renderCard(props: Partial<Parameters<typeof ResultCard>[0]> = {}) {
  return render(
    <ResultCard
      id="complexity"
      title="Cyclomatic complexity (Lizard)"
      description="Tracks cyclomatic complexity."
      status="fail"
      message="Average CCN above the threshold."
      {...props}
    />
  );
}

function renderProfileCard(id: string) {
  render(<ResultCard id={id} title={id} description="" status="info" message="Message" />);
  fireEvent.click(screen.getByRole("button"));
}

describe("ResultCard", () => {
  afterEach(() => cleanup());

  it("shows a failing informative criterion as information, without a red fail badge", () => {
    const { container } = renderCard({ requirementLevel: "informative" });

    expect(screen.queryByText("Fail")).toBeNull();
    expect(screen.getByText("Info")).toBeTruthy();
    expect(container.querySelector(".bg-red-50, .border-red-300")).toBeNull();
    expect((container.firstElementChild as HTMLElement).className).toContain("bg-blue-50");
  });

  it("keeps the fail badge for a recommended or mandatory criterion", () => {
    renderCard({ requirementLevel: "recommended" });

    expect(screen.getByText("Fail")).toBeTruthy();
  });

  it("links a publiccode-related criterion to the profile", () => {
    renderProfileCard("maintenance");
    expect(
      screen.getByRole("link", { name: "How to fill publiccode.yml for this criterion" }).getAttribute("href")
    ).toBe(PUBLICCODE_PROFILE_PATH);
  });

  it("does not link other criteria to the profile", () => {
    renderProfileCard("docker");
    expect(screen.queryByRole("link", { name: "How to fill publiccode.yml for this criterion" })).toBeNull();
  });
});
