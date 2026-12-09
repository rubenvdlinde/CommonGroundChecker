"use client";

import { formatDateTime } from "@/lib/dates";
import { versionLabel } from "@/lib/scanRef";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { RepoSummary } from "@/generated/openapi-client";
import AddComponentPanel from "@/components/AddComponentPanel";
import LifecycleChip, { BasissetChip } from "@/components/LifecycleChip";
import SealPill from "@/components/SealPill";
import SfpcPill, { sfpcPillProps } from "@/components/SfpcPill";
import RatingBadge from "@/components/RatingBadge";
import RepoLogo from "@/components/RepoLogo";
import RunStatus, { runStatus } from "@/components/RunStatus";
import { buildHistoryHref, normalizeSearchQuery, SEARCH_DEBOUNCE_MS } from "@/lib/historySearch";
import { compareHref } from "@/lib/compare";
import { STANDARD_FILTER_OPTIONS } from "@/lib/componentStandards";
import { isRating } from "@/lib/ratings";
import { componentHref, FUNCTIONALITIES_PATH, SOVEREIGNTY_PATH } from "@/lib/routes";
import { IS_STATIC_SITE } from "@/lib/dataSource/mode";
import type { Basisset } from "@/lib/basisset";
import { AI_READY_STARS, buildHistoryIndex, isAiReady, matchesFilter, statusCounts } from "@/lib/historyIndex";
import { GOOD_PERFORMANCE_RATING, matchesPerformanceFilter, type PerformanceFilter } from "@/lib/performance/summary";
import DeveloperOverheidPill, { developerOverheidPillProps } from "@/components/DeveloperOverheidPill";
import { DEVELOPER_OVERHEID_FILTERS, matchesDeveloperOverheidFilter } from "@/lib/developerOverheid/summary";
import { DEVELOPER_OVERHEID_DOC_HREF } from "@/lib/developerOverheid/rules";
import { LIFECYCLE_SHORT_LABELS, LIFECYCLE_STATUSES, type LifecycleStatus } from "@/lib/lifecycle";

export type SortKey = "rating" | "date" | "score";
export type SortDirection = "asc" | "desc";

interface HistoryPageClientProps {
  sort: SortKey;
  direction: SortDirection;
  query: string;
  repositories: RepoSummary[];
  error?: string;
  /** The status to show, or null for every status */
  status?: LifecycleStatus | null;
  /** Only components in the Common Ground basisset */
  basissetOnly?: boolean;
  /** The Common Ground basisset, or null when it could not be read */
  basisset?: Basisset | null;
  /** Today as YYYY-MM-DD */
  today?: string;
  /** The functionality to show, or null for any */
  functionality?: string | null;
  /** The standard to show, or null for any */
  standard?: string | null;
  /** Names of the functionalities the components list, by id */
  functionalityNames?: Record<string, string>;
  /** Only components whose informative AI readiness earns 4 stars or more */
  aiReady?: boolean;
  /** Only components whose overall CSF SEAL is at least this level */
  minSeal?: number | null;
  /** Only benchmarked components, or only those with a good performance rating */
  performance?: PerformanceFilter | null;
  /** Only components that pass at least this many of the seven developer.overheid.nl repository rules */
  minDeveloperOverheid?: number | null;
}

/** The label of a developer.overheid.nl filter chip. */
function developerOverheidFilterLabel(minimum: number): string {
  return minimum === 7 ? "All 7 rules" : `At least ${minimum} of 7`;
}

/** The performance filter chips. */
const PERFORMANCE_FILTERS: Array<{ value: PerformanceFilter | null; label: string }> = [
  { value: null, label: "Any" },
  { value: "measured", label: "Benchmarked" },
  { value: "good", label: `Rated ${GOOD_PERFORMANCE_RATING} or more` },
];

/** The minimum overall SEALs the list can filter on. */
const SEAL_FILTER_LEVELS = [1, 2, 3, 4];

/** Two components can be compared at a time. */
const MAX_SELECTED = 2;

