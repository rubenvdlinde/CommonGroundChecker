import { describe, expect, it } from "vitest";
import { REPOSITORY_RULES, ruleOf } from "@/lib/developerOverheid/rules";
import { checkContributing } from "@/lib/checkers/contributing";
import { checkCodeOfConduct } from "@/lib/checkers/codeofconduct";
import { checkLicenceFile, checkPubliccodeFile, checkReadme } from "@/lib/checkers/repositoryFiles";

const accepts = (criterionId: string, path: string) => ruleOf(criterionId)!.matches(path);

describe("developer.overheid.nl repository rules (ort-config v0.0.4)", () => {
  it("are the seven rules in their order, five errors and two warnings", () => {
    expect(REPOSITORY_RULES.map((rule) => [rule.rule, rule.severity])).toEqual([
      ["MISSING_README_FILE", "ERROR"],
      ["MISSING_LICENSE_FILE", "ERROR"],
      ["MISSING_PUBLICCODE_FILE", "ERROR"],
      ["MISSING_CONTRIBUTING_FILE", "ERROR"],
      ["MISSING_SECURITY_FILE", "ERROR"],
      ["MISSING_CODE_OF_CONDUCT_FILE", "WARNING"],
      ["MISSING_CHANGELOG_FILE", "WARNING"],
    ]);
  });

  it("match README.md, CONTRIBUTING.md and publiccode.yml exactly, in the root only", () => {
    expect(accepts("readme", "README.md")).toBe(true);
    expect(accepts("readme", "readme.md")).toBe(false);
    expect(accepts("readme", "README.rst")).toBe(false);
    expect(accepts("readme", "docs/README.md")).toBe(false);
    expect(accepts("contributing", "CONTRIBUTING.md")).toBe(true);
    expect(accepts("contributing", ".github/CONTRIBUTING.md")).toBe(false);
    expect(accepts("publiccodefile", "publiccode.yaml")).toBe(true);
    expect(accepts("publiccodefile", "Publiccode.yml")).toBe(false);
  });

  it("match the licence file in any case, with no extension or .md or .txt", () => {
    for (const path of ["LICENSE", "licence.md", "Copying.txt", "LICENSE.TXT"]) expect(accepts("licensefile", path), path).toBe(true);
    for (const path of ["LICENSE.rst", "LICENSES/EUPL-1.2.txt", "docs/LICENSE"]) expect(accepts("licensefile", path), path).toBe(false);
  });

  it("look for SECURITY.md and CODE_OF_CONDUCT.md in the root, .github/ and docs/, with the exact name", () => {
    expect(accepts("security", ".github/SECURITY.md")).toBe(true);
    expect(accepts("security", "docs/SECURITY.md")).toBe(true);
    expect(accepts("security", "docs/sub/SECURITY.md")).toBe(false);
    expect(accepts("security", "security.md")).toBe(false);
    expect(accepts("codeofconduct", ".github/CODE_OF_CONDUCT.md")).toBe(true);
    expect(accepts("codeofconduct", "CODE-OF-CONDUCT.md")).toBe(false);
  });
});

describe("the criteria that apply them", () => {
  it("pass with the file their rule finds", () => {
    expect(checkReadme(["README.md"]).status).toBe("pass");
    expect(checkLicenceFile(["LICENCE"]).status).toBe("pass");
    expect(checkPubliccodeFile(["publiccode.yml"]).message).toContain("passes MISSING_PUBLICCODE_FILE");
  });

  it("warn and name a file their rule does not see, so it can be moved", () => {
    const contributing = checkContributing([".github/CONTRIBUTING.md"]);
    expect(contributing.status).toBe("warn");
    expect(contributing.message).toContain("Found .github/CONTRIBUTING.md, which their rule does not see");
    expect(contributing.evidence).toEqual([".github/CONTRIBUTING.md"]);
    expect(checkCodeOfConduct(["CODE-OF-CONDUCT.md"]).message).toContain("Found CODE-OF-CONDUCT.md");
    expect(checkReadme(["readme.rst"]).message).toContain("Found readme.rst");
  });

  it("warn without a hint when nothing like the file is there", () => {
    const result = checkLicenceFile(["src/index.ts"]);
    expect(result.status).toBe("warn");
    expect(result.message).toBe(
      "No LICENSE where developer.overheid.nl looks, so MISSING_LICENSE_FILE fails. Their rule looks for LICENSE, LICENCE or COPYING in the root, in any case, with no extension or .md or .txt. The text is not read."
    );
  });
});
