/**
 * Reads a reference specification. Each is pinned to a commit, so a fetched
 * file never changes and is cached on disk without expiry.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import yaml from "js-yaml";
import type { ReferenceSpec } from "./references";

/** CGC_REFERENCE_CACHE_DIR, else a directory in the system temp directory. */
export function referenceCacheDir(env: Record<string, string | undefined> = process.env): string {
  return env.CGC_REFERENCE_CACHE_DIR || path.join(os.tmpdir(), "cgchecker-reference-openapi");
}

export type ReferenceFetcher = (spec: ReferenceSpec) => Promise<unknown | null>;

const memory = new Map<string, Promise<unknown | null>>();

/**
 * Reads a reference: from memory, else from the cache directory, else from
 * its URL (then written to the cache). Null when it cannot be read or parsed.
 */
export function fetchReference(
  spec: ReferenceSpec,
  options: { cacheDir?: string; fetchImpl?: typeof fetch; timeoutMs?: number } = {}
): Promise<unknown | null> {
  const cached = memory.get(spec.url);
  if (cached) return cached;
  const dir = options.cacheDir ?? referenceCacheDir();
  const file = path.join(dir, `${createHash("sha256").update(spec.url).digest("hex")}.yaml`);
  const load = (async () => {
    let text: string | null = await readFile(file, "utf-8").catch(() => null);
    if (text === null) {
      try {
        const response = await (options.fetchImpl ?? fetch)(spec.url, {
          signal: AbortSignal.timeout(options.timeoutMs ?? 20_000),
        });
        if (!response.ok) return null;
        text = await response.text();
      } catch {
        return null;
      }
      await mkdir(dir, { recursive: true })
        .then(() => writeFile(file, text as string))
        .catch(() => undefined);
    }
    try {
      return yaml.load(text) ?? null;
    } catch {
      return null;
    }
  })();
  memory.set(spec.url, load);
  // A failed read is tried again on the next scan.
  load.then((value) => {
    if (value === null) memory.delete(spec.url);
  });
  return load;
}
