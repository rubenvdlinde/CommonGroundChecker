import { describe, expect, it } from "vitest";
import {
  checkDocumentationQuality,
  docsSiteCandidates,
  freshnessRating,
  storedDocumentationSignals,
  type DocumentationInput,
} from "@/lib/checkers/documentation";
import { loadDeclarations } from "@/lib/declarations";
import { DOC_KINDS } from "@/lib/frameworks/docs";
import type { DocumentationSignals } from "@/lib/documentation/signals";
import type { DocsLinkReport } from "@/lib/documentation/links";
import type { CheckResult, PublicCodeData } from "@/lib/types";

function signals(overrides: Partial<DocumentationSignals> = {}): DocumentationSignals {
  return {
    docFiles: 10,
    kinds: Object.fromEntries(DOC_KINDS.map((kind) => [kind, []])) as unknown as DocumentationSignals["kinds"],
    generators: [],
    siteUrls: [],
    externalLinks: [],
    internalLinks: 0,
    brokenInternalLinks: [],
    languages: { nl: [], en: [] },
    sampled: 10,
    history: { lastDocsChange: "2026-11-20T10:00:00+00:00", lastCodeChange: "2026-12-01T10:00:00+00:00", windowStart: "2025-12-09" },
    ...overrides,
  };
}

const NO_LINKS: DocsLinkReport = { sites: [], links: [], checkedAt: "2026-12-09T00:00:00.000Z" };

function publiccode(descriptions: Array<{ language: string; documentation?: string; apiDocumentation?: string }>): PublicCodeData {
  return {
    descriptions: descriptions.map((item) => ({ documentation: null, apiDocumentation: null, ...item })),
  } as unknown as PublicCodeData;
}

function declarations(yaml: string) {
  return loadDeclarations((file) => (file === "declarations.yml" ? `schema-version: "1.0"\nlast-reviewed: "2026-12-01"\ndeclared-by: "Supplier"\n${yaml}` : undefined), {
    today: "2026-12-09",
  });
}

function run(input: Partial<DocumentationInput> = {}): Record<string, CheckResult> {
  const results = checkDocumentationQuality({ signals: signals(), links: NO_LINKS, ...input });
  return Object.fromEntries(results.map((result) => [result.id, result]));
}

const ALL_KINDS = Object.fromEntries(DOC_KINDS.map((kind) => [kind, [`docs/${kind}.md`]])) as unknown as DocumentationSignals["kinds"];

describe("documentation coverage", () => {
  it("rates the share of kinds found and passes from half", () => {
    const full = run({ signals: signals({ kinds: ALL_KINDS }) }).documentation;
    expect(full).toMatchObject({ status: "pass", rating: 5.5 });
    expect(full.message).toMatch(/^7 of 7 kinds of documentation \(100%\)/);

    const kinds = { ...ALL_KINDS, user: [], api: [], architecture: [], administration: [] };
    const partial = run({ signals: signals({ kinds }) }).documentation;
    expect(partial.status).toBe("warn");
    expect(partial.rating).toBeCloseTo(0.5 + (5 * 3) / 7, 2);
    expect(partial.message).toContain("Missing: administration and configuration, user guide, API reference, architecture and design.");
  });

  it("keeps the documentation locations of the scan settings as plain evidence lines", () => {
    expect(run({ documentationLocations: ["https://docs.example.org", "docs/"] }).documentation.evidence).toContain("https://docs.example.org");
  });

  it("counts the publiccode.yml API documentation as an API reference", () => {
    const result = run({ publiccode: publiccode([{ language: "en", apiDocumentation: "https://api.example.org" }]) }).documentation;
    const api = result.docs!.questions.find((question) => question.id === "coverage.api")!;
    expect(api).toMatchObject({ answerId: "met", provenance: "measured" });
  });

  it("lets a declaration count where the measurement found nothing, and keeps a found kind measured", () => {
    const decl = declarations(
      "docs:\n  coverage.user:\n    answer: met\n    evidence:\n      - https://handleiding.example.nl\n  coverage.install:\n    answer: not-met\n  coverage.api:\n    answer: not-applicable\n"
    );
    const result = run({ signals: signals({ kinds: { ...signals().kinds, install: ["INSTALL.md"] } }), declarations: decl }).documentation;
    const byId = Object.fromEntries(result.docs!.questions.map((question) => [question.id, question]));
    expect(byId["coverage.user"]).toMatchObject({ answerId: "met", provenance: "declared" });
    expect(byId["coverage.install"]).toMatchObject({ answerId: "met", provenance: "measured" });
    expect(byId["coverage.install"].contradiction).toMatch(/the measurement counts/);
    expect(byId["coverage.api"].answerId).toBe("not-applicable");
    expect(result.rating).toBeCloseTo(0.5 + (5 * 2) / 6, 2);
    expect(result.message).toContain("2 declared in declarations.yml");
    expect(result.evidence).toContain("User guide (declared): https://handleiding.example.nl");
  });

  it("stores the signals for a scan of the same commit and puts the measured answers on the result", () => {
    const result = run().documentation;
    expect(storedDocumentationSignals([result])).toEqual(signals());
    expect(storedDocumentationSignals(null)).toBeNull();
    expect(result.frameworkAnswers).toHaveLength(7);
    expect(result.frameworkAnswers![0]).toMatchObject({ frameworkId: "docs", questionId: "coverage.install", answerId: "not-met", confidence: "partial" });
  });
});

