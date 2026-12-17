import type { AspectRating, CheckResult, CheckStatus, Endorsement, PublicCodeData, RequirementLevel } from "./types";
import {
  CATEGORY_ORDER,
  CATEGORY_WEIGHTS,
  USERS_THRESHOLD_FROM,
  formatTransitionDate,
  isInTransition,
  isInformativeCategory,
  isMandatoryFromDate,
  stricterThresholdApplies,
  type CountedCategory,
} from "./criteria";
import { ASPECT_MODEL, resolveCategory, type AspectDefinition, type CategoryAspects } from "./aspects";
import { formatStars, minimumRatingFor, ratingToStars } from "./stars";

export { USERS_THRESHOLD_FROM };

export const MIN_RATING = 0.5;
export const MAX_RATING = 5.5;
/** The overall rating a component needs to be suitable for Common Ground: good code, not average code (with AI-generated code an average is not enough). */
export const PASSING_RATING = 4;
/** The maintainability stars a component needs to be suitable for Common Ground: the level at which SIG and TÜViT certify. */
export const PASSING_MAINTAINABILITY_STARS = 4;
/** The maintainability rating where those stars start. */
export const PASSING_MAINTAINABILITY_RATING = minimumRatingFor(PASSING_MAINTAINABILITY_STARS);
/** The `developmentStatus` in publiccode.yml a component needs to be suitable for Common Ground. */
export const SUITABLE_DEVELOPMENT_STATUS = "stable";
/**
 * The organisations under `usedBy` in publiccode.yml the ALV text asks for
 * Suitable for Common Ground: "proven in practice by one or more municipalities".
 */
export const MIN_USERS_FOR_SUITABLE_ALV = 1;
/**
 * The organisations under `usedBy` we propose for Suitable for Common Ground
 * from checklist 2027.1. One user can be the supplier itself; two show reuse.
 */
export const MIN_USERS_FOR_SUITABLE = 2;
/** The note on a verdict that passes with one organisation before the stricter threshold counts. */
export const USERS_THRESHOLD_NOTE = `From checklist ${USERS_THRESHOLD_FROM.version} Suitable needs ${MIN_USERS_FOR_SUITABLE} organisations under usedBy (our proposal)`;

/** Why Suitable asks for organisations under usedBy, and how many: the ALV text and our proposal. */
export const USERS_RULE_TEXT = `The ALV asks for one or more organisations under usedBy. We propose ${MIN_USERS_FOR_SUITABLE} from checklist ${USERS_THRESHOLD_FROM.version} (${formatTransitionDate(USERS_THRESHOLD_FROM.date)}): one user can be the supplier itself, two show that others reuse the component.`;

/** The organisations under `usedBy` a component needs at `now` to be suitable for Common Ground. */
export function minUsersForSuitable(now: Date = new Date()): number {
  return stricterThresholdApplies("usage", now) ? MIN_USERS_FOR_SUITABLE : MIN_USERS_FOR_SUITABLE_ALV;
}

/**
 * What the scanned publiccode.yml declares for Suitable for Common Ground. A
 * field is undefined when the scan did not record it; `developmentStatus` is
 * null when the file does not declare it.
 */
export interface AdoptionFacts {
  developmentStatus?: string | null;
  declaredUserCount?: number | null;
}

/** Ratings of a criterion that has no scale of its own: the ends and the middle of the scale. */
const RATING_BY_STATUS: Partial<Record<CheckStatus, number>> = {
  pass: MAX_RATING,
  warn: 3,
  fail: MIN_RATING,
};

/** Document-count ratings: the lowest share of passing inputs for each rating, highest first. */
const DOCUMENT_COUNT_BANDS: Array<[share: number, rating: number]> = [
  [1, MAX_RATING],
  [0.8, 4],
  [0.6, 3],
  [0.4, 2],
];

/** The part of the scoring config the ratings are weighted with. */
export interface RatingConfig {
  criterionConfigByCheckId: Record<string, { weight: number; requirementLevel: RequirementLevel }>;
  categoryWeights?: Partial<Record<string, number>>;
}

