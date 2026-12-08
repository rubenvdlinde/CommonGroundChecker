/**
 * What the scanned commit says about the Standard for Public Code beyond the
 * other criteria: style guides and linters and whether CI runs them, what the
 * README and the contribution guidelines say, governance, roadmap, templates,
 * documentation checks in CI, translations and a readability signal of the
 * README. Read from the tree and a bounded set of text files, without calls
 * to the forge. It depends on the code only, so a scan of an unchanged
 * commit reuses it.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

export interface RepoSignals {
  /** Lint or format configuration files, "file (tool)" */
  styleConfigs: string[];
  /** CI files that run a linter or formatter, "file (tool)" */
  styleInCi: string[];
  /** A style guide named in the contribution guidelines or the docs */
  styleGuideMentions: string[];
  /** Lint rules on comments and docblocks, "file (rule)" */
  commentRules: string[];
  /** A prose linter such as Vale or a plain-language rule set */
  proseLinters: string[];
  /** CI files that check documentation: Markdown lint, link checks, prose lint */
  docsInCi: string[];
  readme: string | null;
  contributing: string | null;
  governance: string[];
  roadmap: string[];
  issueTemplates: string[];
  pullRequestTemplates: string[];
  /** Links from the README or the contribution guidelines to the issue tracker and to change requests */
  linksToIssues: boolean;
  linksToChanges: boolean;
  /** Chat, forum or mailing list named in the README, the contribution guidelines or the support file */
  channels: string[];
  /** The security policy names a private channel: an email address or a private advisory form */
  securityPrivateChannel: string[];
  /** Headings or files with install and run instructions */
  installDocs: string[];
  /** Headings or directories with usage examples */
  exampleDocs: string[];
  /** Headings with the codebase's objectives: about, goal, mission, purpose, why */
  objectiveDocs: string[];
  /** Architecture documents or headings */
  architectureDocs: string[];
  /** A Compose file or similar to run a standalone copy */
  standaloneRun: string[];
  /** The contribution guidelines say how to group changes in commits */
  commitGuidance: boolean;
  /** The contribution guidelines ask for one issue per contribution */
  singleIssueGuidance: boolean;
  /** Mentions of a contributor licence agreement, "file: assignment" when it transfers copyright */
  cla: { files: string[]; assignsCopyright: boolean };
  /** Where the versioning method is documented */
  versioningMethod: string[];
  /** Translation catalogues or locale directories */
  translations: string[];
  /** Coverage services or reports configured */
  coverageMonitoring: string[];
  /** Citation or persistent identifier files */
  citation: string[];
  /** Configuration examples a deployment adapts */
  configuration: string[];
  /** Flesch-Kincaid grade of the README prose; null when it has too few English sentences */
  readmeGrade: number | null;
  /** The README is mostly English */
  readmeEnglish: boolean | null;
}

const MAX_FILE_BYTES = 512 * 1024;

