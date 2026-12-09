import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadDeclarations } from "@/lib/declarations";
import { applyConformanceRuns, conformancePlan, conformanceSuitesFor } from "@/lib/features/conformance";
import { evidenceChecker, repositoryPathOf } from "@/lib/features/evidence";
import { featureReportOf, readFeatureReport } from "@/lib/features/read";
import { fetchReference } from "@/lib/features/fetchReference";
import {
  REFERENCE_SPECS,
  findReference,
  referenceEntryOf,
  referenceVersions,
  versionNumber,
  type ReferenceSpec,
} from "@/lib/features/references";
import { featuresTemplate } from "@/lib/features/template";
import {
  verifyFeatures,
  verifyFunctions,
  verifyStandard,
  withCuratedFunctions,
  type FeatureReport,
  type StandardClaim,
} from "@/lib/features/verify";
import { featuresResult } from "@/lib/checkers/features";
import { resolveSupportsId } from "@/lib/standards";
import { parseYaml } from "@/lib/staticSite/config";

const TODAY = "2026-12-09";
const SPEC = (version: string): ReferenceSpec => ({
  standard: "zgw-zaken",
  version,
  title: "Zaken API",
  url: `https://example.org/zaken/${version}/openapi.yaml`,
  repository: "VNG-Realisatie/gemma-zaken",
  publisher: "VNG Realisatie",
  commit: "abc",
  path: `zaken/${version}/openapi.yaml`,
});

function zaken(version: string, paths: string[]) {
  return {
    openapi: "3.0.3",
    info: { title: "Zaken API", version },
    paths: Object.fromEntries(paths.map((item) => [item, { get: {} }])),
  };
}

const REFERENCE_PATHS = Array.from({ length: 20 }, (_, i) => `/resource${i}`).concat(["/zaken", "/statussen", "/resultaten"]);
const reference = zaken("1.5.1", REFERENCE_PATHS);
const fetchFixed = async () => reference;

describe("references", () => {
  it("reads the version number of an info.version", () => {
    expect(versionNumber("1.3.0 (v1)")).toBe("1.3.0");
    expect(versionNumber(2)).toBe("2");
    expect(versionNumber(undefined)).toBeNull();
  });

  it("knows the official specifications of the ZGW APIs, each at a pinned commit", () => {
    expect(referenceVersions("zgw-zaken")).toContain("1.5.1");
    for (const spec of REFERENCE_SPECS) {
      expect(spec.url).toContain(spec.commit);
      expect(spec.commit).toMatch(/^[0-9a-f]{40}$/);
    }
  });

  it("finds an exact version, or the highest of a series", () => {
    const specs = [SPEC("2.4.0"), SPEC("2.4.3"), SPEC("2.10.0"), SPEC("3.0.0")];
    expect(findReference("zgw-zaken", "2.4.3", specs)?.version).toBe("2.4.3");
    expect(findReference("zgw-zaken", "2.x", specs)?.version).toBe("2.10.0");
    expect(findReference("zgw-zaken", "2.4", specs)?.version).toBe("2.4.3");
    expect(findReference("zgw-zaken", "2.4.9", specs)).toBeNull();
    expect(findReference("objects-api", "2.x", specs)).toBeNull();
  });

  it("makes an entry from the file's own title and version", () => {
    const source = { repository: "VNG-Realisatie/gemma-zaken", publisher: "VNG", commit: "c0ffee", paths: [] };
    expect(referenceEntryOf(source, "a/openapi.yaml", "openapi: 3.0.0\ninfo:\n  title: Zaken API\n  version: 1.5.1\npaths: {}\n"))
      .toMatchObject({ standard: "zgw-zaken", version: "1.5.1", url: "https://raw.githubusercontent.com/VNG-Realisatie/gemma-zaken/c0ffee/a/openapi.yaml" });
    expect(referenceEntryOf(source, "b.yaml", "info:\n  title: Something else\n  version: 1.0.0\n")).toBeNull();
    expect(referenceEntryOf(source, "c.yaml", ": not yaml : [")).toBeNull();
  });

  describe("fetchReference", () => {
    let dir: string | undefined;
    afterEach(async () => {
      if (dir) await rm(dir, { recursive: true, force: true });
    });

    it("fetches once, then reads the cache", async () => {
      dir = await mkdtemp(path.join(os.tmpdir(), "cgc-reference-test-"));
      const spec = { ...SPEC("9.9.9"), url: `https://example.org/${Math.random()}.yaml` };
      const fetchImpl = vi.fn(async () => new Response("info:\n  title: Zaken API\n  version: 9.9.9\n")) as unknown as typeof fetch;
      expect(await fetchReference(spec, { cacheDir: dir, fetchImpl })).toMatchObject({ info: { version: "9.9.9" } });
      expect(await fetchReference(spec, { cacheDir: dir, fetchImpl })).toMatchObject({ info: { version: "9.9.9" } });
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(await readdir(dir)).toHaveLength(1);
    });

    it("gives null when the reference cannot be read", async () => {
      dir = await mkdtemp(path.join(os.tmpdir(), "cgc-reference-test-"));
      const spec = { ...SPEC("9.9.8"), url: `https://example.org/${Math.random()}.yaml` };
      const fetchImpl = vi.fn(async () => new Response("gone", { status: 404 })) as unknown as typeof fetch;
      expect(await fetchReference(spec, { cacheDir: dir, fetchImpl })).toBeNull();
    });
  });
});