export type RatingInput = Pick<
  CheckResult,
  "id" | "status" | "requirementLevel" | "rating" | "starRating" | "aspectRatings" | "mandatoryFrom" | "notApplicable" | "countedUnder"
> & { publiccode?: Partial<Pick<PublicCodeData, "developmentStatus" | "usedBy">> } & { title?: string; message?: string };

/** An analysis as the backend stores it; older analyses have no ratings. */
export interface StoredAnalysis {
  rating?: unknown;
  categoryRatings?: unknown;
  aspectRatings?: unknown;
  endorsement?: unknown;
  results?: unknown;
  /** Stored next to the results by the backend and the static site */
  developmentStatus?: unknown;
  declaredUserCount?: unknown;
}

export interface Ratings {
  /** Overall rating from 0.5 to 5.5, or null when no category counts */
  rating: number | null;
  /** Rating per category, or null for a category without rated aspects */
  categoryRatings: Record<string, number | null>;
  /** Rating per aspect id */
  aspectRatings: Record<string, AspectRating>;
}

export function isRating(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= MIN_RATING && value <= MAX_RATING;
}

export function roundRating(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

/** "★★★☆☆ 3.4" */
export function formatRating(rating: number): string {
  return `${formatStars(ratingToStars(rating))} ${rating.toFixed(1)}`;
}

/**
 * A criterion's rating: its continuous rating, else its stars, else its status
 * (pass 5.5, warn 3, fail 0.5). Null for a result that was not measured, does
 * not apply, or whose failure another criterion already counts.
 */
export function criterionRating(result: RatingInput): number | null {
  if (result.status === "info" || result.notApplicable || result.countedUnder) return null;
  if (isRating(result.rating)) return result.rating;
  if (typeof result.starRating === "number") return result.starRating;
  return RATING_BY_STATUS[result.status] ?? null;
}

/** The rating of a share of passing documents: all 5.5, at least 80% 4, 60% 3, 40% 2, otherwise 1. */
export function documentCountRating(found: number, expected: number): number | null {
  if (expected <= 0) return null;
  const share = found / expected;
  return DOCUMENT_COUNT_BANDS.find(([minimum]) => share >= minimum)?.[1] ?? 1;
}

/** A whole percentage of passing inputs, rounded as developer.overheid.nl rounds its score; null without inputs. */
export function sharePercentage(found: number, expected: number): number | null {
  return expected > 0 ? Math.round((found * 100) / expected) : null;
}

/** The rating of a share of passing inputs: 0.5 plus 5 times the whole percentage, so 0% rates 0.5 and 100% rates 5.5. */
export function shareRating(found: number, expected: number): number | null {
  const percentage = sharePercentage(found, expected);
  return percentage === null ? null : MIN_RATING + ((MAX_RATING - MIN_RATING) * percentage) / 100;
}

function weightedMean(items: Array<{ value: number; weight: number }>): number | null {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) return null;
  return items.reduce((sum, item) => sum + item.value * item.weight, 0) / totalWeight;
}

function requirementLevelOf(result: RatingInput, config: RatingConfig): RequirementLevel {
  return result.requirementLevel ?? config.criterionConfigByCheckId[result.id]?.requirementLevel ?? "recommended";
}

/** A mandatory criterion in its transition period: it does not count as mandatory yet. */
function inTransition(result: RatingInput, config: RatingConfig): boolean {
  return isInTransition({ requirementLevel: requirementLevelOf(result, config), mandatoryFrom: result.mandatoryFrom });
}

/** An applicable mandatory criterion that fails and already counts as mandatory. */
function failsMandatory(result: RatingInput, config: RatingConfig): boolean {
  return (
    result.status === "fail" &&
    !result.notApplicable &&
    requirementLevelOf(result, config) === "mandatory" &&
    !inTransition(result, config)
  );
}

/**
 * The criterion weight of a result that counts: applicable, not informative, weight above 0 and measured.
 * In an informative category every measured, applicable criterion counts with weight 1.
 */
function countedWeight(result: RatingInput | undefined, config: RatingConfig, informative = false): number | null {
  if (!result || result.status === "info" || result.notApplicable || result.countedUnder) return null;
  if (informative) return 1;
  if (requirementLevelOf(result, config) === "informative") return null;
  const weight = Math.max(0, config.criterionConfigByCheckId[result.id]?.weight ?? 1);
  return weight > 0 ? weight : null;
}