const CI_FILE = /^(\.github\/workflows\/[^/]+\.ya?ml|\.gitlab-ci\.ya?ml|\.woodpecker\.ya?ml|\.woodpecker\/[^/]+\.ya?ml|\.forgejo\/workflows\/[^/]+\.ya?ml|\.gitea\/workflows\/[^/]+\.ya?ml|Jenkinsfile|azure-pipelines\.ya?ml|\.circleci\/config\.ya?ml|bitbucket-pipelines\.ya?ml|\.pre-commit-config\.ya?ml)$/i;
const README = /^readme(\.(md|markdown|rst|txt|adoc))?$/i;
const CONTRIBUTING = /^(\.github\/|docs\/)?contributing(\.(md|markdown|rst|txt|adoc))?$/i;
const SECURITY = /^(\.github\/|docs\/)?security(\.(md|markdown|rst|txt|adoc))?$/i;
const SUPPORT = /^(\.github\/)?support(\.(md|markdown|rst|txt))?$/i;
const CHANGELOG = /^(changelog|changes|history)(\.(md|markdown|rst|txt))?$/i;
const RELEASING = /^(\.github\/|docs\/)?(releasing|release|versioning)(\.(md|markdown|rst|txt))?$/i;
const GOVERNANCE = /^(\.github\/|docs\/)?governance(\.(md|markdown|rst|txt|adoc))?$/i;
const ROADMAP = /^(\.github\/|docs\/)?roadmap(\.(md|markdown|rst|txt|adoc))?$/i;
const ISSUE_TEMPLATE = /^(\.github\/ISSUE_TEMPLATE\/[^/]+|\.github\/issue_template\.md|\.gitlab\/issue_templates\/[^/]+|\.gitea\/issue_template\/[^/]+)$/i;
const PR_TEMPLATE = /^(\.github\/)?(pull_request_template\.md|PULL_REQUEST_TEMPLATE\/[^/]+)$|^\.gitlab\/merge_request_templates\/[^/]+$|^docs\/pull_request_template\.md$/i;
const CLA = /^(\.github\/)?(cla|contributor[-_ ]license[-_ ]agreement|individual[-_ ]cla)(\.(md|txt|pdf))?$/i;
const CITATION = /^(CITATION\.cff|\.zenodo\.json|codemeta\.json)$/i;
const ARCHITECTURE = /(^|\/)(architecture|arc42|c4)[^/]*\.(md|rst|adoc|puml|drawio|svg|png)$|^docs?\/(architecture|design)\//i;
const STANDALONE = /^(docker-compose|compose)(\.[a-z0-9-]+)?\.ya?ml$|^\.devcontainer\/|^Vagrantfile$/i;
const CONFIGURATION = /(^|\/)(\.env\.(example|sample|dist)|config\.(example|sample|dist)\.[a-z]+|[^/]+\.dist\.(ya?ml|json|php|ini)|values\.ya?ml|settings\.example\.[a-z]+|appsettings\.json)$/i;
const TRANSLATIONS = /(^|\/)(locales?|i18n|l10n|translations|lang)\/|\.(po|pot|xlf|xliff)$/i;
const COVERAGE = /^(codecov\.ya?ml|\.codecov\.ya?ml|\.coveralls\.ya?ml|sonar-project\.properties|\.github\/codecov\.ya?ml)$/i;
const FOREIGN = /(^|\/)(node_modules|vendor|third_party|bower_components|\.git|dist|build)\//;

/** Lint and format configuration files and the tool they configure. */
const STYLE_CONFIGS: Array<[RegExp, string]> = [
  [/(^|\/)(\.eslintrc(\.[a-z]+)?|eslint\.config\.[cm]?[jt]s)$/, "ESLint"],
  [/(^|\/)(\.prettierrc(\.[a-z]+)?|prettier\.config\.[cm]?js)$/, "Prettier"],
  [/(^|\/)(\.stylelintrc(\.[a-z]+)?|stylelint\.config\.[cm]?js)$/, "Stylelint"],
  [/(^|\/)biome\.jsonc?$/, "Biome"],
  [/(^|\/)(phpcs\.xml(\.dist)?|\.phpcs\.xml(\.dist)?|ruleset\.xml)$/, "PHP_CodeSniffer"],
  [/(^|\/)\.php[-_]cs[-_]fixer(\.dist)?\.php$/, "PHP CS Fixer"],
  [/(^|\/)(ruff\.toml|\.ruff\.toml)$/, "Ruff"],
  [/(^|\/)(\.flake8|\.pylintrc|pylintrc)$/, "Python linter"],
  [/(^|\/)\.rubocop\.ya?ml$/, "RuboCop"],
  [/(^|\/)\.golangci\.(ya?ml|toml|json)$/, "golangci-lint"],
  [/(^|\/)(checkstyle[^/]*\.xml|\.editorconfig-checker\.json)$/, "Checkstyle"],
  [/(^|\/)(rustfmt\.toml|\.rustfmt\.toml|clippy\.toml)$/, "rustfmt"],
  [/(^|\/)\.clang-format$/, "clang-format"],
  [/(^|\/)\.editorconfig$/, "EditorConfig"],
  [/(^|\/)(\.markdownlint(\.[a-z]+)?|\.markdownlint-cli2\.[a-z]+)$/, "markdownlint"],
  [/(^|\/)\.vale\.ini$/, "Vale"],
];

