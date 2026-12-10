import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  collectDocumentationSignals,
  documentationFiles,
  headingsOf,
  isDocFile,
  isDocsSiteUrl,
  isOwnSite,
  languageOf,
  linksOf,
  readDocsHistory,
  readDocumentationSignals,
  sampleFiles,
} from "@/lib/documentation/signals";
import { LINKS_PER_HOST, MAX_EXTERNAL_LINKS, MAX_SAMPLED_FILES } from "@/lib/documentation/rules";

const DUTCH =
  "Deze handleiding legt uit hoe je de applicatie installeert en gebruikt. Je hebt een server nodig met Docker. " +
  "Daarna kan je de configuratie aanpassen aan de wensen van de gemeente. Als er een fout optreedt, kijk dan in de logboeken van de server en neem contact op met de beheerder.";
const ENGLISH =
  "This guide explains how to install the application and how to use it. You need a server with Docker. " +
  "After that you can change the configuration to fit the needs of your organisation. If something goes wrong, check the logs of the server and contact the administrator.";

describe("isDocFile", () => {
  it("counts pages and root documents, not vendored code, test data or source files", () => {
    expect(isDocFile("README.md")).toBe(true);
    expect(isDocFile("CHANGELOG")).toBe(true);
    expect(isDocFile("docs/install.mdx")).toBe(true);
    expect(isDocFile("website/docs/intro.rst")).toBe(true);
    expect(isDocFile("node_modules/pkg/README.md")).toBe(false);
    expect(isDocFile("vendor/lib/docs/index.md")).toBe(false);
    expect(isDocFile("tests/fixtures/sample.md")).toBe(false);
    expect(isDocFile("src/user/service.ts")).toBe(false);
  });
});

describe("headingsOf and linksOf", () => {
  it("reads Markdown and reStructuredText headings, not lines in code blocks", () => {
    const text = "# Installation\n\nText\n\n```\n# not a heading\n```\n\nConfiguration\n=============\n\n## **Usage**";
    expect(headingsOf(text)).toEqual(["Installation", "Configuration", "Usage"]);
  });

  it("reads inline, reference, reStructuredText and bare links", () => {
    const text = '[a](https://a.nl/x "title") [b](./b.md)\n[ref]: https://ref.nl\n`c <https://c.nl>`_ and see https://d.nl/page.';
    expect(linksOf(text)).toEqual(["https://a.nl/x", "./b.md", "https://ref.nl", "https://c.nl", "https://d.nl/page."]);
  });
});

describe("isDocsSiteUrl", () => {
  it("accepts documentation hosts and paths, not forges, badges or registries", () => {
    expect(isDocsSiteUrl("https://conductionnl.github.io/openregister")).toBe(true);
    expect(isDocsSiteUrl("https://docs.example.org")).toBe(true);
    expect(isDocsSiteUrl("https://open-zaak.readthedocs.io/en/latest/")).toBe(true);
    expect(isDocsSiteUrl("https://www.gemeente.nl/documentatie/app")).toBe(true);
    expect(isDocsSiteUrl("https://www.gemeente.nl/app")).toBe(false);
    expect(isDocsSiteUrl("https://www.gemeente.nl/docs/app")).toBe(true);
    expect(isDocsSiteUrl("https://github.com/org/repo/tree/main/docs")).toBe(false);
    expect(isDocsSiteUrl("https://img.shields.io/badge/docs-blue")).toBe(false);
    expect(isDocsSiteUrl("https://readthedocs.org/projects/app/badge/?version=latest")).toBe(false);
    expect(isDocsSiteUrl("not a url")).toBe(false);
  });
});

describe("languageOf", () => {
  it("tells Dutch from English and gives no answer for too little text", () => {
    expect(languageOf(DUTCH)).toBe("nl");
    expect(languageOf(ENGLISH)).toBe("en");
    expect(languageOf("Install it.")).toBeNull();
    expect(languageOf(`\`\`\`\n${ENGLISH}\n\`\`\``)).toBeNull();
  });
});