function rateAspect(
  aspect: AspectDefinition,
  resultsById: Map<string, RatingInput>,
  config: RatingConfig,
  informative: boolean
): { rating: number | null; found?: number; expected?: number } {
  const { source } = aspect;

  if (source.type === "informative") return { rating: null };
  if (source.type === "size") return { rating: null };

  if (source.type === "check-aspect") {
    const result = resultsById.get(source.checkId);
    if (countedWeight(result, config, informative) === null) return { rating: null };
    const value = result?.aspectRatings?.[source.key];
    return { rating: isRating(value) ? value : null };
  }

  const counted = source.checkIds.flatMap((id) => {
    const result = resultsById.get(id);
    const weight = countedWeight(result, config, informative);
    return result && weight !== null ? [{ result, weight }] : [];
  });

  if (source.type === "document-count" || source.type === "share") {
    const found = counted.filter(({ result }) => result.status === "pass").length;
    const rating = source.type === "share" ? shareRating(found, counted.length) : documentCountRating(found, counted.length);
    return { rating, found, expected: counted.length };
  }

  return {
    rating: weightedMean(
      counted.flatMap(({ result, weight }) => {
        const value = criterionRating(result);
        return value === null ? [] : [{ value, weight }];
      })
    ),
  };
}

/**
 * Rates every aspect of the model from the check results, every category as the
 * mean of its rated aspects, and the component as the weighted mean of the
 * categories with the category weights. An informative category is rated but
 * left out of the overall rating. Ratings are rounded to one decimal;
 * each level is computed from the unrounded level below it.
 */
export function computeRatings(
  results: RatingInput[],
  config: RatingConfig,
  model: CategoryAspects[] = ASPECT_MODEL
): Ratings {
  const resultsById = new Map(results.map((result) => [result.id, result]));
  const aspectRatings: Record<string, AspectRating> = {};
  const categoryMeans = new Map<string, number | null>();

  for (const { category: modelCategory, aspects } of model) {
    const category = resolveCategory(modelCategory);
    if (!category) continue;

    const informative = isInformativeCategory(category);
    const rated = aspects.map((aspect) => ({ aspect, ...rateAspect(aspect, resultsById, config, informative) }));
    for (const { aspect, rating, found, expected } of rated) {
      aspectRatings[aspect.id] = {
        rating: rating === null ? null : roundRating(rating),
        ...(expected === undefined ? {} : { found, expected }),
      };
    }

    categoryMeans.set(
      category,
      weightedMean(
        rated.flatMap(({ aspect, rating }) =>
          rating === null ? [] : [{ value: rating, weight: Math.max(0, aspect.weight ?? 1) }]
        )
      )
    );
  }

  const categoryWeights = config.categoryWeights ?? CATEGORY_WEIGHTS;
  const overall = weightedMean(
    CATEGORY_ORDER.flatMap((category) => {
      if (isInformativeCategory(category)) return [];
      const counted = category as CountedCategory;
      const mean = categoryMeans.get(counted) ?? null;
      const weight = Math.max(0, categoryWeights[counted] ?? CATEGORY_WEIGHTS[counted] ?? 0);
      return mean === null ? [] : [{ value: mean, weight }];
    })
  );

  return {
    rating: overall === null ? null : roundRating(overall),
    categoryRatings: Object.fromEntries(
      CATEGORY_ORDER.map((category) => {
        const mean = categoryMeans.get(category) ?? null;
        return [category, mean === null ? null : roundRating(mean)];
      })
    ),
    aspectRatings,
  };
}

