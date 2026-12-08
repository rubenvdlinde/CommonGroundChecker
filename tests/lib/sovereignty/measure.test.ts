import { describe, expect, it } from "vitest";
import { CSF } from "@/lib/frameworks/csf";
import { CSF_DERIVATIONS, euCommitShare, measureCsf } from "@/lib/sovereignty/measure";
import { EU_FORGES, euForgeReason, hostInfo } from "@/lib/sovereignty/regions";
import { euMirrorLinks } from "@/lib/sovereignty/codeSignals";
import { codeSignals, signals } from "./fixtures";

const answer = (id: string, overrides = {}) => CSF_DERIVATIONS[id](signals(overrides));

describe("CSF measurements", () => {
  it("derive an answer only for the questions marked measurable or partly measurable", () => {
    const derivable = CSF.questions.filter((question) => question.measurability !== "declaration").map((question) => question.id);
    expect(Object.keys(CSF_DERIVATIONS).sort()).toEqual([...derivable].sort());
    expect(derivable).toHaveLength(29);
  });

  it("only give answers the question has, and mark measurable questions measured or partial", () => {
    const measured = measureCsf(signals());
    for (const [id, measurement] of Object.entries(measured)) {
      const question = CSF.questions.find((item) => item.id === id)!;
      expect(question.answers.map((item) => item.id), id).toContain(measurement.answerId);
      if (measurement.maxAnswerId) expect(Number(measurement.maxAnswerId), id).toBeGreaterThanOrEqual(Number(measurement.answerId));
      if (question.measurability === "partly") expect(measurement.confidence, id).toBe("partial");
      expect(measurement.evidence.length, id).toBeGreaterThan(0);
    }
  });

  it("rate a repository on GitHub as knowledge stored outside the EU, and one on an EU forge as EU-only", () => {
    expect(answer("SOV-4.5")).toMatchObject({ answerId: "1", confidence: "measured", maxAnswerId: "1" });
    expect(answer("SOV-4.5", { code: codeSignals({ euMirrors: ["https://codeberg.org/x/y"] }) })).toMatchObject({ answerId: "2" });
    expect(answer("SOV-4.5", { repositoryHost: hostInfo("code.overheid.nl") })).toMatchObject({ answerId: "4", confidence: "measured" });
    expect(answer("SOV-4.5", { repositoryHost: hostInfo("git.example.com") })).toBeNull();
  });

  it("raise SOV-4.5 for a public mirror on an EU forge, found in the README or publiccode.yml or declared, but not on gitlab.com", () => {
    const linked = answer("SOV-4.5", { code: codeSignals({ euMirrors: ["https://code.overheid.nl/org/app"] }) })!;
    expect(linked).toMatchObject({ answerId: "2", confidence: "measured" });
    expect(linked.evidence.join(" ")).toContain("https://code.overheid.nl/org/app (code.overheid.nl, run by the Dutch government)");
    const declared = answer("SOV-4.5", { declaredMirrors: ["https://codeberg.org/org/app"] })!;
    expect(declared.answerId).toBe("2");
    expect(declared.evidence.join(" ")).toContain("named in declarations.yml");
    expect(answer("SOV-4.5", { code: codeSignals({ euMirrors: ["https://gitlab.com/org/app"] }) })).toMatchObject({ answerId: "1" });
  });

  it("name the EU forges with their reason and accept a self-hosted forge on an EU country-code domain", () => {
    expect(euForgeReason("codeberg.org")).toContain("Codeberg e.V.");
    expect(euForgeReason("gitlab.opencode.de")).toContain("ZenDiS");
    expect(euForgeReason("gitlab.example.nl")).toBe("gitlab.example.nl, a self-hosted forge on an EU country-code domain");
    expect(euForgeReason("gitlab.com")).toBeNull();
    expect(euForgeReason("github.com")).toBeNull();
    expect(euForgeReason("docs.example.nl")).toBeNull();
    expect(EU_FORGES.map((forge) => forge.host)).toContain("code.overheid.nl");
    expect(
      euMirrorLinks("Mirror: https://codeberg.org/org/app. Also https://gitlab.com/org/app and https://code.overheid.nl/org")
    ).toEqual(["https://codeberg.org/org/app"]);
  });

  it("give open source with mostly EU contributors answer 4 on open source availability, and closed source answer 2", () => {
    expect(answer("SOV-6.3")).toMatchObject({ answerId: "4", confidence: "partial" });
    expect(answer("SOV-6.3", { contributors: null })).toMatchObject({ answerId: "3", confidence: "measured" });
    expect(answer("SOV-6.3", { openSourceLicence: false })).toMatchObject({ answerId: "2", maxAnswerId: "2" });
    expect(answer("SOV-6.3", { openSourceLicence: null })).toBeNull();
  });

  it("need enough commits of known origin before contributor origin counts", () => {
    expect(euCommitShare(signals())?.share).toBeCloseTo(0.9);
    expect(euCommitShare(signals({ contributors: { eu: 5, nonEu: 5, unknown: 90, scope: "", owner: null } }))).toBeNull();
    expect(answer("SOV-2.5")).toMatchObject({ answerId: "4", maxAnswerId: "4" });
    expect(answer("SOV-4.3")).toMatchObject({ answerId: "3" });
    expect(answer("SOV-4.3", { contributors: { eu: 10, nonEu: 90, unknown: 0, scope: "", owner: null } })).toMatchObject({ answerId: "1", maxAnswerId: "3" });
  });

  it("lower the answers on lock-in and non-EU services when the code has them", () => {
    const code = codeSignals({ cloudSdks: ["@aws-sdk/client-dynamodb (package.json)"], telemetryHosts: ["sentry.io in src/a.js"] });
    expect(answer("SOV-5.6")).toMatchObject({ answerId: "4", confidence: "measured" });
    expect(answer("SOV-5.6", { code })).toMatchObject({ answerId: "2", maxAnswerId: "3" });
    expect(answer("SOV-5.6", { code, proprietaryDependencies: ["DynamoDB"] })).toMatchObject({ answerId: "3" });
    expect(answer("SOV-4.1", { code })).toMatchObject({ answerId: "2", maxAnswerId: "2" });
    expect(answer("SOV-2.3", { code })).toMatchObject({ answerId: "2", confidence: "partial" });
    expect(answer("SOV-2.3")).toBeNull();
    expect(answer("SOV-1.8", { code })).toMatchObject({ answerId: "3" });
    expect(answer("SOV-1.8")).toMatchObject({ answerId: "4" });
  });

  it("see release execution on GitHub as non-EU, and an EU-hosted pipeline as EU control and execution", () => {
    expect(answer("SOV-5.5")).toMatchObject({ answerId: "2", maxAnswerId: "2" });
    expect(answer("SOV-5.5", { owner: null })).toMatchObject({ answerId: "1" });
    expect(
      answer("SOV-5.5", {
        repositoryHost: hostInfo("code.overheid.nl"),
        imageRegistries: [hostInfo("registry.example.nl")],
        code: codeSignals({ ciSystems: ["Woodpecker CI"] }),
      })
    ).toMatchObject({ answerId: "4" });
  });

  it("rate disclosure, patch autonomy and auditability from the security policy and the licence", () => {
    expect(answer("SOV-7.5")).toMatchObject({ answerId: "2", confidence: "measured" });
    expect(answer("SOV-7.5", { code: codeSignals({ securityTimelines: true }) })).toMatchObject({ answerId: "3", confidence: "partial" });
    expect(answer("SOV-7.5", { securityPolicy: false })).toMatchObject({ answerId: "1", maxAnswerId: "1" });
    expect(answer("SOV-7.6")).toMatchObject({ answerId: "5" });
    expect(answer("SOV-7.6", { tests: false })).toMatchObject({ answerId: "4" });
    expect(answer("SOV-7.7")).toMatchObject({ answerId: "5" });
    expect(answer("SOV-7.7", { openSourceLicence: false })).toBeNull();
  });

  it("answer only from evidence that is there, so missing signals leave questions unknown", () => {
    const bare = signals({ code: null, owner: null, copyrightOwner: null, contributors: null, standards: [], openApiDocuments: [], securityPolicy: false });
    const measured = measureCsf(bare);
    for (const id of ["SOV-1.1", "SOV-1.6", "SOV-2.5", "SOV-2.6", "SOV-3.1", "SOV-3.5", "SOV-5.5", "SOV-5.7", "SOV-6.1", "SOV-7.5"]) {
      expect(measured[id], id).toBeUndefined();
    }
  });

  it("derive the API and standards answers from the OpenAPI and API Design Rules results", () => {
    expect(answer("SOV-6.1")).toMatchObject({ answerId: "4", confidence: "measured" });
    expect(answer("SOV-6.1", { apiDesignRating: 2 })).toMatchObject({ answerId: "3" });
    expect(answer("SOV-6.2")).toMatchObject({ answerId: "3", confidence: "partial" });
    expect(answer("SOV-6.4")).toMatchObject({ answerId: "5" });
    expect(answer("SOV-6.4", { contributing: false })).toMatchObject({ answerId: "4" });
  });
});