/** Commands in CI that run a linter or formatter. */
const STYLE_COMMANDS: Array<[RegExp, string]> = [
  [/\beslint\b|npm run lint|yarn lint|pnpm (run )?lint/i, "ESLint or lint script"],
  [/prettier\b[^\n]*--check/i, "Prettier"],
  [/\bstylelint\b/i, "Stylelint"],
  [/\bbiome (check|ci|lint)\b/i, "Biome"],
  [/\bphpcs\b|cs:check|composer (run )?(cs|lint|phpcs)\b|check:strict/i, "PHP_CodeSniffer"],
  [/php-cs-fixer\b[^\n]*(--dry-run|check)/i, "PHP CS Fixer"],
  [/\bruff (check|format)\b|\bblack\b[^\n]*--check|\bflake8\b|\bpylint\b/i, "Python linter"],
  [/\brubocop\b/i, "RuboCop"],
  [/golangci-lint|\bgofmt\b|\bgo vet\b/i, "Go linter"],
  [/cargo fmt\b[^\n]*--check|cargo clippy/i, "rustfmt or Clippy"],
  [/\bcheckstyle\b|spotless(Check|:check)/i, "Checkstyle or Spotless"],
  [/super-linter|megalinter|pre-commit run|pre-commit\/action/i, "Super-Linter, MegaLinter or pre-commit"],
  [/\bmarkdownlint\b/i, "markdownlint"],
];

/** Commands in CI that check documentation. */
const DOCS_COMMANDS: Array<[RegExp, string]> = [
  [/\bmarkdownlint\b|remark-lint/i, "Markdown lint"],
  [/lychee|markdown-link-check|linkinator|htmlproofer|linkcheck|muffet|link-check/i, "link check"],
  [/\bvale\b/i, "Vale prose lint"],
  [/\bcodespell\b|\bcspell\b|misspell/i, "spelling check"],
];

const CHANNELS: Array<[RegExp, string]> = [
  [/mailing list|mailman|groups\.google\.com|lists\.[a-z0-9.-]+\//i, "mailing list"],
  [/matrix\.to\/|\bmatrix\b room|element\.io/i, "Matrix"],
  [/\bslack\b/i, "Slack"],
  [/discord\.(gg|com)/i, "Discord"],
  [/mattermost/i, "Mattermost"],
  [/discourse|\bforum\b|community\.[a-z0-9.-]+\.[a-z]+/i, "forum"],
  [/\/discussions\b|github discussions/i, "discussions"],
  [/gitter\.im/i, "Gitter"],
  [/\bzulip/i, "Zulip"],
  [/\bchat\b/i, "chat"],
];

/** Markdown (# Title) and reStructuredText (Title over a line of = or -) headings that match. */
function heading(text: string, pattern: RegExp): string[] {
  const found: string[] = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    const atx = /^#{1,4}\s+(.+?)\s*#*$/.exec(line)?.[1];
    const underlined = index > 0 && /^(={3,}|-{3,})\s*$/.test(line) && lines[index - 1].trim() ? lines[index - 1].trim() : undefined;
    const title = atx ?? underlined;
    if (title && pattern.test(title)) found.push(title.trim());
  });
  return found;
}

function matches(pairs: Array<[RegExp, string]>, file: string, content: string): string[] {
  return pairs.filter(([pattern]) => pattern.test(content)).map(([, tool]) => `${file} (${tool})`);
}