describe("verifyStandard", () => {
  const claim = { id: "zgw-zaken", version: "1.5.1", source: "declarations" as const, evidence: [] };

  it("is verified when the repository's file has the operations of the declared version", async () => {
    const result = await verifyStandard(claim, [{ file: "api/zaken.yaml", document: zaken("1.5.1", REFERENCE_PATHS) }], fetchFixed);
    expect(result.status).toBe("verified");
    expect(result.operations).toEqual({ total: 23, present: 23, missing: [] });
    expect(result.reference?.version).toBe("1.5.1");
    expect(result.conformance.map((suite) => suite.id)).toEqual(["vng-zgw-oas", "vng-zgw-business-rules"]);
  });

  it("is partly verified when the file states another version or misses some operations", async () => {
    const otherVersion = await verifyStandard(claim, [{ file: "z.yaml", document: zaken("1.5.0", REFERENCE_PATHS) }], fetchFixed);
    expect(otherVersion.status).toBe("partly");
    expect(otherVersion.reason).toContain("states version 1.5.0");
    const some = await verifyStandard(claim, [{ file: "z.yaml", document: zaken("1.5.1", REFERENCE_PATHS.slice(0, 15)) }], fetchFixed);
    expect(some.status).toBe("partly");
    expect(some.operations?.missing).toHaveLength(8);
  });

  it("is contradicted when the file has fewer than half of the operations", async () => {
    const result = await verifyStandard(
      { ...claim, openapi: "z.yaml" },
      [{ file: "z.yaml", document: zaken("1.5.1", ["/zaken", "/statussen", "/resultaten"]) }],
      fetchFixed
    );
    expect(result.status).toBe("contradicted");
  });

  it("is not verifiable without a reference, a version, a file, or a specification at all", async () => {
    const documents = [{ file: "z.yaml", document: zaken("1.5.1", REFERENCE_PATHS) }];
    expect((await verifyStandard({ ...claim, version: "0.1.0" }, documents, fetchFixed)).reason).toContain("has no official specification");
    expect((await verifyStandard({ ...claim, version: null }, documents, fetchFixed)).status).toBe("not-verifiable");
    expect((await verifyStandard(claim, [], fetchFixed)).reason).toContain("generated at run time");
    expect((await verifyStandard({ ...claim, id: "stuf", version: "0301" }, documents, fetchFixed)).reason).toContain("declared only");
    expect((await verifyStandard({ ...claim, id: "made-up" }, documents, fetchFixed)).reason).toContain("not in the checker's registry");
    expect((await verifyStandard(claim, documents, async () => null)).reason).toContain("could not be read");
  });
});

