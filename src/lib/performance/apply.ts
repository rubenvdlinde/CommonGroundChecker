import { scoringConfigFromPayload, type ActiveScoringConfig } from "../checkers/config";
import { countIssues } from "../issues";
import { computeMaintained } from "../maintained";
import { computeEndorsement, computeRatings } from "../ratings";
import { derivedStarRating } from "../stars";
import type { LatestFile } from "../staticSite/records";
import type { CheckResult } from "../types";
import { PERFORMANCE_CHECK_ID } from "./check";

/**
 * latest.json with the performance criterion replaced by `result` and the
 * ratings, verdict and issue counts computed again, so a benchmark that runs
 * between scans reaches the site without a scan. The other results stay as
 * the scan stored them.
 */
export function withPerformanceResult(
  latest: LatestFile,
  result: CheckResult,
  scoring: ActiveScoringConfig = scoringConfigFromPayload({}),
  now: Date = new Date()
): LatestFile {
  const config = scoring.config;
  const criterion: CheckResult = {
    ...result,
    requirementLevel: config.criterionConfigByCheckId[result.id]?.requirementLevel ?? "recommended",
  };
  const results = [...latest.analysis.results.filter((existing) => existing.id !== PERFORMANCE_CHECK_ID), criterion];
  const { rating, categoryRatings, aspectRatings } = computeRatings(results, config);
  const endorsement = computeEndorsement(results, rating, config, now);
  const maintained = computeMaintained({
    endorsement,
    decision: latest.repository.maintainedDecision ?? null,
    slas: latest.slas,
    today: now.toISOString().slice(0, 10),
  }).maintained;
  const withStars = results.map((entry) =>
    entry.id === PERFORMANCE_CHECK_ID ? { ...entry, starRating: derivedStarRating(entry) } : entry
  );
  return {
    ...latest,
    analysis: {
      ...latest.analysis,
      rating,
      categoryRatings,
      aspectRatings,
      endorsement,
      maintained,
      issueCounts: countIssues(withStars, rating, endorsement),
      results: withStars,
    },
  };
}