/**
 * A component is suitable for Common Ground when no mandatory criterion fails,
 * its overall rating is at least 4, it has a valid maintenance contract, its
 * estimated maintainability is at least 4 stars (3.5), and its publiccode.yml
 * declares `developmentStatus: stable` and at least 1 organisation under
 * `usedBy` (2 from checklist 2027.1, our proposal; see minUsersForSuitable).
 * It is the threshold the Common Ground programme uses to decide whether to
 * adopt a component as supported, not a condition for being listed. When it
 * passes with fewer users than the coming threshold, a note says so. The reasons name each failing mandatory criterion, a rating that is
 * too low, in the words of the Maintenance contract criterion why there is no
 * valid contract, a maintainability below 4 stars or not measured, and each
 * unmet publiccode.yml condition. A scan without the maintenance criterion is
 * not judged on it, nor is a scan without the publiccode criterion judged on
 * publiccode.yml. A mandatory criterion in its transition period does not
 * count yet: its fail is a warning, not a reason.
 */
export function computeEndorsement(
  results: RatingInput[],
  rating: number | null,
  config: RatingConfig,
  now: Date = new Date()
): Endorsement {
  const reasons = results
    .filter((result) => failsMandatory(result, config))
    .map((result) => `Mandatory criterion fails: ${result.title ?? result.id}`);

  if (rating === null) {
    reasons.push("No overall rating");
  } else if (rating < PASSING_RATING) {
    reasons.push(`Overall rating below ${PASSING_RATING}`);
  }

  const maintenance = results.find((result) => result.id === "maintenance");
  const alreadyCounted = maintenance !== undefined && failsMandatory(maintenance, config);
  if (maintenance && maintenance.status !== "pass" && !alreadyCounted && !inTransition(maintenance, config)) {
    reasons.push(
      maintenance.status === "fail"
        ? (maintenance.message ?? "No valid maintenance contract")
        : "Maintenance contract not checked"
    );
  }

  const maintainability = maintainabilityRating(results.find((result) => result.id === "maintainability"));
  if (maintainability === null) {
    reasons.push("Maintainability not measured");
  } else if (maintainability < PASSING_MAINTAINABILITY_RATING) {
    reasons.push(`Maintainability below ${PASSING_MAINTAINABILITY_STARS} stars (${maintainability.toFixed(2)})`);
  }

  const facts = adoptionFactsOf(results);
  reasons.push(...adoptionReasons(facts, now));
  return withNotes({ passed: reasons.length === 0, reasons }, adoptionNotes(facts, now));
}

/** Organisations named under `usedBy`, each counted once, ignoring case and spaces at the ends. */
function countUsers(usedBy: unknown[]): number {
  return new Set(
    usedBy.flatMap((name) => (typeof name === "string" && name.trim() ? [name.trim().toLowerCase()] : []))
  ).size;
}

/**
 * The publiccode.yml facts in check results. A publiccode criterion without
 * parsed data means there is no valid publiccode.yml: nothing declared. Results
 * without the publiccode criterion, or stored before a field was recorded,
 * leave that field undefined.
 */
export function adoptionFactsOf(results: unknown): AdoptionFacts {
  if (!Array.isArray(results)) return {};
  const items = results.filter((item): item is Record<string, unknown> => isPlainObject(item));
  const publiccode = items.map((item) => item.publiccode).find(isPlainObject);
  if (!publiccode) {
    return items.some((item) => item.id === "publiccode") ? { developmentStatus: null, declaredUserCount: 0 } : {};
  }
  const status = publiccode.developmentStatus;
  return {
    ...("developmentStatus" in publiccode
      ? { developmentStatus: typeof status === "string" && status.trim() ? status.trim() : null }
      : {}),
    ...(Array.isArray(publiccode.usedBy) ? { declaredUserCount: countUsers(publiccode.usedBy) } : {}),
  };
}

/** "no organisation", "1 organisation" or "3 organisations" */
function namedOrganisations(count: number): string {
  if (count === 0) return "no organisation";
  return `${count} ${count === 1 ? "organisation" : "organisations"}`;
}

/**
 * Why the publiccode.yml facts keep a component from Suitable for Common
 * Ground at `now`; a fact not recorded gives no reason.
 */
