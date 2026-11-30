import { describe, expect, it, vi } from "vitest";
import { createRateLimitedFetch, isRateLimitMessage, rateLimitResource } from "@/lib/githubRateLimit";

const NOW = 1_800_000_000_000;
const RESET = NOW / 1000 + 600;

function answer(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers });
}

function limits(remaining: number, reset = RESET, resource = "core") {
  return { "x-ratelimit-remaining": String(remaining), "x-ratelimit-reset": String(reset), "x-ratelimit-resource": resource };
}

function setup(responses: Response[], options: Parameters<typeof createRateLimitedFetch>[1] = {}) {
  let clock = NOW;
  const sleeps: number[] = [];
  const logs: string[] = [];
  const base = vi.fn(async () => {
    const next = responses.shift();
    if (!next) throw new Error("no more answers");
    return next;
  });
  const limited = createRateLimitedFetch(base as unknown as typeof fetch, {
    sleep: async (ms) => {
      sleeps.push(ms);
      clock += ms;
    },
    now: () => clock,
    log: (message) => logs.push(message),
    ...options,
  });
  return { base, limited, sleeps, logs };
}

describe("rateLimitResource", () => {
  it("maps GitHub API paths to their rate-limit resource", () => {
    expect(rateLimitResource(new URL("https://api.github.com/repos/a/b"))).toBe("core");
    expect(rateLimitResource(new URL("https://api.github.com/graphql"))).toBe("graphql");
    expect(rateLimitResource(new URL("https://api.github.com/search/issues?q=x"))).toBe("search");
    expect(rateLimitResource(new URL("https://api.github.com/search/code?q=x"))).toBe("code_search");
  });

  it("recognises rate-limit messages", () => {
    expect(isRateLimitMessage("GitHub API 403: API rate limit exceeded for installation ID 1")).toBe(true);
    expect(isRateLimitMessage("GitHub API 404: Not Found")).toBe(false);
  });
});

