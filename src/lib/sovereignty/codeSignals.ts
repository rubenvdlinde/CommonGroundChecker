/**
 * What the scanned commit says about sovereignty: dependencies on cloud, AI and
 * telemetry services, calls to non-EU endpoints, how releases are built and
 * signed, and which policy documents exist. Read from the tree, a bounded set
 * of manifest, CI and policy files, and one `git grep` for known endpoints.
 * It depends on the code only, so a scan of an unchanged commit reuses it.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { euForgeReason } from "./regions";

export interface CodeSignals {
  /** Dependency manifests that were read */
  manifests: string[];
  lockfiles: string[];
  /** Runtime dependencies on a cloud provider's SDK, "name (manifest)" */
  cloudSdks: string[];
  /** Runtime dependencies on an AI service or model runtime, by where it is controlled */
  aiSdks: { nonEu: string[]; open: string[]; eu: string[] };
  /** Runtime dependencies on telemetry, analytics or error-reporting services */
  telemetrySdks: string[];
  /** Hard-coded hosts of non-EU telemetry, analytics, font, map or AI services, "host in path" */
  telemetryHosts: string[];
  /**
   * Non-EU services a user can choose to configure: hosts named in settings,
   * provider lists or environment examples, and optional SDKs. Information
   * only, not a dependency. Absent on signals stored before it was kept.
   */
  optionalIntegrations?: string[];
  /** Support for customer-held keys: HSM, KMS or vault integrations */
  keyManagement: string[];
  /** Audit trail or audit logging, from dependencies and paths */
  auditLogging: string[];
  /** Erasure, anonymisation or purge features, from paths */
  erasure: string[];
  /** Logs and metrics in open formats an operator can collect (OpenTelemetry, Prometheus) */
  openTelemetry: string[];
  /** CI systems, for example "GitHub Actions" */
  ciSystems: string[];
  /** CI jobs that run on the repository's own runners */
  selfHostedRunners: boolean;
  /** Release signing in CI: cosign, Sigstore, GPG */
  releaseSigning: string[];
  /** Build provenance or SBOM attestations in CI */
  provenance: string[];
  governanceFiles: string[];
  privacyDocuments: string[];
  dpiaDocuments: string[];
  securityTxt: string[];
  /** True when the security policy names response or fix times */
  securityTimelines: boolean;
  exportControlNotices: string[];
  /** Mentions of EU programmes or funding in the README */
  euFunding: string[];
  /** Links to repositories on EU forges, from the README or publiccode.yml (url, landingURL, a mirror field or any other link) */
  euMirrors: string[];
}

/** The files read, at most this many manifests. */
const MAX_MANIFESTS = 40;
const MAX_FILE_BYTES = 512 * 1024;

const FOREIGN = /(^|\/)(node_modules|vendor|third_party|bower_components|\.git|dist|build)\//;
const TESTS = /(^|\/)(tests?|__tests__|fixtures?|spec|testdata|examples?)\//i;
/** Documentation, specifications and the docs site: they describe the component, they do not run in it. */
const DOCUMENTATION = /(^|\/)(docs?|documentation|website|openspec|specs?)\/|\.(md|mdx|rst|adoc|txt)$/i;
/** Source files, where a feature such as an audit trail lives. */
const SOURCE_FILE = /\.(php|js|mjs|cjs|ts|tsx|jsx|vue|py|go|java|kt|rb|cs|rs|scala|ex|exs)$/i;

const MANIFEST = /(^|\/)(package\.json|composer\.json|requirements[^/]*\.txt|pyproject\.toml|setup\.cfg|Pipfile|go\.mod|pom\.xml|build\.gradle(\.kts)?|Gemfile|[^/]+\.csproj|Cargo\.toml)$/;
const LOCKFILE = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|composer\.lock|poetry\.lock|Pipfile\.lock|uv\.lock|go\.sum|Cargo\.lock|Gemfile\.lock|packages\.lock\.json)$/;
const CI_FILE = /^(\.github\/workflows\/[^/]+\.ya?ml|\.gitlab-ci\.ya?ml|\.woodpecker\.ya?ml|\.woodpecker\/[^/]+\.ya?ml|\.forgejo\/workflows\/[^/]+\.ya?ml|\.gitea\/workflows\/[^/]+\.ya?ml|Jenkinsfile|azure-pipelines\.ya?ml|\.circleci\/config\.ya?ml|bitbucket-pipelines\.ya?ml)$/i;
const README = /^readme(\.[a-z]+)?$/i;
const SECURITY_POLICY = /^(\.github\/)?security(\.[a-z]+)?$/i;

