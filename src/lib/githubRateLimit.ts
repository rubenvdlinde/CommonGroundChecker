/**
 * A fetch wrapper for long scans that keeps them inside the GitHub API rate
 * limit instead of failing on it.
 *
 * - It reads x-ratelimit-remaining / x-ratelimit-reset from every GitHub
 *   response, per resource (core, graphql, search, ...). When the remaining
 *   budget of a resource drops under the margin, the next request to it waits
 *   until the reset plus a small buffer.
 * - A 403 or 429 that GitHub marks as a rate limit (remaining 0, retry-after,
 *   or "rate limit" in the message) is retried once after the reset.
 * - All pauses together stay under maxPauseMs, so the job stays inside its
 *   timeout; past that budget requests go out unpaused and may fail.
 * - Successful and not-found GET answers about one repository are kept until
 *   forgetRepository() is called, so checkers asking for the same file or
 *   metadata within one scan cost one request.
 */

const API_HOST = "api.github.com";

export interface RateLimitOptions {
  /** Pause when fewer than this many requests are left. */
  margin?: number;
  /** Extra wait after the reset time GitHub gives. */
  bufferMs?: number;
  /** Total time all pauses together may take. */
  maxPauseMs?: number;
  /** Wait used when GitHub says it is rate limited but gives no reset time. */
  fallbackWaitMs?: number;
  /** Keep GET answers about a repository until forgetRepository(). */
  cache?: boolean;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  log?: (message: string) => void;
}

export interface RateLimitedFetch {
  fetch: typeof fetch;
  /** Drop the kept answers about owner/repo. */
  forgetRepository(owner: string, repo: string): void;
  /** Milliseconds spent pausing so far. */
  pausedMs(): number;
  /** Requests sent to GitHub, and answers served from the kept ones. */
  stats(): { requests: number; cached: number; pauses: number; retries: number };
}

interface Budget {
  remaining: number;
  /** Epoch milliseconds. */
  resetAt: number;
}

interface Kept {
  status: number;
  statusText: string;
  headers: [string, string][];
  body: ArrayBuffer;
}

/** The rate-limit resource a GitHub API URL counts against. */
export function rateLimitResource(url: URL): string {
  if (url.pathname === "/graphql") return "graphql";
  if (url.pathname.startsWith("/search/code")) return "code_search";
  if (url.pathname.startsWith("/search/")) return "search";
  return "core";
}

/** True for an error message produced by a GitHub rate-limit answer. */
export function isRateLimitMessage(message: string): boolean {
  return /rate limit/i.test(message);
}

function repositoryKey(url: URL): string | null {
  const match = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)(\/|$)/);
  if (!match) return null;
  // Statistics answer 202 while GitHub computes them; they are not kept.
  if (/\/stats\//.test(url.pathname)) return null;
  return `${match[1]}/${match[2]}`.toLowerCase();
}

function headerValue(init: RequestInit | undefined, input: unknown, name: string): string {
  const fromInit = init?.headers ? new Headers(init.headers).get(name) : null;
  if (fromInit !== null) return fromInit;
  return input instanceof Request ? input.headers.get(name) ?? "" : "";
}

