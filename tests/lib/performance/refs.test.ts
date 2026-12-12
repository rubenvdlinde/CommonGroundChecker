import { describe, expect, it } from "vitest";
import { isCommitSha, pickRef, refCandidates } from "@/lib/performance/refs";

const A = "a".repeat(40);
const B = "b".repeat(40);
const C = "c".repeat(40);
const D = "d".repeat(40);

describe("pickRef", () => {
  it("matches a bare branch name exactly, never an archived branch that ends in the same name", () => {
    const out = `${A}\trefs/heads/archive/2024/main\n${B}\trefs/heads/main\n`;
    expect(pickRef(out, "main")).toEqual({ ref: "refs/heads/main", commit: B });
  });

  it("returns null when only a longer ref ends in the name", () => {
    expect(pickRef(`${A}\trefs/heads/archive/2024/main\n`, "main")).toBeNull();
  });

  it("matches a full ref such as refs/heads/perf/xyz exactly", () => {
    const out = `${A}\trefs/heads/perf/xyz\n${B}\trefs/heads/old/perf/xyz\n`;
    expect(pickRef(out, "refs/heads/perf/xyz")).toEqual({ ref: "refs/heads/perf/xyz", commit: A });
    expect(pickRef(out, "refs/heads/xyz")).toBeNull();
  });

  it("prefers a branch over a tag of the same name, and peels an annotated tag", () => {
    expect(pickRef(`${A}\trefs/tags/v1\n${B}\trefs/heads/v1\n`, "v1")).toEqual({ ref: "refs/heads/v1", commit: B });
    expect(pickRef(`${C}\trefs/tags/v1.2\n${D}\trefs/tags/v1.2^{}\n`, "v1.2")).toEqual({ ref: "refs/tags/v1.2", commit: D });
  });

  it("ignores empty and malformed lines", () => {
    expect(pickRef("\nwarning: something\n", "main")).toBeNull();
  });
});

describe("refCandidates and isCommitSha", () => {
  it("tries a bare name as a branch, then as a tag", () => {
    expect(refCandidates("perf/xyz")).toEqual(["refs/heads/perf/xyz", "refs/tags/perf/xyz"]);
    expect(refCandidates("refs/heads/perf/xyz")).toEqual(["refs/heads/perf/xyz"]);
  });

  it("recognises a full commit SHA only", () => {
    expect(isCommitSha(A)).toBe(true);
    expect(isCommitSha("abc123")).toBe(false);
    expect(isCommitSha("main")).toBe(false);
  });
});