describe("verifyFunctions", () => {
  const standard = (status: StandardClaim["status"]): StandardClaim => ({
    id: "zgw-zaken",
    name: "Zaken API",
    version: "1.5.1",
    source: "declarations",
    evidence: [],
    status,
    reason: "",
    conformance: [],
  });
  const fn = (evidence: Array<{ url: string; resolves: boolean | null }> = [], source: "declarations" | "curated" = "declarations") => ({
    id: "registreren-en-delen-van-zaken",
    name: "Registreren en delen van zaken",
    source,
    evidence: evidence.map((item) => ({ ...item, kind: "docs" as const })),
    standards: [],
  });

  it("verifies a function through a verified standard that provides it", () => {
    const [claim] = verifyFunctions([fn()], [standard("verified")]);
    expect(claim.status).toBe("verified");
    expect(claim.standards).toEqual(["zgw-zaken"]);
  });

  it("verifies a function by an evidence link that resolves", () => {
    expect(verifyFunctions([fn([{ url: "https://example.org/a", resolves: true }])], [])[0].status).toBe("verified");
  });

  it("follows the status of the standard it goes through otherwise", () => {
    expect(verifyFunctions([fn()], [standard("partly")])[0].status).toBe("partly");
    expect(verifyFunctions([fn()], [standard("contradicted")])[0].status).toBe("contradicted");
  });

  it("is declared only without evidence that resolves", () => {
    expect(verifyFunctions([fn([{ url: "https://example.org/gone", resolves: false }])], [])[0].reason).toContain("does not resolve");
    expect(verifyFunctions([fn([], "curated")], [])[0].reason).toContain("curated by the checker");
    expect(verifyFunctions([fn()], [])[0].status).toBe("not-verifiable");
  });
});

describe("verifyFeatures", () => {
  const declarations = loadDeclarations(
    (file) =>
      file === "declarations.yml"
        ? `schema-version: "1.0"
last-reviewed: "2026-12-01"
declared-by: Example B.V.
features:
  functions:
    - id: registreren-en-delen-van-zaken
    - id: beheren-van-zaken
      evidence: [https://github.com/example/app/blob/main/docs/cases.md]
    - id: not-a-gemma-function
    - id: genereren-van-documenten
      valid-until: "2026-12-02"
  standards:
    - id: zgw-zaken
      version: "1.5.1"
    - id: objects-api
      version: "2.x"
`
        : undefined,
    { today: TODAY }
  );

  it("verifies declared, publiccode.yml and OpenAPI claims, highest precedence first", async () => {
    const report = await verifyFeatures({
      declarations,
      publiccodeSupports: [
        resolveSupportsId("https://vng-realisatie.github.io/gemma-zaken/standaard/zaken/redoc-1.0.0.html"),
        resolveSupportsId("https://vng-realisatie.github.io/gemma-zaken/standaard/besluiten/redoc-1.0.1.html"),
      ],
      openApiDocuments: [
        { file: "zaken.yaml", document: zaken("1.5.1", REFERENCE_PATHS) },
        { file: "catalogi.yaml", document: { info: { title: "Catalogi API", version: "1.3.1" }, paths: {} } },
      ],
      functionNames: {
        "registreren-en-delen-van-zaken": "Registreren en delen van zaken",
        "beheren-van-zaken": "Beheren van zaken",
        "genereren-van-documenten": "Genereren van documenten",
      },
      fetchReference: fetchFixed,
      checkEvidence: evidenceChecker({ host: "github.com", owner: "example", repo: "app" }, ["docs/cases.md"]),
    });
    expect(report.standards.map((claim) => [claim.id, claim.version, claim.source])).toEqual([
      ["zgw-zaken", "1.5.1", "declarations"],
      ["objects-api", "2.x", "declarations"],
      ["zgw-besluiten", "1.0.1", "publiccode"],
      ["zgw-catalogi", "1.3.1", "openapi"],
    ]);
    expect(report.standards[0].status).toBe("verified");
    expect(report.functions.map((claim) => [claim.id, claim.status])).toEqual([
      ["registreren-en-delen-van-zaken", "verified"],
      ["beheren-van-zaken", "verified"],
    ]);
    expect(report.warnings.join(" ")).toContain("not-a-gemma-function is not a GEMMA application service");
    expect(report.warnings.join(" ")).toContain("genereren-van-documenten expired");

    const result = featuresResult(report);
    expect(result.status).toBe("info");
    expect(result.message).toContain("4 standards");
    expect(result.evidence?.[0]).toMatch(/^Verified: Zaken API 1.5.1 \(declared in declarations.yml\)/);
  });

  it("uses the curated functions only when the supplier declares none", () => {
    const names = { "registreren-en-delen-van-zaken": "Registreren en delen van zaken" };
    const curated = withCuratedFunctions(null, ["registreren-en-delen-van-zaken", "unknown"], names);
    expect(curated.functions).toHaveLength(1);
    expect(curated.functions[0].source).toBe("curated");
    const declared: FeatureReport = {
      functions: [{ ...curated.functions[0], source: "declarations" }],
      standards: [],
      warnings: [],
    };
    expect(withCuratedFunctions(declared, ["beheren-van-zaken"], names).functions[0].source).toBe("declarations");
  });

  it("reads a stored report back by shape", () => {
    const report = { functions: [{ id: "a", name: "A", reason: "r", status: "verified" }, { id: 1 }], standards: [], warnings: ["w", 2] };
    expect(readFeatureReport(report)?.functions).toEqual([{ id: "a", name: "A", reason: "r", status: "verified", evidence: [], standards: [] }]);
    expect(readFeatureReport(report)?.warnings).toEqual(["w"]);
    expect(readFeatureReport({ functions: [] })).toBeNull();
    expect(featureReportOf([{ id: "features", features: report }])?.functions).toHaveLength(1);
    expect(featureReportOf([{ id: "standards" }])).toBeNull();
  });
});

