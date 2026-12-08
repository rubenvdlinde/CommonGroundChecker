import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getFramework } from "@/lib/frameworks";
import { SFPC, SFPC_SOURCE, sfpcMeasurability } from "@/lib/frameworks/sfpc";
import standard from "@/lib/frameworks/sfpc.standard.json";
import { DERIVED_REQUIREMENTS } from "@/lib/sfpc/measure";

const ROOT = path.join(__dirname, "../../..");

describe("the Standard for Public Code data", () => {
  it("has the 16 criteria and 112 requirements of version 0.8.0: 46 MUST, 51 SHOULD, 15 MAY", () => {
    expect(SFPC.version).toBe("0.8.0");
    expect(SFPC_SOURCE.published).toBe("2024-01-09");
    expect(SFPC.objectives).toHaveLength(16);
    expect(SFPC.questions).toHaveLength(112);
    const count = (level: string) => SFPC.questions.filter((question) => question.level === level).length;
    expect([count("MUST"), count("SHOULD"), count("MAY")]).toEqual([46, 51, 15]);
    expect(getFramework("sfpc")).toBe(SFPC);
  });

  it("gives every requirement a stable id <criterion>.<n> in the order of the criterion", () => {
    for (const criterion of SFPC.objectives) {
      const ids = SFPC.questions.filter((question) => question.objectiveId === criterion.id).map((question) => question.id);
      expect(ids, criterion.id).toEqual(ids.map((_, index) => `${criterion.id}.${index + 1}`));
    }
    expect(SFPC.questions[2]).toMatchObject({
      id: "code-in-the-open.3",
      level: "MUST",
      text: "The codebase MUST NOT contain sensitive information regarding users, their organization or third parties.",
    });
  });

  it("has a derivation for exactly the requirements it calls measurable or partly measurable", () => {
    const derivable = SFPC.questions.filter((question) => question.measurability !== "declaration").map((question) => question.id);
    expect([...DERIVED_REQUIREMENTS].sort()).toEqual(derivable.sort());
    expect(sfpcMeasurability("require-review-of-contributions.1")).toBe("measurable");
    expect(sfpcMeasurability("use-plain-english.7")).toBe("partly");
    expect(sfpcMeasurability("bundle-policy-and-source-code.1")).toBe("declaration");
  });

  it("answers every requirement met, partly or not met", () => {
    for (const question of SFPC.questions) {
      expect(question.answers.map((answer) => answer.id)).toEqual(["not-met", "partly", "met"]);
    }
  });
});

describe("extract-sfpc.py", () => {
  it("reads criteria, requirements and their RFC 2119 level from a checkout of the Standard", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "sfpc-"));
    try {
      const out = path.join(dir, "out.json");
      const run = spawnSync(
        "python3",
        ["-I", path.join(ROOT, "scripts/frameworks/extract-sfpc.py"), path.join(ROOT, "tests/fixtures/sfpc-standard"), out],
        { encoding: "utf-8" }
      );
      expect(run.status, run.stderr).toBe(0);
      const data = JSON.parse(readFileSync(out, "utf-8"));
      expect(data.version).toBe("9.9.0");
      expect(data.source.published).toBe("2030-03-03");
      expect(data.criteria.map((criterion: { id: string; title: string }) => [criterion.id, criterion.title])).toEqual([
        ["first-thing", "First thing"],
        ["second-thing", "Second thing"],
      ]);
      expect(data.criteria[0].description).toBe("An introduction of the criterion.");
      expect(data.requirements.map((item: { id: string; level: string }) => [item.id, item.level])).toEqual([
        ["first-thing.1", "MUST"],
        ["first-thing.2", "MUST"],
        ["first-thing.3", "SHOULD"],
        ["first-thing.4", "MAY"],
        ["second-thing.1", "SHOULD"],
        ["second-thing.2", "MAY"],
      ]);
      expect(data.requirements[0].text).toBe("The codebase MUST do one thing.");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("produced the committed data from release tag 0.8.0", () => {
    expect(standard.source.tag).toBe("0.8.0");
    expect(standard.source.repository).toBe("https://github.com/publiccodenet/standard");
    expect(standard.source.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
});
