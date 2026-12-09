/** Reads config/functionalities.yml when the site is built or a page is rendered on the server. */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { repositoriesFile } from "@/lib/serviceProviders";
import { normalizeRepositoryUrl, parseYaml, repositoryPath } from "@/lib/staticSite/config";
import { componentFunctions, parseFeatureSummary } from "@/lib/features/summary";
import type { LandscapeComponent } from "./overlap";
import { EMPTY_TAXONOMY, readTaxonomy, type FunctionalityTaxonomy } from "./taxonomy";

/** config/functionalities.yml, or the file CGC_FUNCTIONALITIES_FILE names. */
export function functionalitiesFile(env: Record<string, string | undefined> = process.env): string {
  return path.resolve(env.CGC_FUNCTIONALITIES_FILE || "config/functionalities.yml");
}

/** The taxonomy; empty when the file does not exist. */
export async function loadTaxonomy(file: string = functionalitiesFile()): Promise<FunctionalityTaxonomy> {
  try {
    return readTaxonomy(parseYaml(await readFile(file, "utf-8")));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return EMPTY_TAXONOMY;
    throw err;
  }
}

export interface ListedFunctionalities {
  functionalities: string[];
  functionalitiesDraft: boolean;
}

/** The functionalities each component lists in the component list, by lower-case normalised repository URL. */
export function functionalitiesByRepository(raw: unknown): Map<string, ListedFunctionalities> {
  const list = raw && typeof raw === "object" ? (raw as { repositories?: unknown }).repositories : undefined;
  const result = new Map<string, ListedFunctionalities>();
  if (!Array.isArray(list)) return result;
  for (const item of list) {
    const entry = (item ?? {}) as Record<string, unknown>;
    if (typeof entry.url !== "string") continue;
    let key: string;
    try {
      key = normalizeRepositoryUrl(entry.url).toLowerCase();
    } catch {
      continue;
    }
    const ids = Array.isArray(entry.functionalities)
      ? entry.functionalities.filter((id): id is string => typeof id === "string")
      : [];
    result.set(key, { functionalities: ids, functionalitiesDraft: entry.functionalitiesDraft === true });
  }
  return result;
}

/** The functionalities of every component in config/repositories.yml; empty when the file does not exist. */
export async function loadListedFunctionalities(file: string = repositoriesFile()): Promise<Map<string, ListedFunctionalities>> {
  try {
    return functionalitiesByRepository(parseYaml(await readFile(file, "utf-8")));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return new Map();
    throw err;
  }
}

/** The functionalities a repository lists; none for a repository the component list does not name. */
export function listedFunctionalitiesOf(
  listed: Map<string, ListedFunctionalities>,
  repoUrl: string
): ListedFunctionalities {
  try {
    return listed.get(normalizeRepositoryUrl(repoUrl).toLowerCase()) ?? { functionalities: [], functionalitiesDraft: false };
  } catch {
    return { functionalities: [], functionalitiesDraft: false };
  }
}

/** The repositories with the functionalities of the component list added. */
export function withListedFunctionalities<T extends { repoUrl: string }>(
  repositories: T[],
  listed: Map<string, ListedFunctionalities>
): Array<T & ListedFunctionalities> {
  return repositories.map((repository) => ({ ...repository, ...listedFunctionalitiesOf(listed, repository.repoUrl) }));
}

type LandscapeRepository = { owner: string; name: string; repoUrl: string; displayName?: string | null; latestAnalysis?: unknown };

/** The feature summary of a repository's latest analysis, when the data has one. */
function summaryOf(repository: LandscapeRepository | undefined) {
  const latest = repository?.latestAnalysis;
  return latest && typeof latest === "object" ? parseFeatureSummary((latest as { features?: unknown }).features) : null;
}

/**
 * The components that list functionalities, named as the data names them: the
 * functions a supplier declares in declarations.yml, else the ones the
 * component list curates, each with its verification status when known.
 */
export async function loadLandscapeComponents(
  repositories: LandscapeRepository[],
  file: string = repositoriesFile()
): Promise<Array<LandscapeComponent & { analysed: boolean }>> {
  let raw: unknown;
  try {
    raw = parseYaml(await readFile(file, "utf-8"));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
  const byUrl = new Map(
    repositories.map((repository) => [normalizeRepositoryUrl(repository.repoUrl).toLowerCase(), repository])
  );
  const list = (raw as { repositories?: unknown }).repositories;
  const listed = new Set<string>();
  const fromList = (Array.isArray(list) ? list : []).flatMap((item) => {
    const entry = (item ?? {}) as Record<string, unknown>;
    if (typeof entry.url !== "string") return [];
    const curated = Array.isArray(entry.functionalities)
      ? entry.functionalities.filter((id): id is string => typeof id === "string")
      : [];
    let location;
    try {
      location = repositoryPath(entry.url);
    } catch {
      return [];
    }
    const key = normalizeRepositoryUrl(entry.url).toLowerCase();
    listed.add(key);
    const data = byUrl.get(key);
    const summary = summaryOf(data);
    const functions = componentFunctions(summary, curated);
    if (functions.ids.length === 0) return [];
    return [
      {
        owner: data?.owner ?? location.owner,
        name: data?.name ?? location.repo,
        displayName: data?.displayName ?? null,
        functionalities: functions.ids,
        draft: functions.source === "curated" && entry.functionalitiesDraft === true,
        source: functions.source,
        ...(summary ? { statuses: functions.statuses } : {}),
        analysed: Boolean(data?.latestAnalysis),
      },
    ];
  });
  // A scanned component the list does not name still shows the functions its supplier declares.
  const declaredOnly = repositories.flatMap((repository) => {
    const key = normalizeRepositoryUrl(repository.repoUrl).toLowerCase();
    const summary = summaryOf(repository);
    if (listed.has(key) || !summary || summary.functions.length === 0) return [];
    const functions = componentFunctions(summary, []);
    return [
      {
        owner: repository.owner,
        name: repository.name,
        displayName: repository.displayName ?? null,
        functionalities: functions.ids,
        draft: false,
        source: functions.source,
        statuses: functions.statuses,
        analysed: Boolean(repository.latestAnalysis),
      },
    ];
  });
  return [...fromList, ...declaredOnly];
}