describe("documentation published and working", () => {
  it("passes a site that answers with working links", () => {
    const links: DocsLinkReport = {
      ...NO_LINKS,
      sites: [{ url: "https://docs.example.org", outcome: "ok", detail: "200" }],
      links: [
        { url: "https://a.org", outcome: "ok", detail: "200" },
        { url: "https://b.org", outcome: "refused", detail: "403" },
      ],
    };
    const result = run({ links, signals: signals({ internalLinks: 9 }) }).docspublished;
    expect(result).toMatchObject({ status: "pass", rating: 5.5 });
    expect(result.docs!.linkHealth).toEqual({ counted: 10, broken: 0, share: 0 });
    expect(result.message).toContain("1 external links refused the checker or did not answer in time");
  });

  it("weighs the site 60% and the links 40%, and 20% broken links score 0", () => {
    const links: DocsLinkReport = {
      ...NO_LINKS,
      sites: [{ url: "https://docs.example.org", outcome: "ok", detail: "200" }],
      links: [{ url: "https://gone.org", outcome: "broken", detail: "404" }],
    };
    const result = run({ links, signals: signals({ internalLinks: 4 }) }).docspublished;
    expect(result.rating).toBe(3.5);
    expect(result.evidence).toContain("Broken link: https://gone.org (404)");
  });

  it("rates documentation without a site as partly published, and a site that does not answer as not published", () => {
    expect(run().docspublished).toMatchObject({ rating: 3, status: "warn" });
    const down = run({ links: { ...NO_LINKS, sites: [{ url: "https://docs.example.org", outcome: "broken", detail: "host not found" }] } }).docspublished;
    expect(down).toMatchObject({ rating: 0.5, status: "fail" });
    expect(down.docs!.questions[0]).toMatchObject({ answerId: "not-met", provenance: "measured" });
  });

  it("lets a declared site count when no site was found, and visits its evidence", () => {
    const decl = declarations("docs:\n  published.site:\n    answer: met\n    evidence:\n      - https://portal.example.nl/docs\n");
    expect(run({ declarations: decl }).docspublished.docs!.questions[0]).toMatchObject({ answerId: "met", provenance: "declared" });
    expect(docsSiteCandidates({ signals: signals(), declarations: decl })).toEqual(["https://portal.example.nl/docs"]);
  });

  it("collects the site addresses from publiccode.yml, the settings, the repository and a documentation homepage", () => {
    expect(
      docsSiteCandidates({
        signals: signals({ siteUrls: ["https://org.github.io/app"] }),
        publiccode: publiccode([{ language: "nl", documentation: "https://docs.example.nl/" }]),
        documentationLocations: ["https://docs.example.nl", "not a url"],
        homepage: "https://example.nl",
      })
    ).toEqual(["https://docs.example.nl", "https://org.github.io/app"]);
  });
});

