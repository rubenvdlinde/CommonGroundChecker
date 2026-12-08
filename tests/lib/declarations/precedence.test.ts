import { describe, expect, it } from "vitest";
import { measurementWins, resolveAnswer } from "@/lib/declarations/precedence";

describe("which answer counts", () => {
  it("lets a full measurement win and marks a differing declaration as a contradiction", () => {
    expect(measurementWins("measured")).toBe(true);
    expect(resolveAnswer({ measured: { answerId: "1", confidence: "measured" }, declared: { answerId: "4" } })).toEqual({
      answerId: "1",
      provenance: "measured",
      contradiction: true,
    });
    expect(resolveAnswer({ measured: { answerId: "met", confidence: "measured" }, declared: { answerId: "met" } }).contradiction).toBe(false);
  });

  it("lets a declaration win over a partial measurement, without a contradiction", () => {
    expect(measurementWins("partial")).toBe(false);
    expect(resolveAnswer({ measured: { answerId: "2", confidence: "partial" }, declared: { answerId: "4" } })).toEqual({
      answerId: "4",
      provenance: "declared",
      contradiction: false,
    });
  });

  it("falls back to the partial measurement, the declaration or nothing", () => {
    expect(resolveAnswer({ measured: { answerId: "2", confidence: "partial" } })).toMatchObject({ answerId: "2", provenance: "partial" });
    expect(resolveAnswer({ declared: { answerId: "not-applicable" } })).toMatchObject({ answerId: "not-applicable", provenance: "declared" });
    expect(resolveAnswer({})).toEqual({ answerId: null, provenance: "unknown", contradiction: false });
  });
});
