/**
 * Whether an evidence link of a declared feature resolves. A link to a file
 * or directory of the repository itself is looked up in the scanned tree, so
 * it needs no request; any other link is requested once.
 */
import type { CheckedEvidence } from "./verify";

export interface RepositoryLocation {
  host: string;
  owner: string;
  repo: string;
}

/** The repository path a link points at when it is a blob or tree link of this repository; null otherwise. */
export function repositoryPathOf(url: string, location: RepositoryLocation): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.hostname.toLowerCase() !== location.host.toLowerCase()) return null;
  const segments = parsed.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const owner = location.owner.toLowerCase();
  const repo = location.repo.toLowerCase().replace(/\.git$/, "");
  if (segments[0]?.toLowerCase() !== owner || segments[1]?.toLowerCase() !== repo) return null;
  // GitHub: /owner/repo/blob/<ref>/<path>; GitLab: /owner/repo/-/blob/<ref>/<path>
  const rest = segments[2] === "-" ? segments.slice(3) : segments.slice(2);
  if (rest[0] !== "blob" && rest[0] !== "tree") return null;
  return rest.slice(2).join("/");
}

/**
 * A checker for evidence links. Repository links resolve when the path is in
 * the tree (any ref: the scan reads one ref only); other links when a HEAD,
 * or else a GET, answers below 400. A network failure is "not checked".
 */
export function evidenceChecker(
  location: RepositoryLocation,
  tree: string[],
  options: { fetchImpl?: typeof fetch; timeoutMs?: number } = {}
): (url: string) => Promise<Pick<CheckedEvidence, "resolves" | "kind">> {
  const paths = new Set(tree);
  const directories = new Set(tree.flatMap((file) => file.split("/").slice(0, -1).map((_, i, parts) => parts.slice(0, i + 1).join("/"))));
  const request = options.fetchImpl ?? fetch;
  return async (url) => {
    const own = repositoryPathOf(url, location);
    if (own !== null) {
      return { resolves: own === "" || paths.has(own) || directories.has(own), kind: "code" };
    }
    if (!/^https:\/\//i.test(url)) return { resolves: false, kind: "docs" };
    try {
      const attempt = (method: string) =>
        request(url, { method, redirect: "follow", signal: AbortSignal.timeout(options.timeoutMs ?? 8_000) });
      let response = await attempt("HEAD");
      if (response.status === 405 || response.status === 403) response = await attempt("GET");
      return { resolves: response.status < 400, kind: "docs" };
    } catch {
      return { resolves: null, kind: "docs" };
    }
  };
}
