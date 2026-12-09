import { describe, expect, it } from "vitest";
import { checkChangelog } from "@/lib/checkers/changelog";

describe("changelog checker", () => {
  it("passes on CHANGELOG or CHANGELOG.md in any case, in the root, .github/ or docs/", () => {
    for (const path of ["CHANGELOG.md", "changelog", "Changelog.MD", ".github/CHANGELOG.md", "docs/changelog.md"]) {
      const result = checkChangelog([path, "src/index.ts"]);
      expect(result.status, path).toBe("pass");
      expect(result.evidence).toEqual([path]);
    }
  });

  it("warns on release notes under another name or place, as the developer.overheid.nl rule does, and names them", () => {
    const result = checkChangelog(["CHANGELOG.rst", "docs/release_notes.rst", "src/CHANGELOG.md"]);

    expect(result.status).toBe("warn");
    expect(result.message).toContain("MISSING_CHANGELOG_FILE fails");
    expect(result.message).toContain("Found CHANGELOG.rst, docs/release_notes.rst, src/CHANGELOG.md");
  });
});
