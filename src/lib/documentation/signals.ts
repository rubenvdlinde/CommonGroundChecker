/**
 * What the scanned commit says about its documentation: which kinds exist,
 * which documentation generator and site it names, the links in its pages,
 * the languages it is written in and when it last changed compared with the
 * code. Read from the tree, a bounded sample of documentation files and the
 * git history of the checkout, without calls to the forge. It depends on the
 * commit only, so a scan of an unchanged commit reuses it.
 */
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { DOC_KINDS, type DocKind } from "../frameworks/docs";
import { proseOf } from "../sfpc/repoSignals";
import { HISTORY_MONTHS, LINKS_PER_HOST, MAX_EXTERNAL_LINKS, MAX_SAMPLED_FILES } from "./rules";

export interface DocsHistory {
  /** Commit date of the newest commit that changed documentation, ISO 8601; null when none in the window */
  lastDocsChange: string | null;
  /** Commit date of the newest commit that changed anything else */
  lastCodeChange: string | null;
  /** The oldest day the history was read back to, YYYY-MM-DD; null when the whole history was available */
  windowStart: string | null;
}

export interface DocumentationSignals {
  /** Documentation files in the repository, outside vendored code */
  docFiles: number;
  /** Per kind: the files or "file: heading" that show it */
  kinds: Record<DocKind, string[]>;
  /** Documentation generators, "file (tool)" */
  generators: string[];
  /** Documentation site addresses the repository names: generator configuration, CNAME and README links */
  siteUrls: string[];
  /** External links in the sampled pages, at most MAX_EXTERNAL_LINKS, at most LINKS_PER_HOST per host */
  externalLinks: string[];
  /** Relative links in the sampled pages that were resolved against the tree */
  internalLinks: number;
  /** Relative links whose target is not in the tree, "file -> target" */
  brokenInternalLinks: string[];
  /** Evidence of documentation in Dutch and in English: locale paths and files whose text is in that language */
  languages: { nl: string[]; en: string[] };
  /** The documentation files read for headings, links and language */
  sampled: number;
  /** When documentation and code last changed; null with historyError when it could not be read */
  history: DocsHistory | null;
  historyError?: string;
}

const MAX_FILE_BYTES = 256 * 1024;
const EVIDENCE_PER_KIND = 5;

const FOREIGN = /(^|\/)(node_modules|vendor|third_party|bower_components|\.git|dist|build|\.venv|site-packages)\//i;
const TEST_DATA = /(^|\/)(tests?|__tests__|spec|fixtures|__fixtures__|testdata|example-sets)\//i;
const DOC_EXTENSION = /\.(md|mdx|markdown|rst|adoc|asciidoc)$/i;
const DOC_DIR = /(^|\/)(docs?|documentation|website|handbook|manual|wiki|guides?)\//i;
const README = /^readme(\.[a-z-]+)?\.(md|markdown|rst|txt|adoc)$|^readme$/i;
const ROOT_DOCS = /^(readme|contributing|changelog|changes|history|news|release[-_]?notes|install|installation|security|governance|support)(\.[a-z-]+)?(\.(md|markdown|rst|txt|adoc))?$/i;
const API_SPEC = /(^|\/)[^/]*(openapi|swagger)[^/]*\.(ya?ml|json)$/i;

/** True for a file that is documentation: a text page outside vendored code and test data, or a root document such as the README. */
export function isDocFile(file: string): boolean {
  if (FOREIGN.test(file)) return false;
  if (!file.includes("/") && ROOT_DOCS.test(file)) return true;
  if (TEST_DATA.test(file)) return false;
  return DOC_EXTENSION.test(file);
}