describe("sampleFiles", () => {
  it("reads READMEs and index pages first and stops at the limit", () => {
    const files = [...Array.from({ length: 80 }, (_, index) => `docs/deep/page${index}.md`), "docs/index.md", "README.md", "CONTRIBUTING.md"];
    const sample = sampleFiles(files);
    expect(sample.slice(0, 3)).toEqual(["README.md", "CONTRIBUTING.md", "docs/index.md"]);
    expect(sample).toHaveLength(MAX_SAMPLED_FILES);
  });
});

describe("collectDocumentationSignals", () => {
  const tree = [
    "README.md",
    "README.nl.md",
    "CONTRIBUTING.md",
    "CHANGELOG.md",
    "docs/installation.md",
    "docs/admin/settings.md",
    "docs/architecture.md",
    "docs/guide.md",
    "openapi.yaml",
    "mkdocs.yml",
    "src/user/service.ts",
    "tests/fixtures/api/openapi.yaml",
  ];

  it("finds every kind from paths and headings and the API reference from an OpenAPI document", () => {
    const signals = collectDocumentationSignals(tree, { "docs/guide.md": "# User guide\n\nHow to use it." });
    expect(signals.docFiles).toBe(8);
    expect(signals.kinds.install).toEqual(["docs/installation.md"]);
    expect(signals.kinds.administration).toEqual(["docs/admin/settings.md"]);
    expect(signals.kinds.architecture).toEqual(["docs/architecture.md"]);
    expect(signals.kinds.contributing).toEqual(["CONTRIBUTING.md"]);
    expect(signals.kinds.changelog).toEqual(["CHANGELOG.md"]);
    expect(signals.kinds.user).toEqual(["docs/guide.md: User guide"]);
    expect(signals.kinds.api).toEqual(["openapi.yaml"]);
    expect(signals.generators).toEqual(["mkdocs.yml (MkDocs)"]);
  });

  it("does not take a source folder named user for a user guide", () => {
    expect(collectDocumentationSignals(["src/user/README.ts", "README.md"], {}).kinds.user).toEqual([]);
  });

  it("finds the site in the generator configuration, a CNAME file and README links", () => {
    const signals = collectDocumentationSignals([...tree, "docusaurus.config.js", "docs/CNAME"], {
      "mkdocs.yml": "site_name: x\nsite_url: https://docs.example-app.nl/\n",
      "docusaurus.config.js": "module.exports = { url: 'https://org.github.io', baseUrl: '/app/' }",
      "docs/CNAME": "handbook.example-app.nl\n",
      "README.md": "See [the docs](https://app.readthedocs.io/en/latest/) and [code](https://github.com/org/app).",
    });
    expect(signals.siteUrls.sort()).toEqual(
      ["https://app.readthedocs.io/en/latest", "https://docs.example-app.nl", "https://handbook.example-app.nl", "https://org.github.io/app"].sort()
    );
  });

  it("takes a README documentation link as the site only when it belongs to the repository", () => {
    const readme = "[ours](https://app.example.nl/docs?ref=readme) [pages](https://org.github.io/x) [tool](https://docs.n8n.io)";
    const signals = collectDocumentationSignals(tree, { "README.md": readme }, { owner: "Org", name: "app" });
    expect(signals.siteUrls.sort()).toEqual(["https://app.example.nl/docs", "https://org.github.io/x"]);
    expect(isOwnSite("https://open-zaak.readthedocs.io", { owner: "open-zaak", name: "open-zaak" })).toBe(true);
    expect(isOwnSite("https://docs.n8n.io", { owner: "org", name: "app" })).toBe(false);
  });

  it("finds Dutch and English from locale paths and text", () => {
    const signals = collectDocumentationSignals(tree, { "README.md": ENGLISH, "docs/guide.md": DUTCH });
    expect(signals.languages.nl).toEqual(["README.nl.md (locale path)", "docs/guide.md (Dutch text)"]);
    expect(signals.languages.en).toEqual(["README.md (English text)"]);
  });

  it("checks relative links against the tree and keeps a bounded sample of external links", () => {
    const external = Array.from({ length: 8 }, (_, index) => `[l${index}](https://one.org/p${index})`).join(" ");
    const signals = collectDocumentationSignals(tree, {
      "README.md": `[ok](docs/installation.md) [dir](docs/admin) [noext](docs/guide) [gone](docs/missing.md) [anchor](#top) [abs](/docs/x) [local](http://localhost:8080) ${external}`,
      "docs/installation.md": "[up](../CONTRIBUTING.md) [other](https://two.org/a)",
    });
    expect(signals.internalLinks).toBe(5);
    expect(signals.brokenInternalLinks).toEqual(["README.md -> docs/missing.md"]);
    expect(signals.externalLinks).toHaveLength(LINKS_PER_HOST + 1);
    expect(signals.externalLinks).toContain("https://two.org/a");
    expect(signals.externalLinks.length).toBeLessThanOrEqual(MAX_EXTERNAL_LINKS);
  });

  it("reads the sampled pages, the generator configuration and CNAME files", () => {
    expect(documentationFiles(["README.md", "src/a.ts", "mkdocs.yml", "docs/CNAME", "vendor/x/mkdocs.yml"]).sort()).toEqual(
      ["README.md", "docs/CNAME", "mkdocs.yml"].sort()
    );
  });
});