describe("evidence", () => {
  const location = { host: "github.com", owner: "Example", repo: "App" };

  it("reads a blob or tree link of the repository itself as a path", () => {
    expect(repositoryPathOf("https://github.com/example/app/blob/main/docs/a%20b.md", location)).toBe("docs/a b.md");
    expect(repositoryPathOf("https://gitlab.com/example/app/-/tree/main/src", { ...location, host: "gitlab.com" })).toBe("src");
    expect(repositoryPathOf("https://github.com/other/app/blob/main/x", location)).toBeNull();
    expect(repositoryPathOf("not a url", location)).toBeNull();
  });

  it("checks repository links in the tree and other links once over the network", async () => {
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) =>
      new Response(null, { status: init?.method === "HEAD" ? 405 : 200 })
    ) as unknown as typeof fetch;
    const check = evidenceChecker(location, ["docs/a.md", "src/x/y.ts"], { fetchImpl });
    expect(await check("https://github.com/example/app/blob/main/docs/a.md")).toEqual({ resolves: true, kind: "code" });
    expect(await check("https://github.com/example/app/tree/main/src/x")).toEqual({ resolves: true, kind: "code" });
    expect(await check("https://github.com/example/app/blob/main/docs/gone.md")).toEqual({ resolves: false, kind: "code" });
    expect(await check("https://example.org/docs")).toEqual({ resolves: true, kind: "docs" });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(await check("http://example.org/docs")).toEqual({ resolves: false, kind: "docs" });
    const failing = evidenceChecker(location, [], { fetchImpl: (async () => { throw new Error("offline"); }) as unknown as typeof fetch });
    expect(await failing("https://example.org/docs")).toEqual({ resolves: null, kind: "docs" });
  });
});