/** Path patterns per kind, tested on documentation files. */
const KIND_PATHS: Record<DocKind, RegExp> = {
  install: /install|deploy|getting[-_ ]?started|quick[-_ ]?start|(^|[\/_-])set[-_ ]?up([\/_.-]|$)|aan[-_ ]de[-_ ]slag|hosting|(^|\/)docker[^/]*\.md|kubernetes|(^|\/)helm/i,
  administration: /admin|beheer|configur|settings|instellingen|operations|operator|maintenance|upgrad|backup|monitoring/i,
  user: /(^|[\/_-])(users?|usage|gebruik(er|ers)?|handleiding|manual|tutorials?|how[-_]?to|features|functionaliteit(en)?)([\/_.-]|$)|user[-_ ]?guide|gebruikershandleiding/i,
  api: /(^|[\/_-])api([\/_.-]|$)|api[-_ ]reference|endpoints|redoc/i,
  architecture: /architect|(^|[\/_-])design([\/_.-]|$)|(^|[\/_-])adrs?([\/_.-]|$)|decisions|arc42|(^|[\/_-])c4([\/_.-]|$)/i,
  contributing: /contribut|bijdragen|(^|[\/_-])(development|developers?|hacking)([\/_.-]|$)/i,
  changelog: /changelog|(^|\/)(changes|history|news)(\.[a-z]+)?$|release[-_ ]?notes|(^|\/)releases?\//i,
};

/** Heading patterns per kind, English and Dutch. */
const KIND_HEADINGS: Record<DocKind, RegExp> = {
  install: /install|deploy|getting started|quick ?start|\bset ?up\b|build from source|installatie|aan de slag|uitrol|bouwen/i,
  administration: /configur|administrat|\bbeheer|settings|instellingen|upgrad|backup|environment variables|omgevingsvariabelen/i,
  user: /\busage\b|user guide|users? manual|how to use|\bgebruik\b|handleiding|tutorial|for users|voor gebruikers/i,
  api: /\bapi\b|endpoints|openapi|swagger/i,
  architecture: /architect|\bdesign\b|how it works|architectuur|ontwerp/i,
  contributing: /contribut|bijdragen|meewerken|development setup|for developers|voor ontwikkelaars/i,
  changelog: /changelog|release notes|what'?s new|wijzigingen|versiegeschiedenis/i,
};

/** Documentation generators by their configuration file. */
const GENERATORS: Array<[RegExp, string]> = [
  [/(^|\/)docusaurus\.config\.(js|ts|mjs|cjs)$/, "Docusaurus"],
  [/(^|\/)mkdocs\.ya?ml$/, "MkDocs"],
  [/(^|\/)docs?\/(source\/)?conf\.py$/, "Sphinx"],
  [/(^|\/)\.readthedocs\.ya?ml$/, "Read the Docs"],
  [/(^|\/)book\.toml$/, "mdBook"],
  [/(^|\/)antora(-playbook)?\.ya?ml$/, "Antora"],
  [/(^|\/)\.vitepress\/config\.(js|ts|mjs|mts)$/, "VitePress"],
  [/^docs?\/_config\.ya?ml$/, "Jekyll (GitHub Pages)"],
  [/(^|\/)\.gitbook\.ya?ml$/, "GitBook"],
  [/^docs?\/(hugo|config)\.(toml|ya?ml)$/, "Hugo"],
];

/** Hosts whose links are not documentation sites: forges, badges and package registries. */
const NOT_A_SITE = /^(github\.com|gitlab\.com|codeberg\.org|bitbucket\.org|img\.shields\.io|shields\.io|badge\.fury\.io|www\.npmjs\.com|npmjs\.com|packagist\.org|pypi\.org|hub\.docker\.com|raw\.githubusercontent\.com|user-images\.githubusercontent\.com|api\.securityscorecards\.dev|scorecard\.dev|bestpractices\.coreinfrastructure\.org|www\.bestpractices\.dev|codecov\.io|app\.codecov\.io|coveralls\.io|sonarcloud\.io|opensource\.org|creativecommons\.org|eupl\.eu)$/i;
const SITE_HOST = /\.github\.io$|\.gitlab\.io$|\.pages\.dev$|\.readthedocs\.io$|gitbook\.io$|^docs?\.|^documentatie\./i;
/** Links that are never checked: local, example and badge addresses. */
const NOT_CHECKED = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|\[::1\]|[^/]*\.local(\/|:|$)|[^/]*\.test(\/|:|$)|[^/]*\.internal(\/|:|$)|([a-z0-9-]+\.)?example\.(com|org|net|nl)|img\.shields\.io|shields\.io|badge\.fury\.io)/i;

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** True for an address that looks like a documentation site rather than a forge, badge or registry. */
export function isDocsSiteUrl(url: string): boolean {
  const host = hostOf(url);
  if (!host || NOT_A_SITE.test(host) || /badge/i.test(url)) return false;
  const lower = url.toLowerCase();
  return SITE_HOST.test(host) || /\/(docs?|documentation|documentatie|handbook|manual|guide)(\/|$)/.test(new URL(lower).pathname);
}

