/**
 * The thresholds of the documentation criteria, in one place without
 * dependencies, so the checker and the pages that explain it share them.
 */

/** Coverage at or above this share passes. */
export const COVERAGE_PASS = 0.5;
/** Weight of the site in the published score; the links weigh the rest. */
export const SITE_WEIGHT = 0.6;
/** Each percent of broken links costs five percent of the link score. */
export const BROKEN_LINK_PENALTY = 5;
/** Freshness ratings by the most days the documentation may lag behind the code. */
export const FRESHNESS_BANDS: Array<[days: number, rating: number]> = [
  [30, 5.5],
  [90, 4.5],
  [180, 3.5],
  [365, 2.5],
];
export const STALE_RATING = 1;
/** The language rating by the Dutch answer, then the English answer. */
export const LANGUAGE_RATINGS: Record<string, Record<string, number>> = {
  met: { met: 5.5, partly: 5, "not-met": 4.5 },
  partly: { met: 3, partly: 2.5, "not-met": 1.5 },
  "not-met": { met: 2, partly: 1.25, "not-met": 0.5 },
};

/** Documentation files read for headings, links and language. */
export const MAX_SAMPLED_FILES = 60;
/** External links kept for the per-run link check. */
export const MAX_EXTERNAL_LINKS = 50;
/** External links kept per host, so one site does not fill the sample. */
export const LINKS_PER_HOST = 5;
/** Months of history read to find the last change to the documentation. */
export const HISTORY_MONTHS = 12;
