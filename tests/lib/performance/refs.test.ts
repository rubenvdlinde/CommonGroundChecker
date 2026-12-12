import { describe, expect, it } from "vitest";
import { isCommitSha, pickRef, refCandidates, isShaLike, classifyRequestedRef, fetchSaysCommitAbsent, parseRevParse, refHoldersVerdict } from "@/lib/performance/refs";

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

describe("requested refs that look like a SHA", () => {
  const SHA = "4aefee359fd7".padEnd(40, "0");
  const listed = [
    `${"a".repeat(40)}\trefs/heads/main`,
    `${"b".repeat(40)}\trefs/heads/4aefee35`,
    `${"c".repeat(40)}\trefs/tags/v1.0.0`,
  ].join("\n");

  it("takes 7 to 40 hex characters as a commit candidate", () => {
    expect(isShaLike("4aefee3")).toBe(true);
    expect(isShaLike("4aefee35")).toBe(true);
    expect(isShaLike(SHA)).toBe(true);
    expect(isShaLike("4AEFEE35")).toBe(true);
    expect(isShaLike("4aefee")).toBe(false);
    expect(isShaLike(`${SHA}0`)).toBe(false);
    expect(isShaLike("main")).toBe(false);
    expect(isShaLike("perf/4aefee35")).toBe(false);
  });

  it("lets an exact branch or tag win over a SHA, and otherwise looks for the commit", () => {
    expect(classifyRequestedRef(listed, "4aefee35")).toEqual({ kind: "name", ref: "refs/heads/4aefee35", commit: "b".repeat(40) });
    expect(classifyRequestedRef("", "4aefee35")).toEqual({ kind: "commit-candidate", sha: "4aefee35" });
    expect(classifyRequestedRef("", SHA.toUpperCase())).toEqual({ kind: "commit-candidate", sha: SHA });
    expect(classifyRequestedRef(listed, "main")).toEqual({ kind: "name", ref: "refs/heads/main", commit: "a".repeat(40) });
    expect(classifyRequestedRef(listed, "perf/x")).toEqual({ kind: "none" });
    expect(classifyRequestedRef(listed, "refs/heads/abcdef1")).toEqual({ kind: "none" });
  });

  it("tells a missing commit from another fetch failure", () => {
    expect(fetchSaysCommitAbsent(`fatal: remote error: upload-pack: not our ref ${SHA}`)).toBe(true);
    expect(fetchSaysCommitAbsent("fatal: couldn't find remote ref 4aefee35")).toBe(true);
    expect(fetchSaysCommitAbsent("fatal: unable to access 'https://github.com/x/y/': Could not resolve host: github.com")).toBe(false);
    expect(parseRevParse(`${SHA}\n`)).toBe(SHA);
    expect(parseRevParse("")).toBeNull();
    expect(parseRevParse("fatal: ambiguous argument")).toBeNull();
  });

  it("goes on when any component or dependency has the ref, and stops only when none has it", () => {
    const found = { ref: SHA, commit: SHA };
    expect(
      refHoldersVerdict("4aefee35", [
        { repo: "https://github.com/ConductionNL/openregister", found },
        { repo: "https://github.com/ConductionNL/dossiq", found: null },
      ])
    ).toEqual({ stop: false, message: `--ref 4aefee35: https://github.com/ConductionNL/openregister ${SHA} ${SHA.slice(0, 12)}` });
    expect(refHoldersVerdict("4aefee35", [{ repo: "https://github.com/ConductionNL/dossiq", found: null }])).toEqual({
      stop: true,
      message: "no component or dependency app has a branch, tag or commit named 4aefee35",
    });
  });
});