export function adoptionReasons(facts: AdoptionFacts, now: Date = new Date()): string[] {
  const reasons: string[] = [];
  const status = facts.developmentStatus;
  if (status !== undefined && status?.toLowerCase() !== SUITABLE_DEVELOPMENT_STATUS) {
    reasons.push(
      `publiccode.yml developmentStatus is ${status ?? "not declared"}; Suitable needs ${SUITABLE_DEVELOPMENT_STATUS}`
    );
  }
  const users = facts.declaredUserCount;
  const minUsers = minUsersForSuitable(now);
  if (typeof users === "number" && users < minUsers) {
    const upcoming =
      minUsers < MIN_USERS_FOR_SUITABLE ? ` (${MIN_USERS_FOR_SUITABLE} from checklist ${USERS_THRESHOLD_FROM.version})` : "";
    reasons.push(
      `publiccode.yml usedBy names ${namedOrganisations(users)}; Suitable needs at least ${minUsers}${upcoming}`
    );
  }
  return reasons;
}

/** Informative notes on the publiccode.yml facts at `now`: a user count that meets today's threshold but not the coming one. */
export function adoptionNotes(facts: AdoptionFacts, now: Date = new Date()): string[] {
  const users = facts.declaredUserCount;
  return typeof users === "number" && users >= minUsersForSuitable(now) && users < MIN_USERS_FOR_SUITABLE
    ? [USERS_THRESHOLD_NOTE]
    : [];
}

/** The endorsement with these notes, leaving out the notes field when there are none. */
function withNotes(endorsement: Endorsement, notes: string[]): Endorsement {
  const rest: Endorsement = { passed: endorsement.passed, reasons: endorsement.reasons };
  return notes.length > 0 ? { ...rest, notes } : rest;
}

/** Whether a verdict reason is one of the publiccode.yml conditions. */
export function isAdoptionReason(reason: string): boolean {
  return reason.startsWith("publiccode.yml developmentStatus is ") || reason.startsWith("publiccode.yml usedBy names ");
}

/**
 * A stored verdict judged again on the publiccode.yml conditions, so an
 * analysis stored before they existed does not show Suitable wrongly. Facts
 * that were not recorded leave the stored verdict as it is.
 */
export function withAdoptionConditions(
  endorsement: Endorsement,
  facts: AdoptionFacts,
  now: Date = new Date()
): Endorsement {
  const added = adoptionReasons(facts, now);
  const recorded = facts.developmentStatus !== undefined || typeof facts.declaredUserCount === "number";
  if (!recorded) return endorsement;
  const kept = endorsement.reasons.filter((reason) => !isAdoptionReason(reason));
  const otherwisePassed = endorsement.passed || (kept.length === 0 && endorsement.reasons.length > 0);
  const keptNotes = (endorsement.notes ?? []).filter((note) => note !== USERS_THRESHOLD_NOTE);
  return withNotes(
    { passed: otherwisePassed && added.length === 0, reasons: [...kept, ...added] },
    [...keptNotes, ...adoptionNotes(facts, now)]
  );
}

/**
 * The publiccode.yml facts stored with an analysis summary, which has no
 * results. A null developmentStatus means "not declared" only next to a
 * recorded number of users; otherwise it was not recorded.
 */
export function summaryAdoptionFacts(developmentStatus: string | null, declaredUserCount: number | null): AdoptionFacts {
  if (declaredUserCount === null) return developmentStatus === null ? {} : { developmentStatus };
  return { developmentStatus, declaredUserCount };
}

/** The publiccode.yml facts of a stored analysis: from its results, else from the fields stored next to them. */
export function storedAdoptionFacts(analysis: StoredAnalysis): AdoptionFacts {
  const fromResults = adoptionFactsOf(analysis.results);
  const status = analysis.developmentStatus;
  const users = analysis.declaredUserCount;
  return {
    ...(typeof status === "string" && status.trim() ? { developmentStatus: status.trim() } : {}),
    ...(isCount(users) ? { declaredUserCount: users } : {}),
    ...fromResults,
  };
}

/** The measured maintainability estimate: its continuous rating, else its stars; null when it was not rated. */
function maintainabilityRating(result: RatingInput | undefined): number | null {
  if (!result || result.status === "info") return null;
  if (isRating(result.rating)) return result.rating;
  return typeof result.starRating === "number" ? result.starRating : null;
}

