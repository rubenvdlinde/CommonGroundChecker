/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

import SfpcSection from "@/components/SfpcSection";
import SovereigntySection from "@/components/SovereigntySection";
import type { DeclaredAnswer } from "@/lib/declarations";
import { assessCriteria } from "@/lib/sfpc/assess";
import { criterionResult } from "@/lib/sfpc/check";
import { assessObjectives } from "@/lib/sovereignty/assess";
import { objectiveResult } from "@/lib/sovereignty/check";

afterEach(cleanup);

function declared(questionId: string, answerId: string, evidence: DeclaredAnswer["evidence"] = []): DeclaredAnswer {
  return { questionId, answerId, evidence, declaredBy: "Example B.V.", declaredAt: "2026-12-01", expired: false, file: "declarations.yml" };
}

function lookup(answers: DeclaredAnswer[]) {
  return (id: string) => answers.find((answer) => answer.questionId === id);
}

function row(name: RegExp) {
  return screen.getAllByRole("row").find((item) => name.test(within(item).queryByRole("rowheader")?.textContent ?? ""))!;
}

describe("the provenance of each answer on a component page", () => {
  it("labels every CSF answer measured, signal, declared or unknown, with counts at the top", () => {
    const objectives = assessObjectives(
      {
        "SOV-5.7": { answerId: "4", confidence: "measured", evidence: ["SBOM published."] },
        "SOV-5.4": { answerId: "2", confidence: "partial", evidence: ["2 of 30 commits of known origin come from the EU/EEA."] },
        "SOV-6.2": { answerId: "3", confidence: "partial", evidence: ["Open standards it declares or implements: ZGW."] },
      },
      lookup([
        declared("SOV-5.4", "5", [{ url: "https://example.nl/team" }]),
        declared("SOV-1.2", "5"),
        declared("SOV-8.1", "not-applicable"),
      ])
    );
    render(<SovereigntySection results={objectives.map(objectiveResult)} rating={3} />);
    const counts = screen.getByRole("list", { name: "Where the answers to the 48 questions come from" });
    expect(counts.textContent).toBe("●1 measured◐1 signal○2 declared?43 unknown-1 not applicable");

    expect(row(/SOV-5\.7/).textContent).toMatch(/measured: ?4\. /);
    expect(row(/SOV-5\.7/).textContent).toContain("SBOM published.");
    const overridden = row(/SOV-5\.4/).textContent ?? "";
    expect(overridden).toMatch(/signal: ?2\. .*2 of 30 commits/);
    expect(overridden).toMatch(/declared: ?5\. .*\(1 evidence link\)/);
    expect(row(/SOV-6\.2/).textContent).toMatch(/signal: ?3\./);
    expect(row(/SOV-1\.2/).textContent).toContain("(evidence to follow)");
    expect(row(/SOV-8\.1/).textContent).toContain("not applicable");
    expect(row(/SOV-8\.2/).textContent).toContain("unknown");
  });

  it("labels the Standard for Public Code answers the same way", () => {
    const criteria = assessCriteria(
      {
        "code-in-the-open.3": { answerId: "met", confidence: "measured", evidence: ["Secret scanning: no secrets found."] },
        "code-in-the-open.1": { answerId: "met", confidence: "partial", evidence: ["The source code is public on github.com."] },
      },
      lookup([declared("code-in-the-open.2", "not-applicable"), declared("code-in-the-open.5", "partly")])
    );
    render(<SfpcSection results={criteria.map(criterionResult)} rating={3} />);
    const counts = screen.getByRole("list", { name: "Where the answers to the 112 requirements come from" });
    expect(counts.textContent).toBe("●1 measured◐1 signal○1 declared?108 unknown-1 not applicable");
    expect(row(/code-in-the-open\.3/).textContent).toMatch(/measured: ?met/);
    expect(row(/code-in-the-open\.1/).textContent).toMatch(/signal: ?met/);
    expect(row(/code-in-the-open\.5/).textContent).toMatch(/declared: ?partly met \(evidence to follow\)/);
  });
});
