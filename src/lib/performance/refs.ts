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