export function createRateLimitedFetch(base: typeof fetch, options: RateLimitOptions = {}): RateLimitedFetch {
  const margin = options.margin ?? 50;
  const bufferMs = options.bufferMs ?? 5_000;
  const maxPauseMs = options.maxPauseMs ?? 180 * 60_000;
  const fallbackWaitMs = options.fallbackWaitMs ?? 60_000;
  const useCache = options.cache ?? true;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const now = options.now ?? Date.now;
  const log = options.log ?? ((message: string) => process.stderr.write(`${message}\n`));

  const budgets = new Map<string, Budget>();
  const pausing = new Map<string, Promise<void>>();
  const kept = new Map<string, Map<string, Promise<Kept | null>>>();
  let paused = 0;
  const counts = { requests: 0, cached: 0, pauses: 0, retries: 0 };

  const record = (resource: string, res: Response) => {
    const remaining = Number(res.headers.get("x-ratelimit-remaining"));
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    const name = res.headers.get("x-ratelimit-resource") || resource;
    if (res.headers.has("x-ratelimit-remaining") && Number.isFinite(remaining) && Number.isFinite(reset)) {
      budgets.set(name, { remaining, resetAt: reset * 1000 });
    }
  };

  /** Waits ms (bounded by the pause budget); concurrent callers share one pause per resource. */
  const pause = async (resource: string, ms: number, reason: string) => {
    const running = pausing.get(resource);
    if (running) return running;
    const wait = Math.max(0, Math.ceil(ms));
    if (paused + wait > maxPauseMs) {
      log(`github: not pausing ${Math.round(wait / 1000)} s for ${resource} (${reason}): the pause budget of ${Math.round(maxPauseMs / 60_000)} min is used up`);
      return;
    }
    counts.pauses += 1;
    log(`github: pausing ${Math.round(wait / 1000)} s for the ${resource} rate limit (${reason})`);
    const done = sleep(wait).then(() => {
      paused += wait;
      budgets.delete(resource);
      pausing.delete(resource);
    });
    pausing.set(resource, done);
    return done;
  };

  const waitForBudget = async (resource: string) => {
    const running = pausing.get(resource);
    if (running) await running;
    const budget = budgets.get(resource);
    if (!budget) return;
    if (budget.remaining < margin && budget.resetAt > now()) {
      await pause(resource, budget.resetAt - now() + bufferMs, `${budget.remaining} requests left`);
    } else {
      budget.remaining -= 1;
    }
  };

  /** Milliseconds to wait before retrying, or null when the answer is not a rate limit. */
  const rateLimitWait = async (resource: string, res: Response): Promise<number | null> => {
    if (res.status !== 403 && res.status !== 429) return null;
    const retryAfter = Number(res.headers.get("retry-after"));
    const remaining = res.headers.get("x-ratelimit-remaining");
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    let limited = res.headers.has("retry-after") || remaining === "0";
    if (!limited) {
      const body = await res.clone().text().catch(() => "");
      limited = isRateLimitMessage(body);
    }
    if (!limited) return null;
    if (res.headers.has("retry-after") && Number.isFinite(retryAfter)) return retryAfter * 1000 + bufferMs;
    if (Number.isFinite(reset) && reset * 1000 > now()) return reset * 1000 - now() + bufferMs;
    return fallbackWaitMs;
  };

  const send = async (url: URL, input: Parameters<typeof fetch>[0], init?: RequestInit) => {
    const resource = rateLimitResource(url);
    await waitForBudget(resource);
    counts.requests += 1;
    let res = await base(input, init);
    record(resource, res);
    const wait = await rateLimitWait(resource, res);
    if (wait !== null) {
      await pause(resource, wait, `GitHub answered ${res.status}`);
      counts.retries += 1;
      counts.requests += 1;
      res = await base(input, init);
      record(resource, res);
    }
    return res;
  };

  const wrapped = (async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
    const raw = input instanceof Request ? input.url : String(input);
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      return base(input, init);
    }
    if (url.host !== API_HOST) return base(input, init);

    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const repo = useCache && method === "GET" ? repositoryKey(url) : null;
    if (!repo) return send(url, input, init);

    const key = `${headerValue(init, input, "accept")} ${url.href}`;
    let answers = kept.get(repo);
    if (!answers) {
      answers = new Map();
      kept.set(repo, answers);
    }
    const earlier = answers.get(key);
    if (earlier) {
      const hit = await earlier;
      if (hit) {
        counts.cached += 1;
        return new Response(hit.body.slice(0), {
          status: hit.status,
          statusText: hit.statusText,
          headers: hit.headers,
        });
      }
    }
    const res = send(url, input, init);
    const keep = res.then(async (answer): Promise<Kept | null> => {
      if (answer.status !== 200 && answer.status !== 404) return null;
      // Cloned before the caller reads the body.
      const copy = answer.clone();
      return { status: copy.status, statusText: copy.statusText, headers: [...copy.headers.entries()], body: await copy.arrayBuffer() };
    });
    const forAnswers = answers;
    forAnswers.set(key, keep.catch(() => null));
    keep.then((value) => {
      if (!value) forAnswers.delete(key);
    }, () => forAnswers.delete(key));
    return res;
  }) as typeof fetch;

  return {
    fetch: wrapped,
    forgetRepository: (owner, repo) => {
      kept.delete(`${owner}/${repo}`.toLowerCase());
    },
    pausedMs: () => paused,
    stats: () => ({ ...counts }),
  };
}
