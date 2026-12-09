import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkDocsLinks, clearLinkCache, MAX_SITES, outcomeOfError, outcomeOfStatus, type Fetcher } from "@/lib/documentation/links";

function fetcherFor(statuses: Record<string, number | Error>, headStatuses: Record<string, number> = {}) {
  return vi.fn<Fetcher>(async (url, init) => {
    if (init.method === "HEAD" && url in headStatuses) return { status: headStatuses[url] };
    const status = statuses[url];
    if (status instanceof Error) throw status;
    return { status: status ?? 200 };
  });
}

describe("outcomes", () => {
  it("classes statuses: broken only for 404 and 410, refused for 401, 403 and 429", () => {
    expect(outcomeOfStatus(200)).toBe("ok");
    expect(outcomeOfStatus(301)).toBe("ok");
    expect(outcomeOfStatus(404)).toBe("broken");
    expect(outcomeOfStatus(410)).toBe("broken");
    expect(outcomeOfStatus(403)).toBe("refused");
    expect(outcomeOfStatus(429)).toBe("refused");
    expect(outcomeOfStatus(503)).toBe("unreachable");
  });

  it("classes errors: a host that does not exist is broken, a timeout unreachable", () => {
    expect(outcomeOfError(Object.assign(new Error("fetch failed"), { cause: { code: "ENOTFOUND" } }))).toEqual({ outcome: "broken", detail: "host not found" });
    expect(outcomeOfError(Object.assign(new Error("t"), { name: "TimeoutError" }))).toEqual({ outcome: "unreachable", detail: "timed out" });
    expect(outcomeOfError(Object.assign(new Error("reset"), { cause: { code: "ECONNRESET" } }))).toEqual({ outcome: "unreachable", detail: "ECONNRESET" });
  });
});

describe("checkDocsLinks", () => {
  beforeEach(() => clearLinkCache());

  it("visits at most three sites and every link, asks GET when HEAD is refused, and keeps the site out of the links", async () => {
    const fetcher = fetcherFor({ "https://a.org/gone": 404, "https://b.org/x": 200 }, { "https://b.org/x": 405 });
    const sites = ["https://docs.one", "https://docs.two", "https://docs.three", "https://docs.four"];
    const report = await checkDocsLinks(sites, ["https://a.org/gone", "https://b.org/x", "https://docs.one"], { fetcher, now: () => 0 });

    expect(report.sites.map((site) => site.url)).toEqual(sites.slice(0, MAX_SITES));
    expect(report.links).toEqual([
      { url: "https://a.org/gone", outcome: "broken", detail: "404" },
      { url: "https://b.org/x", outcome: "ok", detail: "200" },
    ]);
    expect(fetcher.mock.calls.filter(([url]) => url === "https://b.org/x").map(([, init]) => init.method)).toEqual(["HEAD", "GET"]);
    expect(report.checkedAt).toBe("1970-01-01T00:00:00.000Z");
  });

  it("keeps an answer for six hours", async () => {
    const fetcher = fetcherFor({});
    await checkDocsLinks([], ["https://c.org"], { fetcher, now: () => 0 });
    await checkDocsLinks([], ["https://c.org"], { fetcher, now: () => 5 * 60 * 60 * 1000 });
    expect(fetcher).toHaveBeenCalledTimes(1);
    await checkDocsLinks([], ["https://c.org"], { fetcher, now: () => 7 * 60 * 60 * 1000 });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("reports a network error instead of failing", async () => {
    const fetcher = fetcherFor({ "https://d.org": Object.assign(new Error("fetch failed"), { cause: { code: "ENOTFOUND" } }) });
    const report = await checkDocsLinks(["https://d.org"], [], { fetcher, now: () => 0 });
    expect(report.sites).toEqual([{ url: "https://d.org", outcome: "broken", detail: "host not found" }]);
  });
});
