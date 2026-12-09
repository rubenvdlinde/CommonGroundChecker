import { describe, expect, it, vi } from "vitest";
import { checkLaunchChecklist, launchChecklistPaths, readLaunchChecklistFiles } from "@/lib/checkers/launchChecklist";
import type { RepoContext } from "@/lib/providers/types";

const statusOf = (results: ReturnType<typeof checkLaunchChecklist>) => Object.fromEntries(results.map((item) => [item.id, item.status]));

describe("launch checklist items", () => {
  it("finds SUPPORT.md, a governance file, the DCO app config and the badge", () => {
    const tree = ["docs/SUPPORT.md", "GOVERNANCE.md", ".github/dco.yml", "README.md"];
    const results = checkLaunchChecklist(tree, {
      "README.md": "[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/1234/badge)](https://www.bestpractices.dev/projects/1234)",
    });
    expect(statusOf(results)).toEqual({ supportfile: "pass", governancefile: "pass", dco: "pass", bestpracticesbadge: "pass" });
    expect(results.every((item) => item.message.endsWith("From the developer.overheid.nl checklist, not checked by their scan."))).toBe(true);
  });

  it("accepts PROJECT_GOVERNANCE.md and a CI step that checks Signed-off-by", () => {
    const tree = [".github/PROJECT_GOVERNANCE.md", ".github/workflows/dco.yml", "README.md"];
    const results = checkLaunchChecklist(tree, {
      ".github/workflows/dco.yml": "steps:\n  - uses: tim-actions/dco@v1.1.0",
      "README.md": "No badge here.",
    });
    expect(statusOf(results)).toEqual({ supportfile: "warn", governancefile: "pass", dco: "pass", bestpracticesbadge: "warn" });
    expect(results.find((item) => item.id === "dco")?.evidence).toEqual([".github/workflows/dco.yml"]);
  });

  it("warns on every item for a bare repository", () => {
    expect(statusOf(checkLaunchChecklist(["src/index.ts"], {}))).toEqual({
      supportfile: "warn",
      governancefile: "warn",
      dco: "warn",
      bestpracticesbadge: "warn",
    });
  });

  it("reads only the root README and the CI files, and skips a file that cannot be read", async () => {
    const tree = ["README.md", "docs/README.md", ".github/workflows/ci.yml", ".gitlab-ci.yml", "src/index.ts"];
    expect(launchChecklistPaths(tree)).toEqual(["README.md", ".github/workflows/ci.yml", ".gitlab-ci.yml"]);
    const getFileContent = vi.fn(async (_context: RepoContext, path: string) => {
      if (path === ".gitlab-ci.yml") throw new Error("not found");
      return path === "README.md" ? "readme" : null;
    });
    const context = { provider: { getFileContent } } as unknown as RepoContext;
    expect(await readLaunchChecklistFiles(context, tree)).toEqual({ "README.md": "readme" });
  });
});