const CI_SYSTEMS: Array<[RegExp, string]> = [
  [/^\.github\/workflows\//, "GitHub Actions"],
  [/^\.gitlab-ci\.ya?ml$/, "GitLab CI"],
  [/^\.woodpecker(\.ya?ml$|\/)/, "Woodpecker CI"],
  [/^\.forgejo\/workflows\//, "Forgejo Actions"],
  [/^\.gitea\/workflows\//, "Gitea Actions"],
  [/^Jenkinsfile$/, "Jenkins"],
  [/^azure-pipelines\.ya?ml$/, "Azure Pipelines"],
  [/^\.circleci\//, "CircleCI"],
  [/^bitbucket-pipelines\.ya?ml$/, "Bitbucket Pipelines"],
];

/** Dependency names by what they tie the component to. A trailing "*" matches a prefix. */
const CLOUD_SDKS = [
  "aws-sdk", "@aws-sdk/*", "aws-amplify", "@aws-amplify/*", "@google-cloud/*", "firebase", "firebase-admin",
  "@azure/*", "aws/aws-sdk-php", "google/cloud*", "microsoft/azure-*", "kreait/firebase-php", "boto3", "botocore",
  "google-cloud-*", "azure-*", "github.com/aws/aws-sdk-go*", "cloud.google.com/go*", "github.com/Azure/azure-sdk-for-go*",
  "software.amazon.awssdk*", "com.amazonaws*", "com.google.cloud*", "com.azure*",
];
const AI_NON_EU = [
  "openai", "@anthropic-ai/sdk", "anthropic", "@google/generative-ai", "@google/genai", "google-generativeai",
  "google-genai", "cohere", "cohere-ai", "openai-php/client", "openai-php/laravel", "langchain-openai",
  "@langchain/openai", "@langchain/anthropic", "@azure/openai", "groq-sdk", "groq",
];
const AI_OPEN = ["ollama", "transformers", "llama-cpp-python", "vllm", "sentence-transformers", "llama-index-llms-ollama", "@langchain/ollama"];
const AI_EU = ["mistralai", "@mistralai/mistralai", "aleph-alpha-client", "partitech/php-mistral"];
const TELEMETRY_SDKS = [
  "@sentry/*", "sentry-sdk", "sentry/sentry", "sentry/sentry-laravel", "sentry/sentry-symfony", "raven", "@segment/*",
  "analytics-node", "mixpanel", "mixpanel-browser", "@amplitude/*", "amplitude", "posthog-js", "posthog-node",
  "newrelic", "dd-trace", "@datadog/*", "datadog", "bugsnag", "@bugsnag/*", "react-ga", "react-ga4", "vue-gtag",
  "@vercel/analytics", "logrocket", "@hotjar/*", "rollbar", "honeybadger",
];
const KEY_MANAGEMENT = [
  "pkcs11js", "graphene-pk11", "python-pkcs11", "pykmip", "kmip", "node-vault", "hvac", "csharpru/vault-php",
  "libsodium-wrappers", "sodium-native", "pynacl", "paragonie/halite", "defuse/php-encryption", "tink",
  "github.com/hashicorp/vault/api*",
];
const AUDIT_PACKAGES = ["owen-it/laravel-auditing", "django-auditlog", "django-simple-history", "paper_trail", "audited"];
const OPEN_TELEMETRY = [
  "@opentelemetry/*", "opentelemetry-*", "open-telemetry/*", "go.opentelemetry.io/*", "prom-client",
  "prometheus_client", "prometheus-client", "promphp/*", "github.com/prometheus/client_golang*",
];

/**
 * Files a user fills in or picks from rather than code that runs as is:
 * environment examples, configuration and data files, and settings, provider
 * or integration folders. An endpoint named there is an optional integration.
 */
const OPTIONAL_CONFIG_FILE = /(^|\/)\.env(\.[^/]+)?$|(^|\/)[^/]+\.env\.(example|sample|dist)$|\.(json|ya?ml|toml|ini|neon|xml|properties|conf|cfg|dist|example|sample)$/i;
const OPTIONAL_CONFIG_DIR = /(^|\/)(settings|providers|integrations|connectors)\//i;

/** Whether a host named in this file is an optional, user-configured integration rather than a hard-wired endpoint. */
export function isOptionalIntegrationFile(filePath: string): boolean {
  return OPTIONAL_CONFIG_FILE.test(filePath) || OPTIONAL_CONFIG_DIR.test(filePath);
}

/** The file of a "host in path" entry. */
function fileOfHost(entry: string): string {
  const at = entry.indexOf(" in ");
  return at >= 0 ? entry.slice(at + 4) : "";
}

/** Hard-wired hosts and optional integrations, also for signals stored before the two were told apart. */
export function splitServiceHosts(code: Pick<CodeSignals, "telemetryHosts" | "optionalIntegrations">): {
  hardWired: string[];
  optional: string[];
} {
  const hardWired = code.telemetryHosts.filter((entry) => !isOptionalIntegrationFile(fileOfHost(entry)));
  const optional = code.telemetryHosts.filter((entry) => isOptionalIntegrationFile(fileOfHost(entry)));
  return { hardWired, optional: [...new Set([...(code.optionalIntegrations ?? []), ...optional])] };
}

/** Hosts that receive data from a browser or server and are run from outside the EU. */
export const NON_EU_SERVICE_HOSTS = [
  "google-analytics.com", "googletagmanager.com", "analytics.google.com", "sentry.io", "api.segment.io",
  "cdn.segment.com", "api.mixpanel.com", "api.amplitude.com", "app.posthog.com", "us.i.posthog.com",
  "bam.nr-data.net", "js-agent.newrelic.com", "browser-intake-datadoghq.com", "static.hotjar.com",
  "fonts.googleapis.com", "fonts.gstatic.com", "maps.googleapis.com", "api.openai.com", "api.anthropic.com",
  "generativelanguage.googleapis.com",
];
const SERVICE_HOST = new RegExp(
  `(?:^|[^a-z0-9.-])((?:[a-z0-9-]+\\.)*(?:${NON_EU_SERVICE_HOSTS.map((host) => host.replace(/\./g, "\\.")).join("|")}))(?![a-z0-9.-])`,
  "gi"
);

const AUDIT_PATH = /audit[-_ ]?(trail|log)/i;
const ERASURE_PATH = /(gdpr|anonymi[sz]|erasure|purge|right[-_]?to[-_]?be[-_]?forgotten|data[-_]?deletion|retention)/i;
const GOVERNANCE_PATH = /(^|\/)(GOVERNANCE(\.[a-z]+)?|MAINTAINERS(\.[a-z]+)?|CODEOWNERS|docs\/governance[^/]*)$/i;
const PRIVACY_PATH = /(privacy|privacyverklaring|privacystatement|verwerkingsregister|processing[-_]register|gdpr|(^|\/)avg[^/]*\.(md|pdf|html))/i;
const DPIA_PATH = /(dpia|data[-_ ]protection[-_ ]impact)/i;
const DOCUMENT = /\.(md|mdx|rst|adoc|txt|pdf|html)$/i;
const SECURITY_TXT = /(^|\/)security\.txt$/i;

const SIGNING = /\b(cosign|sigstore|gpg\s+--(?:detach-sign|sign|clearsign)|--detach-sign|minisign|notation sign)\b/i;
const PROVENANCE = /(attest-build-provenance|slsa-github-generator|slsa-framework|provenance:\s*(?:true|mode=max)|attest-sbom|in-toto)/i;
const SELF_HOSTED = /runs-on:\s*\[?\s*["']?self-hosted/i;
const TIMELINES = /\b\d+\s*(?:working\s+|business\s+|werk)?(?:days?|hours?|dagen|uur|uren)\b/i;
const EXPORT_CONTROL = /\b(export control|export administration regulations|ITAR|EAR99|ECCN)\b/;
const EU_FUNDING = /\b(horizon europe|horizon 2020|ipcei|gaia-x|next generation internet|ngi zero|ngi0|nlnet|digital europe programme|co-funded by the european union|funded by the european union|european commission|interreg)\b/gi;
/** A link to a repository: a host and at least two path segments. */
const REPOSITORY_LINK = /https?:\/\/([a-z0-9.-]+\.[a-z]{2,})(?::\d+)?\/[^\s/)"'<>]+\/[^\s)"'<>]+/gi;

/** Links to repositories on EU forges (see euForgeReason) in a text, without trailing punctuation. */
export function euMirrorLinks(text: string): string[] {
  return [
    ...new Set(
      [...text.matchAll(REPOSITORY_LINK)].flatMap((match) => (euForgeReason(match[1]) ? [match[0].replace(/[.,;:]+$/, "")] : []))
    ),
  ];
}

/** A dependency pattern as a test on one name. */
function nameTest(pattern: string): (name: string) => boolean {
  const lower = pattern.toLowerCase();
  if (lower.endsWith("*")) {
    const prefix = lower.slice(0, -1);
    return (name) => name.toLowerCase().startsWith(prefix);
  }
  return (name) => name.toLowerCase() === lower;
}

function isScanned(filePath: string): boolean {
  return !FOREIGN.test(filePath) && !TESTS.test(filePath);
}

function isSourceFile(filePath: string): boolean {
  return SOURCE_FILE.test(filePath) && !DOCUMENTATION.test(filePath);
}

function jsonSections(content: string, sections: string[]): { parsed: Record<string, unknown>; names: string[] } | null {
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    const names = sections.flatMap((section) => {
      const value = parsed[section];
      return value && typeof value === "object" ? Object.keys(value as Record<string, unknown>) : [];
    });
    return { parsed, names };
  } catch {
    return null;
  }
}

/** Peer dependencies package.json marks optional in peerDependenciesMeta. */
function optionalPeers(parsed: Record<string, unknown>): Set<string> {
  const meta = parsed.peerDependenciesMeta;
  if (!meta || typeof meta !== "object") return new Set();
  return new Set(
    Object.entries(meta as Record<string, unknown>).flatMap(([name, value]) =>
      value && typeof value === "object" && (value as Record<string, unknown>).optional === true ? [name] : []
    )
  );
}

/**
 * Dependencies a user can leave out: package.json optionalDependencies and
 * optional peers, composer.json suggest. Other formats do not tell them apart.
 */
export function optionalDependencyNames(manifestPath: string, content: string): string[] {
  const file = manifestPath.split("/").pop() ?? manifestPath;
  if (file === "package.json") {
    const read = jsonSections(content, ["optionalDependencies"]);
    return read ? [...new Set([...read.names, ...optionalPeers(read.parsed)])] : [];
  }
  if (file === "composer.json") return jsonSections(content, ["suggest"])?.names ?? [];
  return [];
}

/** Runtime dependency names a manifest declares; development and optional dependencies are left out where the format tells them apart. */
export function dependencyNames(manifestPath: string, content: string): string[] {
  const file = manifestPath.split("/").pop() ?? manifestPath;
  if (file === "package.json" || file === "composer.json") {
    const read = jsonSections(content, file === "package.json" ? ["dependencies", "peerDependencies"] : ["require"]);
    if (!read) return [];
    const optional = file === "package.json" ? optionalPeers(read.parsed) : new Set<string>();
    return read.names.filter((name) => !optional.has(name));
  }
  if (/^requirements[^/]*\.txt$/.test(file)) {
    if (/dev|test|lint|doc/i.test(file)) return [];
    return content
      .split(/\r?\n/)
      .map((line) => line.replace(/#.*/, "").trim())
      .flatMap((line) => {
        const match = /^([A-Za-z0-9][A-Za-z0-9._-]*)/.exec(line);
        return match && !line.startsWith("-") ? [match[1]] : [];
      });
  }
  if (file === "go.mod") {
    return [...content.matchAll(/^\s*(?:require\s+)?([a-z0-9.-]+\.[a-z]{2,}\/[^\s]+)\s+v/gm)].map((match) => match[1]);
  }
  if (file === "pom.xml") {
    return [...content.matchAll(/<groupId>([^<]+)<\/groupId>\s*<artifactId>([^<]+)<\/artifactId>/g)].map(
      (match) => `${match[1]}.${match[2]}`
    );
  }
  // pyproject.toml, setup.cfg, Pipfile, Gemfile, Gradle, .csproj and Cargo.toml: quoted names and keys.
  const names = new Set<string>();
  for (const match of content.matchAll(/["']([A-Za-z0-9@][A-Za-z0-9@/._-]*?)(?:\[[^\]]*\])?\s*(?:[<>=!~^ ;:]|["'])/g)) {
    names.add(match[1]);
  }
  for (const match of content.matchAll(/^\s*([A-Za-z0-9][A-Za-z0-9._-]*)\s*=/gm)) names.add(match[1]);
  for (const match of content.matchAll(/Include="([^"]+)"/g)) names.add(match[1]);
  return [...names];
}

function matching(names: Array<{ name: string; manifest: string }>, patterns: string[]): string[] {
  const tests = patterns.map(nameTest);
  return [
    ...new Set(
      names.filter(({ name }) => tests.some((test) => test(name))).map(({ name, manifest }) => `${name} (${manifest})`)
    ),
  ];
}

/** Non-EU service hosts named in one file, "host in path". */
export function serviceHostsIn(filePath: string, content: string): string[] {
  const hosts = new Set<string>();
  for (const match of content.matchAll(SERVICE_HOST)) hosts.add(match[1].toLowerCase());
  return [...hosts].map((host) => `${host} in ${filePath}`);
}

/** The files collectCodeSignals reads, besides the hosts that `git grep` finds. */
export function codeSignalFiles(tree: string[]): string[] {
  const manifests = tree.filter((file) => MANIFEST.test(file) && isScanned(file));
  const depth = (file: string) => file.split("/").length;
  manifests.sort((a, b) => depth(a) - depth(b) || a.localeCompare(b));
  return [
    ...manifests.slice(0, MAX_MANIFESTS),
    ...tree.filter((file) => CI_FILE.test(file)).slice(0, 40),
    ...tree.filter((file) => README.test(file) || SECURITY_POLICY.test(file) || file === "publiccode.yml"),
  ];
}

/**
 * The code signals of a commit from its tree and the contents of the files
 * codeSignalFiles names; `extraHosts` are hosts found elsewhere in the code.
 */
export function collectCodeSignals(
  tree: string[],
  files: Record<string, string>,
  extraHosts: string[] = []
): CodeSignals {
  const scanned = tree.filter(isScanned);
  const manifests = codeSignalFiles(tree).filter((file) => MANIFEST.test(file) && typeof files[file] === "string");
  const names = manifests.flatMap((manifest) =>
    dependencyNames(manifest, files[manifest]).map((name) => ({ name, manifest }))
  );
  const ciFiles = tree.filter((file) => CI_FILE.test(file));
  const ciText = ciFiles.map((file) => files[file] ?? "").join("\n");
  const readme = tree.find((file) => README.test(file));
  const readmeText = readme ? (files[readme] ?? "") : "";
  const policy = tree.find((file) => SECURITY_POLICY.test(file));
  const optionalNames = manifests.flatMap((manifest) =>
    optionalDependencyNames(manifest, files[manifest]).map((name) => ({ name, manifest }))
  );
  const fileHosts = Object.entries(files).flatMap(([file, content]) =>
    MANIFEST.test(file) || LOCKFILE.test(file) || DOCUMENTATION.test(file) || file === "publiccode.yml" ? [] : serviceHostsIn(file, content)
  );
  const hosts = splitServiceHosts({ telemetryHosts: [...new Set([...fileHosts, ...extraHosts])] });
  const optionalSdks = matching(optionalNames, [...AI_NON_EU, ...CLOUD_SDKS, ...TELEMETRY_SDKS]).map((item) => `${item}, optional`);
  const mirrorText = `${readmeText}\n${files["publiccode.yml"] ?? ""}`;

  return {
    manifests,
    lockfiles: scanned.filter((file) => LOCKFILE.test(file)).slice(0, 20),
    cloudSdks: matching(names, CLOUD_SDKS),
    aiSdks: { nonEu: matching(names, AI_NON_EU), open: matching(names, AI_OPEN), eu: matching(names, AI_EU) },
    telemetrySdks: matching(names, TELEMETRY_SDKS),
    telemetryHosts: hosts.hardWired.sort().slice(0, 30),
    optionalIntegrations: [...hosts.optional.sort(), ...optionalSdks].slice(0, 30),
    keyManagement: matching(names, KEY_MANAGEMENT),
    auditLogging: [
      ...matching(names, AUDIT_PACKAGES),
      ...scanned.filter((file) => isSourceFile(file) && AUDIT_PATH.test(file.split("/").pop() ?? "")).slice(0, 5),
    ],
    erasure: scanned.filter((file) => isSourceFile(file) && ERASURE_PATH.test(file.split("/").pop() ?? "")).slice(0, 5),
    openTelemetry: matching(names, OPEN_TELEMETRY),
    ciSystems: [...new Set(ciFiles.flatMap((file) => CI_SYSTEMS.filter(([test]) => test.test(file)).map(([, name]) => name)))],
    selfHostedRunners: SELF_HOSTED.test(ciText),
    releaseSigning: ciFiles.filter((file) => SIGNING.test(files[file] ?? "")),
    provenance: ciFiles.filter((file) => PROVENANCE.test(files[file] ?? "")),
    governanceFiles: scanned.filter((file) => GOVERNANCE_PATH.test(file)).slice(0, 5),
    privacyDocuments: scanned.filter((file) => DOCUMENT.test(file) && PRIVACY_PATH.test(file) && !DPIA_PATH.test(file)).slice(0, 5),
    dpiaDocuments: scanned.filter((file) => DOCUMENT.test(file) && DPIA_PATH.test(file)).slice(0, 5),
    securityTxt: tree.filter((file) => SECURITY_TXT.test(file) && !FOREIGN.test(file)).slice(0, 3),
    securityTimelines: policy ? TIMELINES.test(files[policy] ?? "") : false,
    exportControlNotices: readme && EXPORT_CONTROL.test(readmeText) ? [readme] : [],
    euFunding: [...new Set([...readmeText.matchAll(EU_FUNDING)].map((match) => match[1].toLowerCase()))],
    euMirrors: euMirrorLinks(mirrorText).slice(0, 5),
  };
}

function gitGrep(root: string): Promise<string> {
  return new Promise((resolve) => {
    const pattern = NON_EU_SERVICE_HOSTS.map((host) => host.replace(/\./g, "\\.")).join("|");
    const child = spawn(
      "git",
      ["-C", root, "grep", "-I", "-o", "-i", "-E", pattern, "--", ".", ":!*node_modules*", ":!*vendor/*", ":!*.lock", ":!*lock.json", ":!*.min.js", ":!*.map", ":!*test*"],
      { stdio: ["ignore", "pipe", "ignore"] }
    );
    let output = "";
    child.stdout.on("data", (chunk) => {
      if (output.length < 200_000) output += String(chunk);
    });
    const timer = setTimeout(() => child.kill("SIGKILL"), 60_000);
    child.on("error", () => resolve(""));
    child.on("close", () => {
      clearTimeout(timer);
      resolve(output);
    });
  });
}

/** "host in path" for each line of `git grep -o` output, one per host and file. */
export function hostsFromGrep(output: string): string[] {
  const found = new Set<string>();
  for (const line of output.split(/\r?\n/)) {
    const separator = line.indexOf(":");
    if (separator <= 0) continue;
    const file = line.slice(0, separator);
    if (!isScanned(file) || DOCUMENTATION.test(file)) continue;
    for (const hit of serviceHostsIn(file, ` ${line.slice(separator + 1)} `)) found.add(hit);
  }
  return [...found];
}

/** Reads the code signals from a checkout. Unreadable files are skipped. */
export async function readCodeSignals(root: string, tree: string[]): Promise<CodeSignals> {
  const files: Record<string, string> = {};
  await Promise.all(
    codeSignalFiles(tree).map(async (file) => {
      try {
        const content = await readFile(path.join(root, file), "utf8");
        if (content.length <= MAX_FILE_BYTES) files[file] = content;
      } catch {
        // A file that cannot be read gives no signal.
      }
    })
  );
  return collectCodeSignals(tree, files, hostsFromGrep(await gitGrep(root)));
}