/** Markdown and HTML reduced to its sentences: no code, tables, links, headings or lists of links. */
export function proseOf(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\r?\n/)
    .filter((line) => !/^\s*(#|\||!\[|\[!\[|>|[-*]\s*\[|\s{4})/.test(line))
    .join("\n")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`[^`]*`/g, " ")
    .replace(/https?:\/\/\S+/g, " ");
}

function syllables(word: string): number {
  const cleaned = word.toLowerCase().replace(/[^a-z]/g, "");
  if (cleaned.length <= 3) return 1;
  const groups = cleaned.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

// Common English words that are not also common Dutch, German or French words.
const ENGLISH_WORDS = new Set(["the", "and", "of", "to", "for", "with", "this", "that", "you", "it", "on", "are", "be", "can", "or", "by", "as", "from", "your", "which"]);

/**
 * The Flesch-Kincaid grade of a text's sentences and whether it is mostly
 * English; the grade is null under ten sentences or when it is not English.
 */
export function readability(text: string): { grade: number | null; english: boolean | null } {
  const prose = proseOf(text);
  const words = prose.match(/[A-Za-z][A-Za-z'-]*/g) ?? [];
  if (words.length < 30) return { grade: null, english: null };
  const english = words.filter((word) => ENGLISH_WORDS.has(word.toLowerCase())).length / words.length >= 0.08;
  const sentences = prose.split(/[.!?]+(?:\s|$)/).filter((sentence) => /[A-Za-z]{2,}/.test(sentence));
  if (!english || sentences.length < 10) return { grade: null, english };
  const syllableCount = words.reduce((sum, word) => sum + syllables(word), 0);
  const grade = 0.39 * (words.length / sentences.length) + 11.8 * (syllableCount / words.length) - 15.59;
  return { grade: Math.round(grade * 10) / 10, english };
}

/** The files collectRepoSignals reads, from the tree. */
export function repoSignalFiles(tree: string[]): string[] {
  const own = tree.filter((file) => !FOREIGN.test(file));
  const text = [README, CONTRIBUTING, SECURITY, SUPPORT, CHANGELOG, RELEASING, GOVERNANCE, CLA];
  const style = own.filter((file) => STYLE_CONFIGS.some(([pattern]) => pattern.test(file)) && file.split("/").length <= 3);
  return [
    ...own.filter((file) => CI_FILE.test(file)),
    ...own.filter((file) => text.some((pattern) => pattern.test(file))),
    ...style.filter((file) => !/\.editorconfig$/.test(file)).slice(0, 20),
  ];
}

function first(files: Record<string, string>, pattern: RegExp): [string, string] | null {
  const name = Object.keys(files).sort((a, b) => a.length - b.length).find((file) => pattern.test(file));
  return name ? [name, files[name]] : null;
}

/** The signals of a commit from its tree and the contents of the files repoSignalFiles chose. */
export function collectRepoSignals(tree: string[], files: Record<string, string>): RepoSignals {
  const own = tree.filter((file) => !FOREIGN.test(file));
  const readme = first(files, README);
  const contributing = first(files, CONTRIBUTING);
  const security = first(files, SECURITY);
  const support = first(files, SUPPORT);
  const guidance = [readme, contributing, support].filter((item): item is [string, string] => !!item);
  const ciFiles = Object.entries(files).filter(([file]) => CI_FILE.test(file));
  const styleConfigs = own.flatMap((file) =>
    STYLE_CONFIGS.filter(([pattern]) => pattern.test(file) && file.split("/").length <= 3).map(([, tool]) => `${file} (${tool})`)
  );
  const docTexts = [...guidance, first(files, CHANGELOG), first(files, RELEASING)].filter(
    (item): item is [string, string] => !!item
  );
  const commentRules = Object.entries(files)
    .filter(([file]) => STYLE_CONFIGS.some(([pattern]) => pattern.test(file)))
    .flatMap(([file, content]) =>
      /jsdoc|docblock|Commenting|pydocstyle|"D1\d\d"|missing-docstring|require-description|DocComment|Documentation\//i.test(content)
        ? [`${file} (comment rules)`]
        : []
    );
  const claFiles = own.filter((file) => CLA.test(file));
  const claText = [...claFiles.map((file) => files[file] ?? ""), contributing?.[1] ?? ""].join("\n");
  const claMentioned = claFiles.length > 0 || /contributor licen[cs]e agreement|\bCLA\b/.test(contributing?.[1] ?? "");
  const readmeReadability = readme ? readability(readme[1]) : { grade: null, english: null };
  return {
    styleConfigs,
    styleInCi: ciFiles.flatMap(([file, content]) => matches(STYLE_COMMANDS, file, content)),
    styleGuideMentions: guidance.flatMap(([file, content]) =>
      /style ?guide|coding (standard|style|convention)s?|code style|PSR-(1|2|12)\b|PEP ?8|standard ?js|airbnb|google [a-z]+ style/i.test(content)
        ? [file]
        : []
    ),
    commentRules,
    proseLinters: own.filter((file) => /(^|\/)\.vale\.ini$/.test(file)),
    docsInCi: ciFiles.flatMap(([file, content]) => matches(DOCS_COMMANDS, file, content)),
    readme: readme?.[0] ?? null,
    contributing: contributing?.[0] ?? null,
    governance: own.filter((file) => GOVERNANCE.test(file)),
    roadmap: own.filter((file) => ROADMAP.test(file)),
    issueTemplates: own.filter((file) => ISSUE_TEMPLATE.test(file)),
    pullRequestTemplates: own.filter((file) => PR_TEMPLATE.test(file)),
    linksToIssues: guidance.some(([, content]) => /\/issues\b|issue tracker|\/-\/issues/i.test(content)),
    linksToChanges: guidance.some(([, content]) => /\/pulls\b|\/merge_requests\b|pull requests?\b|merge requests?\b/i.test(content)),
    channels: [...new Set(guidance.flatMap(([, content]) => CHANNELS.filter(([pattern]) => pattern.test(content)).map(([, name]) => name)))],
    securityPrivateChannel: security
      ? [
          ...(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/.test(security[1]) ? [`${security[0]} (email address)`] : []),
          ...(/security\/advisories|private(ly)? (vulnerability )?report|report a vulnerability|huntr|hackerone|intigriti|security\.txt|encrypted|pgp/i.test(security[1])
            ? [`${security[0]} (private report form or disclosure programme)`]
            : []),
        ]
      : [],
    installDocs: [
      ...guidance.flatMap(([file, content]) => heading(content, /install|getting started|quick ?start|setup|set up|deploy|running|how to run|run locally/i).map((title) => `${file}: ${title}`)),
      ...own.filter((file) => /^(INSTALL|INSTALLATION)(\.md|\.txt)?$|^docs?\/[^/]*install/i.test(file)),
    ],
    exampleDocs: [
      ...guidance.flatMap(([file, content]) => heading(content, /usage|example|tutorial|how to use|getting started|quick ?start|demo/i).map((title) => `${file}: ${title}`)),
      ...[...new Set(own.flatMap((file) => /^(examples?|demo|samples?)\//i.exec(file)?.[0] ?? []))],
    ],
    objectiveDocs: readme ? heading(readme[1], /about|goal|mission|purpose|why|objective|vision|what is|introduction|overview/i).map((title) => `${readme[0]}: ${title}`) : [],
    architectureDocs: [
      ...own.filter((file) => ARCHITECTURE.test(file)).slice(0, 5),
      ...guidance.flatMap(([file, content]) => heading(content, /architecture|design|components|how it works/i).map((title) => `${file}: ${title}`)),
    ],
    standaloneRun: own.filter((file) => STANDALONE.test(file)).slice(0, 5),
    commitGuidance: !!contributing && /atomic|logical (commit|change|unit)|related changes|squash|commit messages?|conventional commits|one (commit|change) per|rebase your|separate commits/i.test(contributing[1]),
    singleIssueGuidance:
      !!contributing && /(single|one) (issue|concern|feature|topic|change|bug|thing)|focus(ed)? on (a|one)|small(er)? (pull|merge) requests?|keep (pull|merge) requests? (small|focused)/i.test(contributing[1]),
    cla: {
      files: claMentioned ? (claFiles.length > 0 ? claFiles : [contributing![0]]) : [],
      assignsCopyright: claMentioned && /assign(s|ment)? (of )?(all )?(right|title|copyright)|transfer(s)? (of )?(the )?copyright|copyright assignment/i.test(claText),
    },
    versioningMethod: docTexts.flatMap(([file, content]) => (/semantic versioning|semver\.org|calver|calendar versioning|version numbers? (follow|are)/i.test(content) ? [file] : [])),
    translations: [...new Set(own.flatMap((file) => (TRANSLATIONS.test(file) ? [file.replace(/\/[^/]*$/, "/")] : [])))].slice(0, 5),
    coverageMonitoring: [
      ...own.filter((file) => COVERAGE.test(file)),
      ...ciFiles.flatMap(([file, content]) => (/codecov|coveralls|sonarcloud|sonarqube|coverage-report|--coverage|coverage xml|clover/i.test(content) ? [file] : [])),
    ],
    citation: own.filter((file) => CITATION.test(file)),
    configuration: own.filter((file) => CONFIGURATION.test(file)).slice(0, 5),
    readmeGrade: readmeReadability.grade,
    readmeEnglish: readmeReadability.english,
  };
}

/** Reads the signals from a checkout of the commit. */
export async function readRepoSignals(root: string, tree: string[]): Promise<RepoSignals> {
  const files: Record<string, string> = {};
  await Promise.all(
    repoSignalFiles(tree).map(async (file) => {
      try {
        const content = await readFile(path.join(root, file), "utf8");
        if (content.length <= MAX_FILE_BYTES) files[file] = content;
      } catch {
        // A file that cannot be read gives no signal.
      }
    })
  );
  return collectRepoSignals(tree, files);
}
