import { afterEach, describe, expect, it, vi } from "vitest";
import { parseStaticScanArgs, withTimeout } from "../../scripts/scan-static";

describe("parseStaticScanArgs", () => {
  it("has defaults for a nightly run", () => {
    expect(parseStaticScanArgs([])).toEqual({ data: "data", only: [], indexOnly: false, full: false, concurrency: 1, timeoutMinutes: 45, maxPauseMinutes: 180 });
  });

  it("reads every option", () => {
    expect(
      parseStaticScanArgs([
        "--data", "examples/static-data", "--only", "https://github.com/a/b", "--only", "https://github.com/a/c",
        "--index-only", "--scoring", "scoring.json", "--concurrency", "3", "--timeout-minutes", "20", "--full",
        "--max-pause-minutes", "90",
      ])
    ).toEqual({
      data: "examples/static-data",
      only: ["https://github.com/a/b", "https://github.com/a/c"],
      indexOnly: true,
      full: true,
      scoring: "scoring.json",
      concurrency: 3,
      timeoutMinutes: 20,
      maxPauseMinutes: 90,
    });
  });

  it("rejects unknown arguments and bad numbers", () => {
    expect(() => parseStaticScanArgs(["--fast"])).toThrow(/unknown argument/);
    expect(() => parseStaticScanArgs(["--concurrency", "0"])).toThrow(/whole number/);
    expect(() => parseStaticScanArgs(["--only"])).toThrow(/needs a value/);
  });
});

describe("withTimeout", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("rejects a scan that takes longer than the timeout", async () => {
    vi.useFakeTimers();
    const result = withTimeout(new Promise(() => {}), 1, "The scan of x");
    const check = expect(result).rejects.toThrow("The scan of x did not finish within 1 minutes");
    await vi.advanceTimersByTimeAsync(60_000);
    await check;
  });

  it("does not count rate-limit pauses against the timeout", async () => {
    vi.useFakeTimers();
    let paused = 0;
    let finish: (value: string) => void = () => {};
    const result = withTimeout(new Promise<string>((resolve) => { finish = resolve; }), 1, "The scan of x", () => paused);
    paused = 30_000;
    await vi.advanceTimersByTimeAsync(60_000);
    await vi.advanceTimersByTimeAsync(29_000);
    finish("done");
    await expect(result).resolves.toBe("done");
  });

  it("still rejects once the pauses are made up for", async () => {
    vi.useFakeTimers();
    let paused = 0;
    const result = withTimeout(new Promise(() => {}), 1, "The scan of x", () => paused);
    const check = expect(result).rejects.toThrow(/did not finish/);
    paused = 30_000;
    await vi.advanceTimersByTimeAsync(90_000);
    await check;
  });
});
