import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadLandscapeComponents } from "@/lib/functionalities/load";

const FILE = path.resolve(__dirname, "../../fixtures/functionalities/repositories.yml");

const repository = (owner: string, name: string, features?: unknown) => ({
  owner,
  name,
  repoUrl: `https://github.com/${owner}/${name}`,
  latestAnalysis: features === undefined ? { score: 1 } : { score: 1, features },
});

describe("loadLandscapeComponents", () => {
  it("prefers the functions a supplier declares over the curated list, with their statuses", async () => {
    const components = await loadLandscapeComponents(
      [
        repository("maykinmedia", "open-object"),
        repository("ConductionNL", "openregister", {
          functions: [{ id: "beheren-van-zaken", status: "verified", source: "declarations" }],
          standards: [],
        }),
        repository("open-zaak", "open-zaak", {
          functions: [{ id: "registreren-en-delen-van-zaken", status: "verified", source: "declarations" }],
          standards: [],
        }),
        repository("example", "declared-only", {
          functions: [{ id: "beheren-van-zaken", status: "partly", source: "declarations" }],
          standards: [],
        }),
      ],
      FILE
    );
    expect(components.map((item) => [item.owner, item.functionalities, item.source, item.statuses ?? null, item.draft])).toEqual([
      ["maykinmedia", ["registreren-en-delen-van-basisgegevens"], "curated", null, true],
      ["ConductionNL", ["beheren-van-zaken"], "declarations", { "beheren-van-zaken": "verified" }, false],
      ["open-zaak", ["registreren-en-delen-van-zaken"], "declarations", { "registreren-en-delen-van-zaken": "verified" }, false],
      ["example", ["beheren-van-zaken"], "declarations", { "beheren-van-zaken": "partly" }, false],
    ]);
  });
});