describe("createRateLimitedFetch", () => {
  it("passes requests to other hosts through untouched", async () => {
    const { base, limited } = setup([answer(200, "ok")]);
    const res = await limited.fetch("https://gitlab.com/api/v4/projects/1");
    expect(await res.text()).toBe("ok");
    expect(base).toHaveBeenCalledTimes(1);
    expect(limited.stats().requests).toBe(0);
  });

  it("pauses until the reset when the remaining budget drops under the margin", async () => {
    const { base, limited, sleeps, logs } = setup([
      answer(200, { n: 1 }, limits(49)),
      answer(200, { n: 2 }, limits(1000, RESET + 3600)),
    ]);
    await limited.fetch("https://api.github.com/rate_limit");
    await limited.fetch("https://api.github.com/rate_limit");
    expect(base).toHaveBeenCalledTimes(2);
    expect(sleeps).toEqual([600_000 + 5_000]);
    expect(logs[0]).toMatch(/pausing 605 s for the core rate limit \(49 requests left\)/);
    expect(limited.pausedMs()).toBe(605_000);
  });

  it("does not pause while the budget is above the margin", async () => {
    const { limited, sleeps } = setup([answer(200, {}, limits(51)), answer(200, {}, limits(50))]);
    await limited.fetch("https://api.github.com/rate_limit");
    await limited.fetch("https://api.github.com/rate_limit");
    expect(sleeps).toEqual([]);
  });

  it("keeps a budget per resource", async () => {
    const { limited, sleeps } = setup([
      answer(200, {}, limits(3, RESET, "graphql")),
      answer(200, {}, limits(4000)),
    ]);
    await limited.fetch("https://api.github.com/graphql", { method: "POST", body: "{}" });
    await limited.fetch("https://api.github.com/rate_limit");
    expect(sleeps).toEqual([]);
  });

  it("retries a rate-limited 403 once after the reset", async () => {
    const { base, limited, sleeps } = setup([
      answer(403, { message: "API rate limit exceeded for installation ID 42." }, limits(0)),
      answer(200, { full_name: "a/b" }, limits(999, RESET + 3600)),
    ]);
    const res = await limited.fetch("https://api.github.com/repos/a/b");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ full_name: "a/b" });
    expect(base).toHaveBeenCalledTimes(2);
    expect(sleeps).toEqual([605_000]);
    expect(limited.stats().retries).toBe(1);
  });

  it("retries a 429 after retry-after seconds", async () => {
    const { limited, sleeps } = setup([answer(429, "slow down", { "retry-after": "30" }), answer(200, {})]);
    const res = await limited.fetch("https://api.github.com/rate_limit");
    expect(res.status).toBe(200);
    expect(sleeps).toEqual([35_000]);
  });

  it("recognises a secondary rate limit by its message", async () => {
    const { limited, sleeps } = setup([
      answer(403, { message: "You have exceeded a secondary rate limit." }),
      answer(200, {}),
    ]);
    expect((await limited.fetch("https://api.github.com/rate_limit")).status).toBe(200);
    expect(sleeps).toEqual([60_000]);
  });

  it("retries only once and returns the second answer", async () => {
    const { base, limited } = setup([
      answer(403, { message: "API rate limit exceeded" }, limits(0)),
      answer(403, { message: "API rate limit exceeded" }, limits(0)),
    ]);
    const res = await limited.fetch("https://api.github.com/rate_limit");
    expect(res.status).toBe(403);
    expect(base).toHaveBeenCalledTimes(2);
  });

  it("does not retry a 403 that is not a rate limit", async () => {
    const { base, limited, sleeps } = setup([answer(403, { message: "Resource not accessible by integration" }, limits(800))]);
    const res = await limited.fetch("https://api.github.com/repos/a/b/vulnerability-alerts");
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ message: "Resource not accessible by integration" });
    expect(base).toHaveBeenCalledTimes(1);
    expect(sleeps).toEqual([]);
  });

  it("stops pausing when the pause budget is used up", async () => {
    const { limited, sleeps, logs } = setup(
      [answer(200, {}, limits(10)), answer(200, {}, limits(9))],
      { maxPauseMs: 60_000 }
    );
    await limited.fetch("https://api.github.com/rate_limit");
    await limited.fetch("https://api.github.com/rate_limit");
    expect(sleeps).toEqual([]);
    expect(logs[0]).toMatch(/not pausing 605 s .* pause budget of 1 min is used up/);
  });

  it("shares one pause between concurrent requests", async () => {
    const { limited, sleeps } = setup([
      answer(200, {}, limits(5)),
      answer(200, {}, limits(1000, RESET + 3600)),
      answer(200, {}, limits(999, RESET + 3600)),
    ]);
    await limited.fetch("https://api.github.com/rate_limit");
    await Promise.all([limited.fetch("https://api.github.com/rate_limit"), limited.fetch("https://api.github.com/rate_limit")]);
    expect(sleeps).toEqual([605_000]);
  });

  it("answers a repeated GET about a repository from the first answer until it is forgotten", async () => {
    const { base, limited } = setup([
      answer(200, { content: "x" }, limits(900)),
      answer(404, { message: "Not Found" }, limits(899)),
      answer(200, { content: "y" }, limits(898)),
    ]);
    const url = "https://api.github.com/repos/A/b/contents/README.md";
    expect(await (await limited.fetch(url)).json()).toEqual({ content: "x" });
    expect(await (await limited.fetch(url)).json()).toEqual({ content: "x" });
    const missing = "https://api.github.com/repos/a/b/contents/publiccode.yml";
    expect((await limited.fetch(missing)).status).toBe(404);
    expect((await limited.fetch(missing)).status).toBe(404);
    expect(base).toHaveBeenCalledTimes(2);
    expect(limited.stats()).toMatchObject({ requests: 2, cached: 2 });
    limited.forgetRepository("a", "b");
    expect(await (await limited.fetch(url)).json()).toEqual({ content: "y" });
    expect(base).toHaveBeenCalledTimes(3);
  });

  it("keeps answers apart per Accept header and does not keep errors, statistics or POSTs", async () => {
    const { base, limited } = setup([
      answer(200, "sha1"),
      answer(200, { sha: "sha1" }),
      answer(202, {}),
      answer(202, {}),
      answer(500, "oops"),
      answer(200, "fine"),
      answer(200, {}),
      answer(200, {}),
    ]);
    const commit = "https://api.github.com/repos/a/b/commits/main";
    await limited.fetch(commit, { headers: { Accept: "application/vnd.github.sha" } });
    await limited.fetch(commit, { headers: { Accept: "application/vnd.github+json" } });
    await limited.fetch("https://api.github.com/repos/a/b/stats/contributors");
    await limited.fetch("https://api.github.com/repos/a/b/stats/contributors");
    expect((await limited.fetch("https://api.github.com/repos/a/b/tags")).status).toBe(500);
    expect(await (await limited.fetch("https://api.github.com/repos/a/b/tags")).text()).toBe("fine");
    await limited.fetch("https://api.github.com/repos/a/b/issues", { method: "POST", body: "{}" });
    await limited.fetch("https://api.github.com/repos/a/b/issues", { method: "POST", body: "{}" });
    expect(base).toHaveBeenCalledTimes(8);
  });

  it("serves concurrent identical requests with one call", async () => {
    const { base, limited } = setup([answer(200, { tree: [] })]);
    const url = "https://api.github.com/repos/a/b/git/trees/main?recursive=1";
    const [one, two] = await Promise.all([limited.fetch(url), limited.fetch(url)]);
    expect(await one.json()).toEqual({ tree: [] });
    expect(await two.json()).toEqual({ tree: [] });
    expect(base).toHaveBeenCalledTimes(1);
  });
});