function parseStoredResults(raw: unknown): RatingInput[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .filter((item) => typeof item.id === "string")
    .map((item) => ({
      id: item.id as string,
      title: typeof item.title === "string" ? item.title : undefined,
      message: typeof item.message === "string" ? item.message : undefined,
      status:
        item.status === "pass" || item.status === "warn" || item.status === "fail" || item.status === "info"
          ? item.status
          : "info",
      requirementLevel:
        item.requirementLevel === "mandatory" ||
        item.requirementLevel === "recommended" ||
        item.requirementLevel === "informative"
          ? item.requirementLevel
          : undefined,
      rating: isRating(item.rating) ? item.rating : undefined,
      starRating:
        typeof item.starRating === "number" &&
        Number.isInteger(item.starRating) &&
        item.starRating >= 1 &&
        item.starRating <= 5
          ? (item.starRating as RatingInput["starRating"])
          : undefined,
      aspectRatings: parseRatingMap(item.aspectRatings) ?? undefined,
      mandatoryFrom: isMandatoryFromDate(item.mandatoryFrom) ? item.mandatoryFrom : undefined,
      notApplicable: item.notApplicable === true ? true : undefined,
      countedUnder: typeof item.countedUnder === "string" ? item.countedUnder : undefined,
      publiccode: isPlainObject(item.publiccode) ? (item.publiccode as RatingInput["publiccode"]) : undefined,
    }));
}

function isPlainObject(raw: unknown): raw is Record<string, unknown> {
  return !!raw && typeof raw === "object" && !Array.isArray(raw);
}

function parseRatingMap(raw: unknown): Record<string, number | null> | null {
  if (!isPlainObject(raw)) return null;
  return Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, isRating(value) ? value : null])
  );
}

/** Category ratings of a stored analysis under the current category names, e.g. Maintainability as Software Quality. */
export function storedCategoryRatings(raw: unknown): Record<string, number | null> {
  const parsed = parseRatingMap(raw) ?? {};
  return Object.fromEntries(Object.entries(parsed).map(([name, value]) => [resolveCategory(name) ?? name, value]));
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function parseStoredAspectRatings(raw: unknown): Record<string, AspectRating> | null {
  if (!isPlainObject(raw)) return null;
  return Object.fromEntries(
    Object.entries(raw).map(([id, value]) => {
      const aspect = isPlainObject(value) ? value : {};
      return [
        id,
        {
          rating: isRating(aspect.rating) ? aspect.rating : null,
          ...(isCount(aspect.found) && isCount(aspect.expected)
            ? { found: aspect.found, expected: aspect.expected }
            : {}),
        },
      ];
    })
  );
}

function parseStoredEndorsement(raw: unknown): Endorsement | null {
  if (!isPlainObject(raw) || typeof raw.passed !== "boolean" || !Array.isArray(raw.reasons)) return null;
  return { passed: raw.passed, reasons: raw.reasons.filter((reason): reason is string => typeof reason === "string") };
}

/** True when the analysis carries its own ratings, so no scoring config is needed. */
export function hasStoredRatings(analysis: StoredAnalysis): boolean {
  return (
    (analysis.rating === null || isRating(analysis.rating)) &&
    parseRatingMap(analysis.categoryRatings) !== null &&
    parseStoredAspectRatings(analysis.aspectRatings) !== null &&
    parseStoredEndorsement(analysis.endorsement) !== null
  );
}

/** The ratings and endorsement of a stored analysis, computed from its results when it has none. */
export function ratingsForStoredAnalysis(
  analysis: StoredAnalysis,
  config: RatingConfig
): Ratings & { endorsement: Endorsement } {
  if (hasStoredRatings(analysis)) {
    return {
      rating: isRating(analysis.rating) ? analysis.rating : null,
      categoryRatings: storedCategoryRatings(analysis.categoryRatings),
      aspectRatings: parseStoredAspectRatings(analysis.aspectRatings) ?? {},
      endorsement: withAdoptionConditions(
        parseStoredEndorsement(analysis.endorsement) ?? { passed: false, reasons: [] },
        storedAdoptionFacts(analysis)
      ),
    };
  }
  const results = parseStoredResults(analysis.results);
  const ratings = computeRatings(results, config);
  return {
    ...ratings,
    endorsement: withAdoptionConditions(
      computeEndorsement(results, ratings.rating, config),
      storedAdoptionFacts(analysis)
    ),
  };
}
