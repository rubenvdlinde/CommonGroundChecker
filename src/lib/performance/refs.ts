/**
 * Which commit a git ref names in a repository, from `git ls-remote` output.
 * A bare name such as `main` is matched as refs/heads/<name>, then
 * refs/tags/<name>, never as the tail of a longer ref: ls-remote matches
 * patterns on their last path components, so `main` also lists
 * refs/heads/archive/2024/main.
 */

const SHA = /^[0-9a-f]{40}$/;

/** True for a full 40-character commit SHA, which needs no lookup. */
export function isCommitSha(ref: string): boolean {
  return SHA.test(ref);
}

/** The exact ref names a requested ref may stand for, in the order they are tried. */
export function refCandidates(ref: string): string[] {
  if (ref.startsWith("refs/")) return [ref];
  return [`refs/heads/${ref}`, `refs/tags/${ref}`];
}

/**
 * The commit and full name of a ref in ls-remote output, or null when the
 * repository has no ref of exactly that name. An annotated tag resolves to the
 * commit it points to (its peeled `^{}` line).
 */
export function pickRef(lsRemote: string, ref: string): { ref: string; commit: string } | null {
  const lines = new Map<string, string>();
  for (const line of lsRemote.split("\n")) {
    const [commit, name] = line.trim().split(/\s+/);
    if (commit && name && SHA.test(commit)) lines.set(name, commit);
  }
  for (const name of refCandidates(ref)) {
    const commit = lines.get(`${name}^{}`) ?? lines.get(name);
    if (commit) return { ref: name, commit };
  }
  return null;
}

/** True for a string that may name a commit: 7 to 40 hex characters. */
export function isShaLike(ref: string): boolean {
  return /^[0-9a-f]{7,40}$/i.test(ref);
}

/**
 * What a requested ref is in one repository, from `git ls-remote` output: a
 * branch or tag of exactly that name (which wins, also for a hex-like name),
 * else a commit to look for when the string looks like a SHA, else nothing.
 */
export function classifyRequestedRef(
  lsRemote: string,
  ref: string
): { kind: "name"; ref: string; commit: string } | { kind: "commit-candidate"; sha: string } | { kind: "none" } {
  const named = pickRef(lsRemote, ref);
  if (named) return { kind: "name", ...named };
  if (!ref.startsWith("refs/") && isShaLike(ref)) return { kind: "commit-candidate", sha: ref.toLowerCase() };
  return { kind: "none" };
}

/** True when a failed `git fetch <sha>` says the repository does not hold the commit, rather than a network or other error. */
export function fetchSaysCommitAbsent(stderr: string): boolean {
  return /not our ref|couldn't find remote ref|no such remote ref|unadvertised object|did not send all necessary objects|upload-pack: not our ref/i.test(stderr);
}

/** The full SHA `git rev-parse --verify <sha>^{commit}` printed, or null when it printed none. */
export function parseRevParse(stdout: string): string | null {
  const sha = stdout.trim().split("\n")[0]?.trim() ?? "";
  return SHA.test(sha) ? sha : null;
}

/**
 * Whether a run with a requested ref can go on: it stops only when no
 * component and no dependency app has the ref; otherwise it names the ones
 * that do.
 */
export function refHoldersVerdict(ref: string, results: Array<{ repo: string; found: { ref: string; commit: string } | null }>): { stop: boolean; message: string } {
  const holders = results.filter((entry) => entry.found);
  if (holders.length === 0) {
    return { stop: true, message: `no component or dependency app has a branch, tag or commit named ${ref}` };
  }
  return { stop: false, message: `--ref ${ref}: ${holders.map((entry) => `${entry.repo} ${entry.found!.ref} ${entry.found!.commit.slice(0, 12)}`).join(", ")}` };
}