/** The options of a filter select: the values the entries have, with how many entries have each. */
export function filterOptions(
  values: Array<string[] | null>,
  names: Record<string, string>,
  selected: string | null
): Array<{ id: string; name: string; count: number }> {
  const counts = new Map<string, number>();
  for (const list of values) for (const id of new Set(list ?? [])) counts.set(id, (counts.get(id) ?? 0) + 1);
  if (selected && !counts.has(selected)) counts.set(selected, 0);
  return [...counts.entries()]
    .map(([id, count]) => ({ id, name: names[id] ?? id, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl", { sensitivity: "base" }));
}

const STANDARD_NAMES: Record<string, string> = Object.fromEntries(
  STANDARD_FILTER_OPTIONS.map((option) => [option.id, option.name])
);

function sortValue(repository: RepoSummary, sortKey: SortKey): number | null {
  const latest = repository.latestAnalysis as { checkedAt: string; score: number; rating?: unknown } | null;
  if (!latest) return null;
  if (sortKey === "date") return new Date(latest.checkedAt).getTime();
  if (sortKey === "score") return latest.score;
  return isRating(latest.rating) ? latest.rating : null;
}

/** Sorts on the latest analysis; repositories without a value for the key come last in either direction. */
export function sortRepositories<T extends RepoSummary>(
  repositories: T[],
  sortKey: SortKey,
  sortDirection: SortDirection
): T[] {
  const sorted = [...repositories];
  const directionMultiplier = sortDirection === "asc" ? 1 : -1;

  sorted.sort((a, b) => {
    const valueA = sortValue(a, sortKey);
    const valueB = sortValue(b, sortKey);

    if (valueA === null && valueB === null) return 0;
    if (valueA === null) return 1;
    if (valueB === null) return -1;

    if (valueA === valueB) return 0;
    return valueA > valueB ? directionMultiplier : -directionMultiplier;
  });

  return sorted;
}

const FILTER_CHIP_CLASS =
  "inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs font-semibold px-3 rounded-full border transition-colors";
const ACTIVE_CHIP_CLASS = "border-cg-lightblue text-cg-blue bg-cg-lightblue/10";
const IDLE_CHIP_CLASS = "border-gray-300 text-gray-600 bg-white hover:border-cg-lightblue hover:text-cg-blue";

/** "status Maintained in the basisset", for the line that counts the matches. */
export function filterLabel(
  status: LifecycleStatus | null,
  basissetOnly: boolean,
  names: {
    functionality?: string | null;
    standard?: string | null;
    aiReady?: boolean;
    minSeal?: number | null;
    performance?: PerformanceFilter | null;
    minDeveloperOverheid?: number | null;
  } = {}
): string {
  const parts = [status ? `status ${LIFECYCLE_SHORT_LABELS[status]}` : "any status"];
  if (basissetOnly) parts.push("in the basisset");
  if (names.functionality) parts.push(`that list “${names.functionality}”`);
  if (names.standard) parts.push(`${names.functionality ? "and " : ""}that support ${names.standard}`);
  if (names.aiReady) parts.push(`with AI readiness of ${AI_READY_STARS} stars or more`);
  if (names.minSeal) parts.push(`with an overall SEAL of ${names.minSeal} or more`);
  if (names.performance === "measured") parts.push("with a performance benchmark");
  if (names.performance === "good") parts.push(`with a performance rating of ${GOOD_PERFORMANCE_RATING} or more`);
  if (names.minDeveloperOverheid) {
    parts.push(
      names.minDeveloperOverheid === 7
        ? "that pass all 7 developer.overheid.nl rules"
        : `that pass at least ${names.minDeveloperOverheid} of 7 developer.overheid.nl rules`
    );
  }
  return parts.join(" ");
}

type LatestAnalysis = {
  checkedAt: string;
  score: number;
  version?: string | null;
  scannedRef?: string | null;
  scannedRefKind?: string | null;
  scannedCommit?: string | null;
} | null;

/** Version shown on a card: the scanned branch and commit, else the latest analysis's version, else the repository's. */
function cardVersion(repository: RepoSummary): string | null {
  const latest = repository.latestAnalysis as LatestAnalysis;
  return versionLabel(latest?.version || repository.version, latest ?? {});
}

const sortOptions: Array<{ label: string; sort: SortKey; direction: SortDirection }> = [
  { label: "Rating ↓", sort: "rating", direction: "desc" },
  { label: "Rating ↑", sort: "rating", direction: "asc" },
  { label: "Date ↑", sort: "date", direction: "asc" },
  { label: "Date ↓", sort: "date", direction: "desc" },
  { label: "Score ↑", sort: "score", direction: "asc" },
  { label: "Score ↓", sort: "score", direction: "desc" },
];

export default function HistoryPageClient({
  sort,
  direction,
  query,
  repositories,
  error,
  status = null,
  basissetOnly = false,
  basisset = null,
  today = new Date().toISOString().slice(0, 10),
  functionality = null,
  standard = null,
  functionalityNames = {},
  aiReady = false,
  minSeal = null,
  performance = null,
  minDeveloperOverheid = null,
}: HistoryPageClientProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState(query);
  const requestedQuery = useRef(query);

  const entries = useMemo(
    () => buildHistoryIndex(repositories, { basisset, today }),
    [repositories, basisset, today]
  );
  const counts = useMemo(() => statusCounts(entries, basissetOnly), [entries, basissetOnly]);
  const sortedRepositories = useMemo(
    () =>
      sortRepositories(
        entries.filter((entry) =>
          matchesFilter(entry, {
            status,
            basisset: basissetOnly,
            functionality,
            standard,
            aiReady,
            minSeal,
            performance,
            minDeveloperOverheid,
          })
        ),
        sort,
        direction
      ),
    [entries, status, basissetOnly, functionality, standard, aiReady, minSeal, performance, minDeveloperOverheid, sort, direction]
  );
  const functionalityOptions = useMemo(
    () => filterOptions(entries.map((entry) => entry.functionalities), functionalityNames, functionality),
    [entries, functionalityNames, functionality]
  );
  const standardOptions = useMemo(
    () => filterOptions(entries.map((entry) => entry.standards), STANDARD_NAMES, standard),
    [entries, standard]
  );
  const aiReadyCount = useMemo(() => entries.filter((entry) => isAiReady(entry.aiReadiness)).length, [entries]);
  const sealCounts = useMemo(
    () => SEAL_FILTER_LEVELS.map((level) => entries.filter((entry) => (entry.sovereignty?.seal ?? -1) >= level).length),
    [entries]
  );
  const performanceCounts = useMemo(
    () => ({
      measured: entries.filter((entry) => matchesPerformanceFilter(entry.performance, "measured")).length,
      good: entries.filter((entry) => matchesPerformanceFilter(entry.performance, "good")).length,
    }),
    [entries]
  );
  const developerOverheidCounts = useMemo(
    () =>
      Object.fromEntries(
        DEVELOPER_OVERHEID_FILTERS.map((minimum) => [
          minimum,
          entries.filter((entry) => matchesDeveloperOverheidFilter(entry.developerOverheid, minimum)).length,
        ])
      ) as Record<number, number>,
    [entries]
  );
  const filtered =
    status !== null ||
    basissetOnly ||
    functionality !== null ||
    standard !== null ||
    aiReady ||
    minSeal !== null ||
    performance !== null ||
    minDeveloperOverheid !== null;
  const hrefWith = (options: {
    q?: string;
    sort?: SortKey;
    direction?: SortDirection;
    status?: LifecycleStatus | null;
    basisset?: boolean;
    functionality?: string | null;
    standard?: string | null;
    ai?: boolean;
    seal?: number | null;
    performance?: PerformanceFilter | null;
    developerOverheid?: number | null;
  }) =>
    buildHistoryHref({
      q: options.q ?? query,
      sort: options.sort ?? sort,
      direction: options.direction ?? direction,
      status: options.status === undefined ? status : options.status,
      basisset: options.basisset ?? basissetOnly,
      functionality: options.functionality === undefined ? functionality : options.functionality,
      standard: options.standard === undefined ? standard : options.standard,
      ai: options.ai ?? aiReady,
      seal: options.seal === undefined ? minSeal : options.seal,
      performance: options.performance === undefined ? performance : options.performance,
      developerOverheid: options.developerOverheid === undefined ? minDeveloperOverheid : options.developerOverheid,
    });
  const filterText = filterLabel(status, basissetOnly, {
    functionality: functionality ? (functionalityNames[functionality] ?? functionality) : null,
    standard: standard ? (STANDARD_NAMES[standard] ?? standard) : null,
    aiReady,
    minSeal,
    performance,
    minDeveloperOverheid,
  });
  const toggleSelected = (key: string) =>
    setSelected((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key].slice(-MAX_SELECTED)
    );
  const selectedKeys = selected.map((key) => {
    const slash = key.lastIndexOf("/");
    return { owner: key.slice(0, slash), repo: key.slice(slash + 1) };
  });

  // A query that this component did not request came from navigation, so the input follows it.
  useEffect(() => {
    if (query !== requestedQuery.current) {
      requestedQuery.current = query;
      setSearchValue(query);
    }
  }, [query]);

  useEffect(() => {
    const term = normalizeSearchQuery(searchValue);
    if (term === requestedQuery.current) return;

    const timer = setTimeout(() => {
      requestedQuery.current = term;
      router.replace(buildHistoryHref({ q: term, sort, direction, status, basisset: basissetOnly, functionality, standard, ai: aiReady, seal: minSeal, performance, developerOverheid: minDeveloperOverheid }), {
        scroll: false,
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchValue, sort, direction, status, basissetOnly, functionality, standard, aiReady, minSeal, performance, minDeveloperOverheid, router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = normalizeSearchQuery(searchValue);
    requestedQuery.current = term;
    router.replace(buildHistoryHref({ q: term, sort, direction, status, basisset: basissetOnly, functionality, standard, ai: aiReady, seal: minSeal, performance, developerOverheid: minDeveloperOverheid }), {
        scroll: false,
      });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <section className="space-y-2">
        <h2 className="text-2xl font-bold text-cg-blue">Components</h2>
        <p className="text-gray-600">
          Every component the checker has rated. Select one to see its rating, its Common Ground status and every run
          over time.
        </p>
        <form
          role="search"
          method="get"
          action="/components"
          onSubmit={handleSubmit}
          className="flex flex-wrap items-end gap-2 pt-2"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="history-search" className="text-xs font-semibold text-gray-700">
              Search components
            </label>
            <input
              id="history-search"
              type="search"
              name="q"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Owner, name, description or topic"
              className="min-h-[44px] lg:min-h-0 w-72 max-w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-800 focus:border-cg-lightblue focus:outline-none focus:ring-2 focus:ring-cg-lightblue/40"
            />
          </div>
          <input type="hidden" name="sort" value={sort} />
          <input type="hidden" name="direction" value={direction} />
          {status && <input type="hidden" name="status" value={status} />}
          {basissetOnly && <input type="hidden" name="basisset" value="1" />}
          {functionality && <input type="hidden" name="functionality" value={functionality} />}
          {standard && <input type="hidden" name="standard" value={standard} />}
          {aiReady && <input type="hidden" name="ai" value="1" />}
          {minSeal && <input type="hidden" name="seal" value={String(minSeal)} />}
          {performance && <input type="hidden" name="performance" value={performance} />}
          {minDeveloperOverheid && <input type="hidden" name="dev-overheid" value={String(minDeveloperOverheid)} />}
          <button
            type="submit"
            className="min-h-[44px] lg:min-h-0 rounded-lg border border-cg-lightblue bg-cg-lightblue/10 px-3 py-1.5 text-sm font-semibold text-cg-blue hover:bg-cg-lightblue/20"
          >
            Search
          </button>
        </form>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-500">Sort by:</span>
          {sortOptions.map((option) => {
            const isActive = option.sort === sort && option.direction === direction;
            return (
              <Link
                key={`${option.sort}-${option.direction}`}
                href={hrefWith({ sort: option.sort, direction: option.direction })}
                aria-current={isActive ? "true" : undefined}
                className={`inline-flex items-center min-h-[44px] sm:min-h-0 text-xs font-semibold px-2 py-0.5 rounded-full border transition-colors ${
                  isActive
                    ? "border-cg-lightblue text-cg-blue bg-cg-lightblue/10"
                    : "border-gray-300 text-gray-600 bg-white hover:border-cg-lightblue hover:text-cg-blue"
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>
        <div role="group" aria-label="Filter by Common Ground status" className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-500">Status:</span>
          {[null, ...LIFECYCLE_STATUSES].map((option) => {
            const isActive = option === status;
            const count = option === null ? counts.all : counts.byStatus[option];
            return (
              <Link
                key={option ?? "all"}
                href={hrefWith({ status: option })}
                aria-current={isActive ? "true" : undefined}
                className={`${FILTER_CHIP_CLASS} ${isActive ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS}`}
              >
                {option === null ? "All" : LIFECYCLE_SHORT_LABELS[option]} ({count})
              </Link>
            );
          })}
          <Link
            href={hrefWith({ basisset: !basissetOnly })}
            aria-current={basissetOnly ? "true" : undefined}
            className={`${FILTER_CHIP_CLASS} ${basissetOnly ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS}`}
          >
            In basisset ({counts.basisset})
          </Link>
          <Link
            href="/basisset"
            className="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs text-cg-lightblue hover:underline"
          >
            About the basisset
          </Link>
        </div>
        <div role="group" aria-label="Filter by AI readiness" className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-500">AI readiness (informative):</span>
          <Link
            href={hrefWith({ ai: !aiReady })}
            aria-current={aiReady ? "true" : undefined}
            title="AI readiness is informative: it does not count in the rating or the verdict."
            className={`${FILTER_CHIP_CLASS} ${aiReady ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS}`}
          >
            AI ready, {AI_READY_STARS} stars or more ({aiReadyCount})
          </Link>
          <Link
            href="/docs/ai-readiness"
            className="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs text-cg-lightblue hover:underline"
          >
            About AI readiness
          </Link>
        </div>
        <div role="group" aria-label="Filter by sovereignty" className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-500">Sovereignty (CSF), overall SEAL at least:</span>
          {[null, ...SEAL_FILTER_LEVELS].map((level, index) => {
            const isActive = level === minSeal;
            return (
              <Link
                key={level ?? "any"}
                href={hrefWith({ seal: level })}
                aria-current={isActive ? "true" : undefined}
                className={`${FILTER_CHIP_CLASS} ${isActive ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS}`}
              >
                {level === null ? "Any" : `SEAL-${level} (${sealCounts[index - 1]})`}
              </Link>
            );
          })}
          <Link
            href={SOVEREIGNTY_PATH}
            className="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs text-cg-lightblue hover:underline"
          >
            Sovereignty matrix
          </Link>
        </div>
        <div role="group" aria-label="Filter by performance" className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-500">Performance:</span>
          {PERFORMANCE_FILTERS.map(({ value, label }) => {
            const isActive = value === performance;
            return (
              <Link
                key={value ?? "any"}
                href={hrefWith({ performance: value })}
                aria-current={isActive ? "true" : undefined}
                className={`${FILTER_CHIP_CLASS} ${isActive ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS}`}
              >
                {value === null ? label : `${label} (${performanceCounts[value]})`}
              </Link>
            );
          })}
          <Link
            href="/docs/performance"
            className="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs text-cg-lightblue hover:underline"
          >
            How performance is measured
          </Link>
        </div>
        <div role="group" aria-label="Filter by developer.overheid.nl score" className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-gray-500">developer.overheid.nl:</span>
          {[null, ...DEVELOPER_OVERHEID_FILTERS].map((value) => {
            const isActive = value === minDeveloperOverheid;
            return (
              <Link
                key={value ?? "any"}
                href={hrefWith({ developerOverheid: value })}
                aria-current={isActive ? "true" : undefined}
                className={`${FILTER_CHIP_CLASS} ${isActive ? ACTIVE_CHIP_CLASS : IDLE_CHIP_CLASS}`}
              >
                {value === null ? "Any" : `${developerOverheidFilterLabel(value)} (${developerOverheidCounts[value]})`}
              </Link>
            );
          })}
          <Link
            href={DEVELOPER_OVERHEID_DOC_HREF}
            className="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-xs text-cg-lightblue hover:underline"
          >
            How the developer.overheid.nl score works
          </Link>
        </div>
        <div role="group" aria-label="Filter by functionality and standard" className="flex flex-wrap items-end gap-3 pt-1">
          <FilterSelect
            id="filter-functionality"
            label="Functionality"
            anyLabel="Any functionality"
            value={functionality}
            options={functionalityOptions}
            onChange={(value) => router.push(hrefWith({ functionality: value }), { scroll: false })}
          />
          <FilterSelect
            id="filter-standard"
            label="Standard"
            anyLabel="Any standard"
            value={standard}
            options={standardOptions}
            onChange={(value) => router.push(hrefWith({ standard: value }), { scroll: false })}
          />
          {(functionality || standard) && (
            <Link
              href={hrefWith({ functionality: null, standard: null })}
              className="inline-flex items-center min-h-[44px] text-xs font-semibold text-cg-lightblue hover:underline"
            >
              Clear these filters
            </Link>
          )}
          <Link
            href={FUNCTIONALITIES_PATH}
            className="inline-flex items-center min-h-[44px] text-xs text-cg-lightblue hover:underline"
          >
            Functionalities and overlap
          </Link>
        </div>
        <div className="pt-2">
          <a
            href={IS_STATIC_SITE ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/index.json` : "/api/repositories/export"}
            className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-cg-lightblue text-cg-blue bg-cg-lightblue/10 hover:border-cg-blue hover:bg-cg-lightblue/20"
          >
            {IS_STATIC_SITE ? "Download JSON" : "Download CSV"}
          </a>
        </div>
        <p className="text-xs text-gray-500 max-w-2xl">
          {IS_STATIC_SITE
            ? "Downloads the index of this site: the most recent scan result for each followed repository."
            : "Downloads a CSV export containing the most recent scan result for each analyzed repository."}
        </p>
        {IS_STATIC_SITE && <AddComponentPanel compact />}
      </section>

      <section
        aria-label="Repositories"
        className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6"
      >
        {(query || filtered) && !error && sortedRepositories.length > 0 && (
          <p role="status" className="text-xs text-gray-500 mb-3">
            {sortedRepositories.length} {sortedRepositories.length === 1 ? "repository matches" : "repositories match"}
            {query ? ` “${query}”` : ""}
            {filtered ? ` with ${filterText}` : ""}.
          </p>
        )}
        {sortedRepositories.length > 1 && !error && (
          <div
            aria-live="polite"
            className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600"
          >
            <span>
              {selected.length === 0
                ? "Select two components to compare them."
                : selected.length === 1
                  ? `${selected[0]} selected. Select one more to compare.`
                  : `${selected[0]} and ${selected[1]} selected.`}
            </span>
            {selected.length === MAX_SELECTED && (
              <Link
                href={compareHref(selectedKeys[0], selectedKeys[1])}
                className="inline-flex items-center min-h-[44px] sm:min-h-[32px] rounded-full border border-cg-lightblue bg-cg-lightblue/10 px-3 font-semibold text-cg-blue hover:bg-cg-lightblue/20"
              >
                Compare these two
              </Link>
            )}
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => setSelected([])}
                className="inline-flex items-center min-h-[44px] sm:min-h-[32px] px-2 text-cg-lightblue hover:underline"
              >
                Clear selection
              </button>
            )}
          </div>
        )}
        {error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : sortedRepositories.length === 0 ? (
          <p role="status" className="text-sm text-gray-500">
            {filtered && entries.length > 0
              ? `No repositories${query ? ` match “${query}”` : ""} with ${filterText}.`
              : query
              ? `No repositories match “${query}”.`
              : "No repositories analyzed yet."}
          </p>
        ) : (
          <div className="space-y-3">
            {sortedRepositories.map((repository) => {
              const latest = repository.latestAnalysis as { checkedAt: string; score: number; rating?: unknown; version?: string | null } | null;
              const fullName = `${repository.owner}/${repository.name}`;
              const displayName = repository.displayName ?? fullName;
              const status = runStatus(latest, repository.developmentStatus);
              const version = cardVersion(repository);

              const key = fullName;
              const isSelected = selected.includes(key);
              return (
                <div key={repository.id} className="flex items-stretch gap-2">
                  <label
                    className="flex shrink-0 cursor-pointer items-start justify-center min-w-[44px] pt-4"
                    title={`Select ${displayName} to compare`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelected(key)}
                      className="h-5 w-5 accent-cg-blue"
                    />
                    <span className="sr-only">Select {displayName} to compare</span>
                  </label>
                  <Link
                    href={componentHref(repository.owner, repository.name)}
                    className="block min-w-0 flex-1 border border-gray-200 rounded-xl px-4 py-3 hover:border-cg-lightblue hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex min-w-0 items-start gap-3">
                        <RepoLogo logoUrl={repository.logoUrl ?? null} name={displayName} size={40} />
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          <p className="flex flex-wrap items-baseline gap-x-2 font-semibold text-gray-800">
                            <span>{displayName}</span>
                            {latest && isRating(latest.rating) && <RatingBadge rating={latest.rating} />}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-2">
                            <LifecycleChip status={repository.lifecycle.status} />
                            <SealPill seal={repository.sovereignty?.seal ?? null} coverage={repository.sovereignty} />
                            <SfpcPill {...sfpcPillProps(repository.sfpc ?? null)} />
                            <DeveloperOverheidPill {...developerOverheidPillProps(repository.developerOverheid)} />
                            {repository.basisset.entries.length > 0 && (
                              <BasissetChip inBasisset={repository.basisset.entries.some((entry) => entry.inBasisset)} />
                            )}
                          </p>
                          {repository.lifecycle.note && (
                            <p className="text-xs text-amber-900">{repository.lifecycle.note}</p>
                          )}
                          {repository.displayName && (
                            <p className="text-xs text-gray-600">{fullName}</p>
                          )}
                          {repository.shortDescription && (
                            <p className="text-sm text-gray-600">{repository.shortDescription}</p>
                          )}
                          <p className="break-all text-xs text-gray-500">{repository.repoUrl}</p>
                        </div>
                      </div>
                      <div className="text-right text-xs text-gray-500">
                        <p>{repository.analysisCount} analyses</p>
                        {(repository.openDropCount ?? 0) > 0 && (
                          <p className={(repository.overdueDropCount ?? 0) > 0 ? "font-semibold text-red-700" : "text-amber-800"}>
                            {repository.openDropCount} open {repository.openDropCount === 1 ? "drop" : "drops"}
                            {(repository.overdueDropCount ?? 0) > 0 && `, ${repository.overdueDropCount} overdue`}
                          </p>
                        )}
                        {latest && (
                          <p>
                            Last: {formatDateTime(latest.checkedAt)}
                          </p>
                        )}
                        {repository.followed && repository.nextCheckAt && (
                          <p>
                            Next check: {formatDateTime(repository.nextCheckAt)}
                          </p>
                        )}
                      </div>
                    </div>
                    {(latest || repository.followed || version) && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {status && <RunStatus status={status} />}
                        {repository.followed && (
                          <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-green-300 text-green-800 bg-green-50">
                            Followed
                          </span>
                        )}
                        {version && (
                          <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-purple-200 text-purple-700 bg-purple-50">
                            Version: {version}
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

interface FilterSelectProps {
  id: string;
  label: string;
  anyLabel: string;
  value: string | null;
  options: Array<{ id: string; name: string; count: number }>;
  onChange(value: string | null): void;
}

function FilterSelect({ id, label, anyLabel, value, options, onChange }: FilterSelectProps) {
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-gray-700">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || null)}
        className="min-h-[44px] sm:min-h-[36px] w-72 max-w-full rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:border-cg-lightblue focus:outline-none focus:ring-2 focus:ring-cg-lightblue/40"
      >
        <option value="">{anyLabel}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name} ({option.count})
          </option>
        ))}
      </select>
    </div>
  );
}
