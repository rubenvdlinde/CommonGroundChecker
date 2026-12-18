/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import PerformanceSection from "@/components/PerformanceSection";
import { checkPerformance } from "@/lib/performance/check";
import { run } from "../lib/performance/fixtures";

const COMMIT = "a".repeat(40);
const NOW = new Date("2026-12-10T00:00:00Z");

afterEach(() => cleanup());

describe("PerformanceSection", () => {
  it("shows the grade with response time, load and the total, and the stars per operation at 1 user", () => {
    const result = checkPerformance({ schemaVersion: 1, runs: [run()] }, { commit: COMMIT, now: NOW });
    render(<PerformanceSection results={[result]} rating={result.rating ?? null} />);
    expect(screen.getByRole("table", { name: /performance grade/i })).toBeTruthy();
    expect(screen.getByText(/Apdex at 10 virtual users: 0\.88 Good/)).toBeTruthy();
    expect(screen.getByText(/Shown, not graded: Apdex at 50 virtual users/)).toBeTruthy();
    expect(screen.getAllByText("Not graded").length).toBeGreaterThan(0);
  });

  it("shows a run from before the grade as not graded, with its figures", () => {
    const result = checkPerformance({ schemaVersion: 1, runs: [run({ levels: undefined })] }, { commit: COMMIT, now: NOW });
    render(<PerformanceSection results={[result]} rating={null} />);
    expect(screen.getByText(/Not graded: this benchmark ran before the grade existed/)).toBeTruthy();
    expect(screen.queryByRole("table", { name: /performance grade/i })).toBeNull();
    expect(screen.getByRole("table", { name: /latency, throughput/i })).toBeTruthy();
  });
});