export interface RepoName {
  owner: string;
  name: string;
}

function compact(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * True when a site belongs to the repository rather than to a tool it links to:
 * its address contains the repository name, or it is the owner's GitHub or GitLab Pages.
 */
export function isOwnSite(url: string, repo: RepoName): boolean {
  const host = hostOf(url);
  if (!host) return false;
  const owner = repo.owner.toLowerCase();
  if (host === `${owner}.github.io` || host === `${owner}.gitlab.io`) return true;
  const name = compact(repo.name);
  return name.length >= 3 && compact(`${host}${new URL(url).pathname}`).includes(name);
}

function normalise(url: string): string {
  return url.trim().replace(/[).,;'"`>]+$/, "").replace(/\/+$/, "");
}

/** Markdown, reStructuredText and plain http(s) links in a page. */
export function linksOf(text: string): string[] {
  const links: string[] = [];
  for (const match of text.matchAll(/\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) links.push(match[1]);
  for (const match of text.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(\s|$)/gm)) links.push(match[1]);
  for (const match of text.matchAll(/`[^`<]*<([^>`\s]+)>`_/g)) links.push(match[1]);
  for (const match of text.matchAll(/(?<![("<\w/])https?:\/\/[^\s)<>"'`\]]+/g)) links.push(match[0]);
  return [...new Set(links)];
}

/** Markdown (# Title) and reStructuredText (Title over a line of = or -) headings. */
export function headingsOf(text: string): string[] {
  const found: string[] = [];
  const lines = text.split(/\r?\n/);
  let fenced = false;
  lines.forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) return;
    const atx = /^#{1,6}\s+(.+?)\s*#*$/.exec(line)?.[1];
    const underlined =
      index > 0 && /^(={3,}|-{3,}|~{3,})\s*$/.test(line) && /\w/.test(lines[index - 1]) && !/^[-=~\s]+$/.test(lines[index - 1])
        ? lines[index - 1].trim()
        : undefined;
    const title = atx ?? underlined;
    if (title) found.push(title.replace(/[*_`]/g, "").trim());
  });
  return found;
}

// Frequent function words that tell Dutch from English; words both languages use, such as "is", are left out.
const DUTCH_WORDS = new Set(["de", "het", "een", "en", "van", "dat", "op", "te", "voor", "met", "zijn", "niet", "je", "wordt", "worden", "deze", "ook", "bij", "naar", "als", "om", "kan", "aan", "uit", "door", "er", "die", "maar", "hoe", "wat", "u", "uw", "jouw", "wij", "we", "geen", "meer", "dan", "wanneer", "hebben", "heeft"]);
const ENGLISH_WORDS = new Set(["the", "and", "of", "to", "for", "with", "this", "that", "you", "it", "on", "are", "be", "can", "from", "your", "which", "how", "use", "when", "will", "by", "if", "not", "have", "has", "should", "these", "there"]);
const LANGUAGE_SHARE = 0.08;
const LANGUAGE_MIN_WORDS = 30;

/** The language of a page's prose: Dutch, English, or null when it has too few words or neither dominates. */
export function languageOf(text: string): "nl" | "en" | null {
  const words = (proseOf(text).match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]*/g) ?? []).map((word) => word.toLowerCase());
  if (words.length < LANGUAGE_MIN_WORDS) return null;
  const share = (set: Set<string>) => words.filter((word) => set.has(word)).length / words.length;
  const nl = share(DUTCH_WORDS);
  const en = share(ENGLISH_WORDS);
  if (nl >= LANGUAGE_SHARE && nl > en) return "nl";
  if (en >= LANGUAGE_SHARE && en > nl) return "en";
  return null;
}

const DUTCH_PATH = /(^|\/)(nl|nl[-_]nl|dutch|nederlands)\/|\.nl\.(md|mdx|rst|adoc)$|(^|\/)readme[-_.]nl(\.|$)|(^|\/)i18n\/nl(\/|$)/i;
const ENGLISH_PATH = /(^|\/)(en|en[-_](gb|us)|english)\/|\.en\.(md|mdx|rst|adoc)$|(^|\/)readme[-_.]en(\.|$)|(^|\/)i18n\/en(\/|$)/i;

/** The files read for headings, links and language: READMEs and index pages first, then the rest in tree order. */
export function sampleFiles(docFiles: string[]): string[] {
  const rank = (file: string): number => {
    if (README.test(file)) return 0;
    if (!file.includes("/")) return 1;
    if (/(^|\/)(index|readme|intro|introduction|overview|getting-started)\.(md|mdx|rst|adoc)$/i.test(file)) return 2;
    return 3 + file.split("/").length;
  };
  return [...docFiles]
    .map((file, index) => ({ file, index, rank: rank(file) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .slice(0, MAX_SAMPLED_FILES)
    .map((item) => item.file);
}

function addEvidence(kinds: Record<DocKind, string[]>, kind: DocKind, item: string): void {
  if (kinds[kind].length < EVIDENCE_PER_KIND && !kinds[kind].includes(item)) kinds[kind].push(item);
}

/** A relative link resolved against the tree: true when its target exists as a file or a directory. */
function resolvesInTree(target: string, files: Set<string>, directories: Set<string>): boolean {
  const clean = target.replace(/\/+$/, "");
  if (clean === "" || clean === ".") return true;
  return (
    files.has(clean) ||
    directories.has(clean) ||
    [".md", ".mdx", "/README.md", "/index.md", "/index.mdx", "/readme.md"].some((suffix) => files.has(`${clean}${suffix}`))
  );
}

function siteUrlsOfConfig(file: string, content: string): string[] {
  if (/docusaurus\.config/.test(file)) {
    const url = /\burl:\s*["'`](https?:\/\/[^"'`]+)["'`]/.exec(content)?.[1];
    const base = /\bbaseUrl:\s*["'`]([^"'`]*)["'`]/.exec(content)?.[1] ?? "";
    return url ? [`${url.replace(/\/+$/, "")}${base.startsWith("/") ? base : `/${base}`}`] : [];
  }
  if (/mkdocs\.ya?ml$/.test(file)) {
    const url = /^site_url:\s*["']?(https?:\/\/[^"'\s]+)/m.exec(content)?.[1];
    return url ? [url] : [];
  }
  if (/conf\.py$/.test(file)) {
    const url = /html_baseurl\s*=\s*["'](https?:\/\/[^"']+)["']/.exec(content)?.[1];
    return url ? [url] : [];
  }
  if (/(^|\/)CNAME$/.test(file)) {
    const host = content.trim().split(/\s+/)[0];
    return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host ?? "") ? [`https://${host}`] : [];
  }
  return [];
}

/** The files collectDocumentationSignals reads, from the tree: the sampled pages, generator configuration and CNAME files. */
export function documentationFiles(tree: string[]): string[] {
  const docs = tree.filter(isDocFile);
  const configs = tree.filter(
    (file) => !FOREIGN.test(file) && (GENERATORS.some(([pattern]) => pattern.test(file)) || /^(docs?\/|website\/|static\/)?(static\/)?CNAME$/.test(file))
  );
  return [...new Set([...sampleFiles(docs), ...configs])];
}

/** The signals of a commit from its tree and the contents of the files documentationFiles chose. */
export function collectDocumentationSignals(
  tree: string[],
  files: Record<string, string>,
  repo?: RepoName
): Omit<DocumentationSignals, "history" | "historyError"> {
  const docFiles = tree.filter(isDocFile);
  const treeFiles = new Set(tree);
  const directories = new Set(tree.flatMap((file) => file.split("/").slice(0, -1).map((_, index, parts) => parts.slice(0, index + 1).join("/"))));
  const kinds = Object.fromEntries(DOC_KINDS.map((kind) => [kind, [] as string[]])) as Record<DocKind, string[]>;

  for (const file of docFiles) {
    for (const kind of DOC_KINDS) {
      if (KIND_PATHS[kind].test(file)) addEvidence(kinds, kind, file);
    }
  }
  for (const file of tree) {
    if (!FOREIGN.test(file) && !TEST_DATA.test(file) && API_SPEC.test(file)) addEvidence(kinds, "api", file);
  }

  const sampled = sampleFiles(docFiles).filter((file) => typeof files[file] === "string");
  const languages = { nl: [] as string[], en: [] as string[] };
  const localeDirectory = (file: string, pattern: RegExp) => {
    const match = pattern.exec(file);
    if (!match) return null;
    const prefix = file.slice(0, match.index + match[0].length);
    return `${prefix.endsWith("/") ? prefix.replace(/^\//, "") : file} (locale path)`;
  };
  for (const file of docFiles) {
    const nl = localeDirectory(file, DUTCH_PATH);
    const en = localeDirectory(file, ENGLISH_PATH);
    if (nl && languages.nl.length < EVIDENCE_PER_KIND && !languages.nl.includes(nl)) languages.nl.push(nl);
    if (en && languages.en.length < EVIDENCE_PER_KIND && !languages.en.includes(en)) languages.en.push(en);
  }

  const external = new Map<string, number>();
  const externalLinks: string[] = [];
  let internalLinks = 0;
  const brokenInternalLinks: string[] = [];
  const siteUrls = new Set<string>();

  for (const file of sampled) {
    const content = files[file];
    for (const title of headingsOf(content)) {
      for (const kind of DOC_KINDS) {
        if (KIND_HEADINGS[kind].test(title)) addEvidence(kinds, kind, `${file}: ${title}`);
      }
    }
    const language = languageOf(content);
    if (language && languages[language].length < EVIDENCE_PER_KIND) {
      languages[language].push(`${file} (${language === "nl" ? "Dutch" : "English"} text)`);
    }
    for (const raw of linksOf(content)) {
      const link = normalise(raw);
      if (/^https?:\/\//i.test(link)) {
        if (README.test(path.basename(file)) && isDocsSiteUrl(link) && (!repo || isOwnSite(link, repo))) siteUrls.add(normalise(link.split(/[?#]/)[0]));
        const host = hostOf(link);
        if (!host || NOT_CHECKED.test(link) || externalLinks.length >= MAX_EXTERNAL_LINKS || externalLinks.includes(link)) continue;
        const count = external.get(host) ?? 0;
        if (count >= LINKS_PER_HOST) continue;
        external.set(host, count + 1);
        externalLinks.push(link);
        continue;
      }
      if (/^(#|mailto:|tel:|data:|javascript:|\/|[a-z][a-z0-9+.-]*:)/i.test(link) || /[{}$]|%7B/.test(link)) continue;
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), decodeURI(link.split(/[#?]/)[0])));
      if (!target || target.startsWith("..")) continue;
      internalLinks += 1;
      if (!resolvesInTree(target, treeFiles, directories) && brokenInternalLinks.length < 20) {
        brokenInternalLinks.push(`${file} -> ${link}`);
      }
    }
  }

  const generators: string[] = [];
  for (const file of tree) {
    if (FOREIGN.test(file)) continue;
    const tool = GENERATORS.find(([pattern]) => pattern.test(file))?.[1];
    if (tool) generators.push(`${file} (${tool})`);
    if (typeof files[file] === "string") siteUrlsOfConfig(file, files[file]).forEach((url) => siteUrls.add(normalise(url)));
  }

  return {
    docFiles: docFiles.length,
    kinds,
    generators: generators.slice(0, 5),
    siteUrls: [...siteUrls].slice(0, 5),
    externalLinks,
    internalLinks,
    brokenInternalLinks,
    languages,
    sampled: sampled.length,
  };
}

interface GitResult {
  code: number;
  stdout: string;
  stderr: string;
}

function git(root: string, args: string[], timeoutMs: number): Promise<GitResult> {
  return new Promise((resolve) => {
    const child = spawn("git", ["-C", root, "-c", "gc.auto=0", "-c", "maintenance.auto=false", ...args], {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_LFS_SKIP_SMUDGE: "1" },
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      if (stdout.length < 100_000) stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      if (stderr.length < 10_000) stderr += String(chunk);
    });
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ code: 127, stdout, stderr: error.message });
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      resolve({ code: code ?? (signal ? 124 : 1), stdout, stderr: signal ? `timed out after ${timeoutMs / 1000} s` : stderr });
    });
  });
}

/** Paths of documentation in git pathspec form; changelogs are left out, release tooling rewrites them on every release. */
export const DOCS_PATHSPECS = [
  ":(glob)**/*.md",
  ":(glob)**/*.mdx",
  ":(glob)**/*.rst",
  ":(glob)**/*.adoc",
  ":(glob)docs/**",
  ":(glob)doc/**",
  ":(glob)documentation/**",
  ":(glob)website/**",
];
const DOCS_EXCLUDES = [
  ":(exclude,glob,icase)**/CHANGELOG*",
  ":(exclude,glob,icase)**/CHANGES*",
  ":(exclude,glob,icase)**/HISTORY*",
  ":(exclude,glob)**/node_modules/**",
  ":(exclude,glob)**/vendor/**",
];

/** The time history may take: deepening a shallow clone of a large repository takes about 30 seconds. */
export const HISTORY_TIMEOUT_MS = 120_000;

/**
 * When documentation and code last changed, from the git history of the
 * checkout. A shallow clone is deepened to HISTORY_MONTHS months first,
 * without file contents. `fetchRef` is the commit or ref to deepen.
 */
export async function readDocsHistory(root: string, fetchRef: string, now: Date): Promise<{ history: DocsHistory | null; error?: string }> {
  const since = new Date(now.getTime());
  since.setUTCMonth(since.getUTCMonth() - HISTORY_MONTHS);
  const windowStart = since.toISOString().slice(0, 10);
  const shallow = await git(root, ["rev-parse", "--is-shallow-repository"], 10_000);
  if (shallow.code !== 0) return { history: null, error: `not a git checkout (${shallow.stderr.trim().split("\n")[0]})` };
  const isShallow = shallow.stdout.trim() === "true";
  if (isShallow) {
    const fetched = await git(root, ["fetch", "--quiet", "--no-tags", "--filter=blob:none", `--shallow-since=${windowStart}`, "origin", fetchRef], HISTORY_TIMEOUT_MS);
    if (fetched.code !== 0) return { history: null, error: `the history could not be fetched (${fetched.stderr.trim().split("\n")[0] || `exit ${fetched.code}`})` };
  }
  // A shallow boundary commit seems to add every file, so it says nothing about when a file changed.
  const boundaries = new Set<string>();
  if (isShallow) {
    const shallowFile = await git(root, ["rev-parse", "--git-path", "shallow"], 10_000);
    try {
      const listed = await readFile(path.resolve(root, shallowFile.stdout.trim()), "utf8");
      listed.split(/\s+/).filter(Boolean).forEach((sha) => boundaries.add(sha));
    } catch {
      // Without the list every commit counts.
    }
  }
  const last = async (pathspecs: string[]): Promise<string | null | undefined> => {
    const result = await git(root, ["log", "-2", "--format=%H %cI", "HEAD", "--", ...pathspecs], 60_000);
    if (result.code !== 0) return undefined;
    const commit = result.stdout
      .split("\n")
      .map((line) => line.trim().split(" "))
      .find(([sha, date]) => sha && date && !boundaries.has(sha));
    return commit?.[1] ?? null;
  };
  const lastDocsChange = await last([...DOCS_PATHSPECS, ...DOCS_EXCLUDES]);
  const lastCodeChange = await last([".", ...DOCS_PATHSPECS.map((spec) => spec.replace(":(glob)", ":(exclude,glob)"))]);
  if (lastDocsChange === undefined || lastCodeChange === undefined) return { history: null, error: "git log failed" };
  return { history: { lastDocsChange, lastCodeChange, windowStart: isShallow ? windowStart : null } };
}

/** Reads the signals from a checkout of the commit, with the history when `history` is set. */
export async function readDocumentationSignals(
  root: string,
  tree: string[],
  history?: { fetchRef: string; now: Date },
  repo?: RepoName
): Promise<DocumentationSignals> {
  const files: Record<string, string> = {};
  await Promise.all(
    documentationFiles(tree).map(async (file) => {
      try {
        const content = await readFile(path.join(root, file), "utf8");
        if (content.length <= MAX_FILE_BYTES) files[file] = content;
      } catch {
        // A file that cannot be read gives no signal.
      }
    })
  );
  const signals = collectDocumentationSignals(tree, files, repo);
  if (!history) return { ...signals, history: null, historyError: "the history was not read" };
  const read = await readDocsHistory(root, history.fetchRef, history.now);
  return { ...signals, history: read.history, ...(read.error ? { historyError: read.error } : {}) };
}