describe("documentation freshness", () => {
  it("rates the lag in bands and 5.5 for a change after the last release", () => {
    expect(freshnessRating(0, false)).toBe(5.5);
    expect(freshnessRating(30, false)).toBe(5.5);
    expect(freshnessRating(31, false)).toBe(4.5);
    expect(freshnessRating(180, false)).toBe(3.5);
    expect(freshnessRating(365, false)).toBe(2.5);
    expect(freshnessRating(366, false)).toBe(1);
    expect(freshnessRating(null, false)).toBe(1);
    expect(freshnessRating(400, true)).toBe(5.5);
  });

  it("compares the last documentation change with the code and the last release", () => {
    const history = { lastDocsChange: "2026-05-01T00:00:00+00:00", lastCodeChange: "2026-12-01T00:00:00+00:00", windowStart: null };
    const stale = run({ signals: signals({ history }) }).docsfreshness;
    expect(stale).toMatchObject({ status: "warn", rating: 2.5 });
    expect(stale.docs!.freshness!.lagDays).toBe(214);
    const released = run({ signals: signals({ history }), lastRelease: { tag: "v1.0.0", publishedAt: "2026-04-01T00:00:00Z" } }).docsfreshness;
    expect(released).toMatchObject({ status: "pass", rating: 5.5 });
    expect(released.message).toContain("the documentation changed after it");
  });

  it("fails documentation that did not change in the history window", () => {
    const result = run({ signals: signals({ history: { lastDocsChange: null, lastCodeChange: "2026-12-01T00:00:00+00:00", windowStart: "2025-12-09" } }) }).docsfreshness;
    expect(result).toMatchObject({ status: "fail", rating: 1 });
    expect(result.message).toContain("did not change since 2025-12-09");
  });

  it("is not measured without history, unless a declaration answers", () => {
    const unread = run({ signals: signals({ history: null, historyError: "the history could not be fetched (timeout)" }) }).docsfreshness;
    expect(unread.status).toBe("info");
    expect(unread.message).toBe("Not measured: the history could not be fetched (timeout).");
    const decl = declarations("docs:\n  freshness.current:\n    answer: partly\n");
    expect(run({ signals: signals({ history: null }), declarations: decl }).docsfreshness).toMatchObject({ status: "warn", rating: 3 });
  });
});

describe("documentation language", () => {
  it("rates Dutch above English and a Dutch description as partly Dutch", () => {
    const both = run({ signals: signals({ languages: { nl: ["docs/nl/ (locale path)"], en: ["README.md (English text)"] } }) }).docslanguage;
    expect(both).toMatchObject({ status: "pass", rating: 5.5, message: "Dutch: available. English: available." });
    const english = run({ signals: signals({ languages: { nl: [], en: ["README.md (English text)"] } }) }).docslanguage;
    expect(english).toMatchObject({ status: "warn", rating: 2 });
    const described = run({
      signals: signals({ languages: { nl: [], en: ["README.md (English text)"] } }),
      publiccode: publiccode([{ language: "nl" }, { language: "en" }]),
    }).docslanguage;
    expect(described).toMatchObject({ status: "warn", rating: 3, message: "Dutch: a description only. English: available." });
    expect(run().docslanguage).toMatchObject({ status: "fail", rating: 0.5 });
  });

  it("lets a declaration of Dutch documentation elsewhere count", () => {
    const decl = declarations("docs:\n  language.nl:\n    answer: met\n    evidence:\n      - https://handleiding.example.nl\n");
    const result = run({ signals: signals({ languages: { nl: [], en: ["README.md (English text)"] } }), declarations: decl }).docslanguage;
    expect(result).toMatchObject({ status: "pass", rating: 5.5 });
  });

  it("is not applicable when both languages are declared not applicable", () => {
    const decl = declarations("docs:\n  language.nl:\n    answer: not-applicable\n  language.en:\n    answer: not-applicable\n");
    expect(run({ declarations: decl }).docslanguage).toMatchObject({ status: "info", notApplicable: true });
  });
});