describe("conformance", () => {
  const claim = (id: string, status: StandardClaim["status"]) => ({ id, status, reason: "Compared." });

  it("lists the VNG suites for the ZGW standards and plans each suite once", () => {
    expect(conformanceSuitesFor("zgw-zaken")).toHaveLength(2);
    expect(conformanceSuitesFor("objects-api")).toHaveLength(0);
    const plan = conformancePlan({ standards: [{ id: "zgw-zaken" }, { id: "zgw-catalogi" }] });
    expect(plan.map((item) => item.suite.id)).toEqual(["vng-zgw-oas", "vng-zgw-business-rules"]);
    expect(plan[0].standards).toEqual(["zgw-zaken", "zgw-catalogi"]);
    expect(plan[0].command).toMatch(/^npx newman@\d+\.\d+\.\d+ run /);
  });

  it("puts the outcome of runs on the claims they cover", () => {
    const report = { standards: [claim("zgw-zaken", "partly"), claim("zgw-catalogi", "verified"), claim("objects-api", "partly")] };
    const passed = applyConformanceRuns(report, [{ suiteId: "vng-zgw-oas", ranAt: TODAY, assertions: 10, failed: 0 }]);
    expect(passed.standards.map((item) => item.status)).toEqual(["verified", "verified", "partly"]);
    expect(passed.standards[0].reason).toContain("10 of 10 assertions passed");
    const failed = applyConformanceRuns(report, [{ suiteId: "vng-zgw-oas", ranAt: TODAY, assertions: 10, failed: 2 }]);
    expect(failed.standards.map((item) => item.status)).toEqual(["partly", "partly", "partly"]);
    expect((failed.standards[2] as { conformanceRuns?: unknown }).conformanceRuns).toBeUndefined();
  });
});

describe("featuresTemplate", () => {
  it("is valid as generated and declares nothing", () => {
    const text = featuresTemplate({ docsUrl: "/docs/declarations#features", functionalitiesUrl: "/functionalities", today: TODAY });
    expect(text).toContain("zgw-zaken: Zaken API; compared for");
    expect(text).toContain("stuf: StUF; declared only");
    const declarations = loadDeclarations((file) => (file === "declarations.yml" ? text : undefined), { today: TODAY });
    expect(declarations.files[0]).toMatchObject({ valid: true, errors: [] });
    expect(declarations.features).toEqual({ functions: [], standards: [] });
    expect(parseYaml(text)).toHaveProperty("features");
  });
});

describe("the features section of declarations.yml", () => {
  const load = (text: string) => loadDeclarations((file) => (file === "declarations.yml" ? text : undefined), { today: TODAY });

  it("reads functions and standards, each dated and attributed like an answer", () => {
    const declarations = load(`schema-version: "1.0"
last-reviewed: "2026-12-01"
declared-by: Example B.V.
features:
  standards:
    - id: zgw-zaken
      version: "1.5.1"
      openapi: /src/zaken/openapi.yaml
      declared-by: Example B.V., API team
      valid-until: "2027-01-01"
`);
    expect(declarations.files[0].valid).toBe(true);
    expect(declarations.features?.standards[0]).toMatchObject({
      id: "zgw-zaken",
      version: "1.5.1",
      openapi: "src/zaken/openapi.yaml",
      declaredBy: "Example B.V., API team",
      declaredAt: "2026-12-01",
      expired: false,
    });
    expect(declarations.features?.functions).toEqual([]);
  });

  it("rejects a file whose features break the schema or the dates", () => {
    const wrongVersion = load(`schema-version: "1.0"
last-reviewed: "2026-12-01"
declared-by: Example B.V.
features:
  standards:
    - id: zgw-zaken
      version: latest
`);
    expect(wrongVersion.files[0].valid).toBe(false);
    expect(wrongVersion.features).toBeUndefined();
    const dates = load(`schema-version: "1.0"
last-reviewed: "2026-12-01"
features:
  functions:
    - id: beheren-van-zaken
      declared-by: Example B.V.
      valid-until: "2026-11-01"
    - id: registreren-en-delen-van-zaken
`);
    expect(dates.files[0].errors).toEqual([
      "/features/functions/0/valid-until 2026-11-01 is before declared-at 2026-12-01",
      "/features/functions/1 has no declared-by, and the file has none either",
    ]);
  });
});