describe("readDocsHistory", () => {
  let root: string;
  const git = (args: string[], date?: string) =>
    execFileSync("git", ["-C", root, ...args], {
      env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.org", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.org" },
    });
  const commit = async (file: string, date: string) => {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), date);
    git(["add", "."]);
    git(["commit", "-q", "-m", file], date);
  };

  beforeAll(async () => {
    root = await mkdtemp(path.join(os.tmpdir(), "docs-history-"));
    git(["init", "-q"]);
    await commit("docs/install.md", "2026-01-10T10:00:00Z");
    await commit("CHANGELOG.md", "2026-05-01T10:00:00Z");
    await commit("src/app.ts", "2026-03-01T10:00:00Z");
  });

  afterAll(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it("dates the last documentation change without the changelog, and the last code change", async () => {
    const { history, error } = await readDocsHistory(root, "HEAD", new Date("2026-06-01T00:00:00Z"));
    expect(error).toBeUndefined();
    // git writes UTC as "+00:00" or, since 2.56, as "Z"; the instant is what counts
    expect(history?.windowStart).toBeNull();
    expect(Date.parse(history?.lastDocsChange ?? "")).toBe(Date.parse("2026-01-10T10:00:00Z"));
    expect(Date.parse(history?.lastCodeChange ?? "")).toBe(Date.parse("2026-03-01T10:00:00Z"));
  });

  it("reads the history as part of the signals", async () => {
    const signals = await readDocumentationSignals(root, ["docs/install.md", "CHANGELOG.md", "src/app.ts"], { fetchRef: "HEAD", now: new Date() });
    expect(signals.kinds.install).toEqual(["docs/install.md"]);
    expect(Date.parse(signals.history?.lastDocsChange ?? "")).toBe(Date.parse("2026-01-10T10:00:00Z"));
    const without = await readDocumentationSignals(root, ["docs/install.md"]);
    expect(without.history).toBeNull();
    expect(without.historyError).toBe("the history was not read");
  });

  it("says why when the folder is not a git checkout", async () => {
    const plain = await mkdtemp(path.join(os.tmpdir(), "docs-plain-"));
    try {
      const { history, error } = await readDocsHistory(plain, "HEAD", new Date());
      expect(history).toBeNull();
      expect(error).toMatch(/^not a git checkout/);
    } finally {
      await rm(plain, { recursive: true, force: true });
    }
  });
});
