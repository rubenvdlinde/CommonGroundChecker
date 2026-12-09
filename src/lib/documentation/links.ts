/**
 * Whether the documentation site answers and the external links in the
 * documentation work. Bounded: at most MAX_SITES sites and the links the
 * signals sampled (at most 50), short timeouts, a few requests at a time,
 * and an answer per address cached for a few hours, so a rescan of many
 * components does not visit the same address again. It depends on the
 * outside world, so every scan checks again.
 */

export type LinkOutcome =
  /** Answers with a status below 400 */
  | "ok"
  /** 404 or 410, or the host does not exist */
  | "broken"
  /** 401, 403 or 429: the server answers but refuses the checker; not counted */
  | "refused"
  /** A timeout, a server error or another network error; not counted */
  | "unreachable";

export interface LinkCheck {
  url: string;
  outcome: LinkOutcome;
  /** The HTTP status, or the error */
  detail: string;
}

export interface DocsLinkReport {
  /** The documentation sites visited, in the order they were tried */
  sites: LinkCheck[];
  links: LinkCheck[];
  /** ISO 8601 */
  checkedAt: string;
}

export type Fetcher = (url: string, init: { method: string; redirect: "follow"; signal: AbortSignal; headers: Record<string, string> }) => Promise<{ status: number }>;

export const MAX_SITES = 3;
export const LINK_TIMEOUT_MS = 6_000;
export const SITE_TIMEOUT_MS = 10_000;
const CONCURRENCY = 8;
const CACHE_MS = 6 * 60 * 60 * 1000;
const USER_AGENT = "CommonGroundChecker (documentation link check; +https://github.com/Hugo-ter-Doest/CommonGroundChecker)";

const cache = new Map<string, { at: number; check: LinkCheck }>();

/** Empties the cache; for tests. */
export function clearLinkCache(): void {
  cache.clear();
}

/** The outcome of an HTTP status. */
export function outcomeOfStatus(status: number): LinkOutcome {
  if (status < 400) return "ok";
  if (status === 404 || status === 410) return "broken";
  if (status === 401 || status === 403 || status === 429) return "refused";
  return "unreachable";
}

/** The outcome of a network error: a host that does not exist is broken, anything else unreachable. */
export function outcomeOfError(error: unknown): { outcome: LinkOutcome; detail: string } {
  const cause = (error as { cause?: { code?: string } })?.cause?.code ?? (error as { code?: string })?.code;
  const name = (error as { name?: string })?.name;
  if (name === "TimeoutError" || name === "AbortError") return { outcome: "unreachable", detail: "timed out" };
  if (cause === "ENOTFOUND") return { outcome: "broken", detail: "host not found" };
  return { outcome: "unreachable", detail: cause ?? (error as Error)?.message ?? "network error" };
}

async function visit(url: string, fetcher: Fetcher, timeoutMs: number, now: () => number): Promise<LinkCheck> {
  const cached = cache.get(url);
  if (cached && now() - cached.at < CACHE_MS) return cached.check;
  const request = async (method: string) =>
    fetcher(url, { method, redirect: "follow", signal: AbortSignal.timeout(timeoutMs), headers: { "user-agent": USER_AGENT } });
  let check: LinkCheck;
  try {
    let { status } = await request("HEAD");
    // Some servers do not answer HEAD; a GET then decides.
    if (status === 405 || status === 403 || status === 404 || status === 501 || status >= 500) status = (await request("GET")).status;
    check = { url, outcome: outcomeOfStatus(status), detail: String(status) };
  } catch (error) {
    check = { url, ...outcomeOfError(error) };
  }
  cache.set(url, { at: now(), check });
  return check;
}

async function visitAll(urls: string[], fetcher: Fetcher, timeoutMs: number, now: () => number): Promise<LinkCheck[]> {
  const results: LinkCheck[] = new Array(urls.length);
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const index = next++;
      results[index] = await visit(urls[index], fetcher, timeoutMs, now);
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, urls.length) }, worker));
  return results;
}

/** Visits the sites and the links. */
export async function checkDocsLinks(
  sites: string[],
  links: string[],
  options: { fetcher?: Fetcher; now?: () => number } = {}
): Promise<DocsLinkReport> {
  const fetcher = options.fetcher ?? ((url, init) => fetch(url, init));
  const now = options.now ?? Date.now;
  const siteList = [...new Set(sites)].slice(0, MAX_SITES);
  const linkList = [...new Set(links)].filter((url) => !siteList.includes(url));
  const [siteChecks, linkChecks] = await Promise.all([
    visitAll(siteList, fetcher, SITE_TIMEOUT_MS, now),
    visitAll(linkList, fetcher, LINK_TIMEOUT_MS, now),
  ]);
  return { sites: siteChecks, links: linkChecks, checkedAt: new Date(now()).toISOString() };
}
