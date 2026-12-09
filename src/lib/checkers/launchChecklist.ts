import type { CheckResult } from "../types";
import type { RepoContext } from "../providers/types";
import { LAUNCH_CHECKLIST_URL } from "../developerOverheid/rules";

/**
 * Items of the developer.overheid.nl open source launch checklist that their
 * repository scan does not check: SUPPORT.md, a governance file, a DCO check
 * and the OpenSSF Best Practices badge. Recommended, shown in the
 * developer.overheid.nl category without counting in its rating.
 */
export const LAUNCH_CHECKLIST_CHECK_IDS = ["supportfile", "governancefile", "dco", "bestpracticesbadge"] as const;

/** File contents by path, for the files readLaunchChecklistFiles reads. */
export type LaunchChecklistFiles = Record<string, string>;

const NOT_SCANNED = "From the developer.overheid.nl checklist, not checked by their scan.";
const MAX_CI_FILES = 40;

const SUPPORT_FILE = /^(?:(?:\.github|docs)\/)?support(?:\.(?:md|txt|rst))?$/i;
const GOVERNANCE_FILE = /^(?:(?:\.github|docs)\/)?(?:project[-_])?governance(?:\.(?:md|txt|rst))?$/i;
const ROOT_README = /^readme(?:\.(?:md|markdown|rst|txt|adoc))?$/i;
const CI_FILE = /^(?:\.github\/workflows\/[^/]+\.ya?ml|\.gitlab-ci\.ya?ml|\.woodpecker\.ya?ml|\.woodpecker\/[^/]+\.ya?ml)$/i;
/** The DCO GitHub App reads this file; its presence shows the app is configured. */
const DCO_APP_CONFIG = /^\.github\/dco\.ya?ml$/i;
const DCO_IN_CI = /\bdco\b|signed-off-by/i;
const BEST_PRACTICES_BADGE = /(?:www\.)?bestpractices\.(?:dev|coreinfrastructure\.org)\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?projects\/\d+/i;

function result(
  id: (typeof LAUNCH_CHECKLIST_CHECK_IDS)[number],
  title: string,
  description: string,
  found: string[],
  passMessage: string,
  missingMessage: string
): CheckResult {
  return {
    id,
    title,
    description,
    status: found.length > 0 ? "pass" : "warn",
    message: `${found.length > 0 ? passMessage : missingMessage} ${NOT_SCANNED}`,
    evidence: found.slice(0, 10),
    referenceUrl: LAUNCH_CHECKLIST_URL,
  };
}

/** The paths whose contents the checklist items read: the root README and the CI configuration. */
export function launchChecklistPaths(tree: string[]): string[] {
  return [...tree.filter((path) => ROOT_README.test(path)), ...tree.filter((path) => CI_FILE.test(path)).slice(0, MAX_CI_FILES)];
}

/** Reads the files launchChecklistPaths names; a file that cannot be read is left out. */
export async function readLaunchChecklistFiles(
  context: RepoContext,
  tree: string[]
): Promise<LaunchChecklistFiles> {
  const entries = await Promise.all(
    launchChecklistPaths(tree).map(async (path) => {
      const content = await Promise.resolve()
        .then(() => context.provider.getFileContent(context, path))
        .catch(() => null);
      return typeof content === "string" ? [[path, content] as const] : [];
    })
  );
  return Object.fromEntries(entries.flat());
}

/** The four checklist items, from the file tree and the contents of the root README and the CI files. */
export function checkLaunchChecklist(tree: string[], files: LaunchChecklistFiles): CheckResult[] {
  const ciFiles = Object.keys(files).filter((path) => CI_FILE.test(path));
  const readmes = Object.keys(files).filter((path) => ROOT_README.test(path));
  const dco = [
    ...tree.filter((path) => DCO_APP_CONFIG.test(path)),
    ...ciFiles.filter((path) => DCO_IN_CI.test(files[path])),
  ];
  const badge = readmes.filter((path) => BEST_PRACTICES_BADGE.test(files[path]));
  return [
    result(
      "supportfile",
      "SUPPORT.md",
      "A SUPPORT.md says where users get help, and what the project does and does not support.",
      tree.filter((path) => SUPPORT_FILE.test(path)),
      "Support file found.",
      "No SUPPORT.md in the root, .github/ or docs/."
    ),
    result(
      "governancefile",
      "Project governance",
      "A PROJECT_GOVERNANCE.md or GOVERNANCE.md says who decides, how maintainers are chosen and how decisions are made.",
      tree.filter((path) => GOVERNANCE_FILE.test(path)),
      "Governance file found.",
      "No PROJECT_GOVERNANCE.md or GOVERNANCE.md in the root, .github/ or docs/."
    ),
    result(
      "dco",
      "Developer Certificate of Origin",
      "Every commit is signed off under the Developer Certificate of Origin, and a check enforces it.",
      dco,
      "A DCO check was found.",
      "No DCO check found: no .github/dco.yml for the DCO app and no CI step that checks Signed-off-by."
    ),
    result(
      "bestpracticesbadge",
      "OpenSSF Best Practices badge",
      "The project holds an OpenSSF Best Practices badge from bestpractices.dev and shows it in its README.",
      badge,
      "The README shows an OpenSSF Best Practices badge.",
      "The README shows no OpenSSF Best Practices badge (a link to bestpractices.dev/projects/<id>)."
    ),
  ];
}
