import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  computeEndorsement,
  computeRatings,
  criterionRating,
  documentCountRating,
  formatRating,
  adoptionFactsOf,
  hasStoredRatings,
  MIN_USERS_FOR_SUITABLE,
  MIN_USERS_FOR_SUITABLE_ALV,
  minUsersForSuitable,
  USERS_THRESHOLD_FROM,
  USERS_THRESHOLD_NOTE,
  PASSING_MAINTAINABILITY_RATING,
  PASSING_MAINTAINABILITY_STARS,
  ratingsForStoredAnalysis,
  roundRating,
  storedCategoryRatings,
  type RatingConfig,
  type RatingInput,
  withAdoptionConditions,
} from "@/lib/ratings";
import { ratingToStars } from "@/lib/stars";
import { ASPECT_MODEL, resolveCategory, type CategoryAspects } from "@/lib/aspects";
import { CATEGORY_ORDER, CATEGORY_WEIGHTS, withTransition, type CriterionVersions } from "@/lib/criteria";
import type { RequirementLevel } from "@/lib/types";

/** Tests that do not pass a clock run after the users threshold of checklist 2027.1 counts. */
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-06-01T12:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

function category(name: string): string {
  const resolved = resolveCategory(name);
  if (!resolved) throw new Error(`Category ${name} is not in CATEGORY_ORDER`);
  return resolved;
}

const GOVERNANCE = category("Governance");
const SECURITY = category("Security");
const ARCHITECTURE = category("Architecture");
const MAINTAINABILITY = category("Maintainability");
const DEPLOYMENT = category("Deployment & Operations");

type CriterionConfig = { weight: number; requirementLevel: RequirementLevel };

function config(criteria: Record<string, CriterionConfig> = {}, categoryWeights?: Record<string, number>): RatingConfig {
  return { criterionConfigByCheckId: criteria, categoryWeights };
}

function result(id: string, status: RatingInput["status"], extra: Partial<RatingInput> = {}): RatingInput {
  return { id, status, ...extra };
}

const mandatory: CriterionConfig = { weight: 1, requirementLevel: "mandatory" };
const SUBCHARACTERISTICS = { analysability: 2.68, modifiability: 3, testability: 4, modularity: null, reusability: 2 };

/** Only the given categories count towards the overall rating. */
function onlyCategories(...names: string[]): Record<string, number> {
  return Object.fromEntries(CATEGORY_ORDER.map((name) => [name, names.includes(name) ? 1 : 0]));
}

describe("criterionRating", () => {
  it("uses the continuous rating first", () => {
    expect(criterionRating(result("maintainability", "fail", { rating: 3.4, starRating: 2 }))).toBe(3.4);
  });

  it("uses the stars when there is no continuous rating", () => {
    expect(criterionRating(result("maintainability", "fail", { starRating: 2 }))).toBe(2);
  });

  it("ignores a continuous rating outside 0.5 to 5.5", () => {
    expect(criterionRating(result("maintainability", "warn", { rating: 7, starRating: 4 }))).toBe(4);
    expect(criterionRating(result("maintainability", "warn", { rating: Number.NaN }))).toBe(3);
  });

  it.each([
    ["pass", 5.5],
    ["warn", 3],
    ["fail", 0.5],
  ] as const)("maps status %s to %s", (status, rating) => {
    expect(criterionRating(result("license", status))).toBe(rating);
  });

  it("keeps the stars of a criterion that has stars but no continuous rating", () => {
    expect(criterionRating(result("license", "pass", { starRating: 5 }))).toBe(5);
    expect(criterionRating(result("license", "fail", { starRating: 1 }))).toBe(1);
  });

  it("does not rate a result that was not measured", () => {
    expect(criterionRating(result("license", "info", { starRating: 3 }))).toBeNull();
  });

  it("does not rate a criterion that does not apply, whatever its status", () => {
    expect(criterionRating({ ...result("artifacthub", "fail"), notApplicable: true })).toBeNull();
  });
});

describe("documentCountRating", () => {
  it.each([
    [5, 5, 5.5],
    [4, 5, 4],
    [8, 10, 4],
    [79, 100, 3],
    [3, 5, 3],
    [59, 100, 2],
    [2, 5, 2],
    [39, 100, 1],
    [1, 5, 1],
    [0, 5, 1],
    [1, 1, 5.5],
    [99, 100, 4],
  ])("rates %s of %s as %s", (found, expected, rating) => {
    expect(documentCountRating(found, expected)).toBe(rating);
  });

  it("is null when nothing was measured", () => {
    expect(documentCountRating(0, 0)).toBeNull();
  });
});

describe("the aspect model", () => {
  const aspects = ASPECT_MODEL.flatMap((entry) => entry.aspects);

  it("has unique kebab-case aspect ids", () => {
    const ids = aspects.map((aspect) => aspect.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => /^[a-z]+(-[a-z0-9]+)*$/.test(id))).toBe(true);
  });

  it("rates every category of CATEGORY_ORDER", () => {
    expect(ASPECT_MODEL.map((entry) => resolveCategory(entry.category)).sort()).toEqual([...CATEGORY_ORDER].sort());
  });

  it("maps Maintainability onto the category of this base", () => {
    const categories: readonly string[] = CATEGORY_ORDER;
    expect(resolveCategory("Maintainability")).toBe(
      categories.includes("Maintainability") ? "Maintainability" : "Software Quality"
    );
    expect(resolveCategory("Unknown")).toBeUndefined();
  });
});

describe("computeRatings", () => {
  it("lists every category and every aspect, unrated when nothing counts", () => {
    const ratings = computeRatings([], config());

    expect(Object.keys(ratings.categoryRatings)).toEqual(CATEGORY_ORDER);
    expect(Object.values(ratings.categoryRatings).every((rating) => rating === null)).toBe(true);
    expect(Object.keys(ratings.aspectRatings).sort()).toEqual(
      ASPECT_MODEL.flatMap((entry) => entry.aspects.map((aspect) => aspect.id)).sort()
    );
    expect(Object.values(ratings.aspectRatings).every((aspect) => aspect.rating === null)).toBe(true);
    expect(ratings.rating).toBeNull();
  });

  describe("aspects a check rates itself", () => {
    it("takes the maintainability sub-characteristics", () => {
      const ratings = computeRatings(
        [result("maintainability", "warn", { rating: 2.9, aspectRatings: SUBCHARACTERISTICS })],
        config()
      );

      expect(ratings.aspectRatings.analysability).toEqual({ rating: 2.7 });
      expect(ratings.aspectRatings.testability).toEqual({ rating: 4 });
      expect(ratings.aspectRatings.modularity).toEqual({ rating: null });
      // (2.68 + 3 + 4 + 2) / 4 = 2.92; modularity and testing are unrated
      expect(ratings.categoryRatings[MAINTAINABILITY]).toBe(2.9);
    });

    it("is null when the maintainability check did not run or rate", () => {
      expect(computeRatings([], config()).aspectRatings.analysability.rating).toBeNull();
      expect(
        computeRatings([result("maintainability", "warn")], config()).aspectRatings.analysability.rating
      ).toBeNull();
      expect(
        computeRatings([result("maintainability", "info", { aspectRatings: SUBCHARACTERISTICS })], config())
          .aspectRatings.analysability.rating
      ).toBeNull();
    });

    it("is null when the check does not count", () => {
      const results = [result("maintainability", "warn", { aspectRatings: SUBCHARACTERISTICS })];

      expect(
        computeRatings(results, config({ maintainability: { weight: 0, requirementLevel: "recommended" } }))
          .aspectRatings.analysability.rating
      ).toBeNull();
      expect(
        computeRatings(results, config({ maintainability: { weight: 1, requirementLevel: "informative" } }))
          .aspectRatings.analysability.rating
      ).toBeNull();
    });

    it("ignores an aspect rating outside 0.5 to 5.5", () => {
      const ratings = computeRatings(
        [result("maintainability", "warn", { aspectRatings: { analysability: 7 } })],
        config()
      );

      expect(ratings.aspectRatings.analysability.rating).toBeNull();
    });

    it("maps the Open Source Health properties onto the dependency aspects", () => {
      const ratings = computeRatings(
        [
          result("opensourcehealth", "warn", {
            aspectRatings: { vulnerabilities: 2, freshness: 3.5, activity: 4, licence: 5, management: 1 },
          }),
        ],
        config()
      );

      expect(ratings.aspectRatings.vulnerabilities.rating).toBe(2);
      expect(ratings.aspectRatings["dependency-freshness"].rating).toBe(3.5);
      expect(ratings.aspectRatings["dependency-activity"].rating).toBe(4);
      expect(ratings.aspectRatings["dependency-licences"].rating).toBe(5);
      expect(ratings.aspectRatings["dependency-management"].rating).toBe(1);
      expect(ratings.categoryRatings[SECURITY]).toBe(3.1);
    });
  });

  describe("aspects rated from criteria", () => {
    it("takes the weighted mean of the criterion ratings", () => {
      const ratings = computeRatings(
        [result("tests", "pass"), result("coverage", "fail")],
        config({ tests: mandatory, coverage: { weight: 0.5, requirementLevel: "mandatory" } })
      );

      // (5.5 * 1 + 0.5 * 0.5) / 1.5 = 3.83
      expect(ratings.aspectRatings.testing).toEqual({ rating: 3.8 });
    });

    it("uses the test code ratio when present and the rest when absent", () => {
      const withRatio = computeRatings(
        [result("tests", "pass"), result("coverage", "fail"), result("testcoderatio", "pass", { rating: 3 })],
        config()
      );
      const withoutRatio = computeRatings([result("tests", "pass"), result("coverage", "fail")], config());

      expect(withRatio.aspectRatings.testing.rating).toBe(3);
      expect(withoutRatio.aspectRatings.testing.rating).toBe(3);
    });

    it("leaves out informative criteria, weight 0 and results that were not measured", () => {
      const ratings = computeRatings(
        [
          result("license", "pass"),
          result("eupllicense", "fail", { requirementLevel: "informative" }),
          result("licenceconsistency", "fail"),
          result("spdxheaders", "info"),
        ],
        config({ license: mandatory, licenceconsistency: { weight: 0, requirementLevel: "mandatory" } })
      );

      expect(ratings.aspectRatings.licensing.rating).toBe(5.5);
    });

    it("leaves out criteria the config makes informative", () => {
      const ratings = computeRatings(
        [result("license", "pass"), result("eupllicense", "fail")],
        config({ license: mandatory, eupllicense: { weight: 1, requirementLevel: "informative" } })
      );

      expect(ratings.aspectRatings.licensing.rating).toBe(5.5);
    });

    it("counts a criterion missing from the config with weight 1", () => {
      const ratings = computeRatings([result("license", "pass"), result("eupllicense", "fail")], config());

      expect(ratings.aspectRatings.licensing.rating).toBe(3);
    });

    it("rates a passing and a failing criterion at the ends of the scale", () => {
      expect(computeRatings([result("license", "pass")], config()).aspectRatings.licensing.rating).toBe(5.5);
      expect(computeRatings([result("license", "fail")], config()).aspectRatings.licensing.rating).toBe(0.5);
    });

    it("is null when none of its criteria count", () => {
      const ratings = computeRatings([result("secretscanning", "info")], config());

      expect(ratings.aspectRatings.secrets.rating).toBeNull();
    });

    it("counts a criterion where the model places it", () => {
      const ratings = computeRatings([result("sbom", "fail")], config());

      expect(ratings.aspectRatings["supply-chain"].rating).toBe(0.5);
      expect(ratings.categoryRatings[SECURITY]).toBe(0.5);
      expect(ratings.categoryRatings[MAINTAINABILITY]).toBeNull();
    });

    it("ignores criteria the model does not place", () => {
      const ratings = computeRatings([result("complexity", "fail"), result("unknown-check", "fail")], config());

      expect(ratings.rating).toBeNull();
    });
  });

  describe("document-count aspects", () => {
    it("rates the share of passing documents and reports the count", () => {
      const ratings = computeRatings(
        [
          result("supportfile", "pass"),
          result("governancefile", "pass"),
          result("dco", "pass"),
          result("bestpracticesbadge", "warn"),
        ],
        config()
      );

      expect(ratings.aspectRatings["launch-checklist"]).toEqual({ rating: 3, found: 3, expected: 4 });
    });

    it("counts only the inputs that were measured and count", () => {
      const ratings = computeRatings(
        [
          result("supportfile", "pass"),
          result("governancefile", "info"),
          result("dco", "fail", { requirementLevel: "informative" }),
          result("bestpracticesbadge", "fail"),
        ],
        config({ bestpracticesbadge: { weight: 0, requirementLevel: "recommended" } })
      );

      expect(ratings.aspectRatings["launch-checklist"]).toEqual({ rating: 5.5, found: 1, expected: 1 });
    });

    it("rates containerisation by its documents", () => {
      const ratings = computeRatings(
        [result("docker", "pass"), result("dockerimage", "fail"), result("helmchart", "pass")],
        config()
      );

      // 2 of 3 = 67%
      expect(ratings.aspectRatings.containerisation).toEqual({ rating: 3, found: 2, expected: 3 });
      expect(ratings.categoryRatings[DEPLOYMENT]).toBe(3);
    });

    it("is null with nothing measured", () => {
      expect(computeRatings([], config()).aspectRatings.containerisation).toEqual({
        rating: null,
        found: 0,
        expected: 0,
      });
    });
  });

  describe("categories", () => {
    it("take the plain mean of their rated aspects", () => {
      const ratings = computeRatings(
        [
          result("license", "pass"),
          result("eupllicense", "fail"),
          result("spdxheaders", "fail"),
          result("copyrightowner", "pass"),
        ],
        config()
      );

      // Licensing (5.5 + 0.5 + 0.5) / 3 = 2.17, ownership 5.5; (2.17 + 5.5) / 2 = 3.83
      expect(ratings.aspectRatings.licensing.rating).toBe(2.2);
      expect(ratings.categoryRatings[GOVERNANCE]).toBe(3.8);
    });

    it("show layering without counting it", () => {
      const ratings = computeRatings([result("openapi", "pass"), result("fivelayer", "fail")], config());

      expect(ratings.aspectRatings.layering.rating).toBe(0.5);
      expect(ratings.categoryRatings[ARCHITECTURE]).toBe(5.5);
    });

    it("never rate usage and ecosystem, whatever the usage check reports", () => {
      const ratings = computeRatings(
        [
          result("license", "pass"),
          result("usage", "pass", { requirementLevel: "recommended", rating: 5.5, starRating: 5 }),
        ],
        config({ usage: { weight: 1, requirementLevel: "recommended" } })
      );

      expect(ratings.aspectRatings["usage-and-ecosystem"]).toEqual({ rating: null });
      expect(ratings.categoryRatings[GOVERNANCE]).toBe(5.5);
    });

    it("are null when only aspects with weight 0 are rated", () => {
      const ratings = computeRatings([result("fivelayer", "pass")], config());

      expect(ratings.aspectRatings.layering.rating).toBe(5.5);
      expect(ratings.categoryRatings[ARCHITECTURE]).toBeNull();
      expect(ratings.rating).toBeNull();
    });

    it("are left out when the model names a category this base does not have", () => {
      const model: CategoryAspects[] = [
        { category: "Usability", aspects: [{ id: "help", title: "Help", source: { type: "criteria", checkIds: ["license"] } }] },
      ];
      const ratings = computeRatings([result("license", "pass")], config(), model);

      expect(ratings.aspectRatings.help).toBeUndefined();
      expect(ratings.rating).toBeNull();
    });
  });

  describe("the overall rating", () => {
    const results = [result("license", "pass"), result("owaspsecurecoding", "fail")];

    it("is the weighted mean of the categories", () => {
      const ratings = computeRatings(results, config({}, { ...onlyCategories(), [GOVERNANCE]: 0.75, [SECURITY]: 0.25 }));

      // (5.5 * 0.75 + 0.5 * 0.25) / 1 = 4.25
      expect(ratings.rating).toBe(4.3);
    });

    it("falls back to the default category weights", () => {
      const ratings = computeRatings(results, config());

      const governance = CATEGORY_WEIGHTS[GOVERNANCE as keyof typeof CATEGORY_WEIGHTS];
      const security = CATEGORY_WEIGHTS[SECURITY as keyof typeof CATEGORY_WEIGHTS];
      expect(ratings.rating).toBe(roundRating((5.5 * governance + 0.5 * security) / (governance + security)));
    });

    it("leaves out categories with weight 0", () => {
      const ratings = computeRatings(results, config({}, onlyCategories(SECURITY)));

      expect(ratings.categoryRatings[GOVERNANCE]).toBe(5.5);
      expect(ratings.rating).toBe(0.5);
    });

    it("is null when every rated category has weight 0", () => {
      expect(computeRatings(results, config({}, onlyCategories())).rating).toBeNull();
    });

    it("is computed from the unrounded category ratings", () => {
      const ratings = computeRatings(
        [
          result("license", "pass"),
          result("eupllicense", "fail"),
          result("spdxheaders", "fail"),
          result("owaspsecurecoding", "warn", { rating: 2.33 }),
        ],
        config({}, onlyCategories(GOVERNANCE, SECURITY))
      );

      // Governance 2.1666..., Security 2.33; the mean 2.2483... rounds to 2.2,
      // where the rounded ratings (2.2 + 2.3) / 2 = 2.25 would round to 2.3.
      expect(ratings.categoryRatings[GOVERNANCE]).toBe(2.2);
      expect(ratings.categoryRatings[SECURITY]).toBe(2.3);
      expect(ratings.rating).toBe(2.2);
    });
  });
});

describe("the informative AI readiness category", () => {
  const informative: CriterionConfig = { weight: 0, requirementLevel: "informative" };
  const aiConfig = config({ agentinstructions: informative, specifications: informative, license: mandatory });

  it("is rated from its informative criteria", () => {
    const ratings = computeRatings(
      [
        result("agentinstructions", "pass", { rating: 5.5 }),
        result("specifications", "warn", { rating: 3 }),
        result("architecturedecisions", "fail", { rating: 0.5 }),
      ],
      aiConfig
    );

    expect(ratings.aspectRatings["agent-instructions"]).toEqual({ rating: 5.5 });
    expect(ratings.aspectRatings["specifications-and-decisions"]).toEqual({ rating: 1.8 });
    // (5.5 + 1.75) / 2 = 3.625
    expect(ratings.categoryRatings["AI readiness"]).toBe(3.6);
    expect(ratings.rating).toBeNull();
  });

  it("never counts in the overall rating, also with a category weight set", () => {
    const results = [result("license", "pass"), result("agentinstructions", "fail", { rating: 0.5 })];
    const ratings = computeRatings(results, config(aiConfig.criterionConfigByCheckId, { "AI readiness": 1, Governance: 1 }));

    expect(ratings.categoryRatings["AI readiness"]).toBe(0.5);
    expect(ratings.categoryRatings[GOVERNANCE]).toBe(5.5);
    expect(ratings.rating).toBe(5.5);
    expect(computeEndorsement(results, ratings.rating, aiConfig).reasons).not.toContain(
      expect.stringContaining("Agent instructions")
    );
  });
});

describe("the size aspect", () => {
  it("is never rated and does not change the Maintainability rating", () => {
    const results = [
      result("maintainability", "warn", { aspectRatings: SUBCHARACTERISTICS }),
      result("size", "info"),
    ];
    const withSize = computeRatings(results, config({ maintainability: mandatory, size: { weight: 1, requirementLevel: "mandatory" } }));
    const withoutSize = computeRatings(results.slice(0, 1), config({ maintainability: mandatory }));

    expect(withSize.aspectRatings.size).toEqual({ rating: null });
    expect(withSize.categoryRatings[MAINTAINABILITY]).toBe(withoutSize.categoryRatings[MAINTAINABILITY]);
  });
});

describe("computeEndorsement", () => {
  const maintainable = result("maintainability", "pass", { rating: 4.4, starRating: 4 });

  it("passes without failing mandatory criteria and a rating of exactly 4", () => {
    expect(computeEndorsement([result("license", "pass", { requirementLevel: "mandatory" }), maintainable], 4, config())).toEqual({
      passed: true,
      reasons: [],
    });
  });

  it("does not pass when a mandatory criterion fails", () => {
    const endorsement = computeEndorsement(
      [
        result("license", "fail", { requirementLevel: "mandatory", title: "Open source licence" }),
        result("changelog", "fail", { requirementLevel: "recommended", title: "Changelog" }),
        result("publiccode", "fail", { title: "publiccode.yml" }),
        maintainable,
      ],
      4,
      config({ publiccode: mandatory })
    );

    expect(endorsement).toEqual({
      passed: false,
      reasons: [
        "Mandatory criterion fails: Open source licence",
        "Mandatory criterion fails: publiccode.yml",
        "publiccode.yml developmentStatus is not declared; Suitable needs stable",
        "publiccode.yml usedBy names no organisation; Suitable needs at least 2",
      ],
    });
  });

  it("does not pass with a rating below 4", () => {
    expect(computeEndorsement([maintainable], 3.99, config())).toEqual({ passed: false, reasons: ["Overall rating below 4"] });
  });

  it("does not pass with a rating of 2.5, the old threshold", () => {
    expect(computeEndorsement([maintainable], 2.5, config())).toEqual({ passed: false, reasons: ["Overall rating below 4"] });
  });

  it("does not pass without a rating", () => {
    expect(computeEndorsement([maintainable], null, config())).toEqual({ passed: false, reasons: ["No overall rating"] });
  });

  it("lists every reason", () => {
    const endorsement = computeEndorsement([result("tests", "fail", { requirementLevel: "mandatory" }), maintainable], 1.2, config());

    expect(endorsement.reasons).toEqual(["Mandatory criterion fails: tests", "Overall rating below 4"]);
  });

  it("is suitable when the component has a valid maintenance contract", () => {
    expect(computeEndorsement([result("maintenance", "pass"), maintainable], 4, config())).toEqual({ passed: true, reasons: [] });
  });

  it("is not yet suitable without a valid maintenance contract, and gives the criterion's reason", () => {
    const message = "No valid maintenance contract: Maykin has no end date (until).";

    expect(computeEndorsement([result("maintenance", "fail", { message }), maintainable], 4, config())).toEqual({
      passed: false,
      reasons: [message],
    });
  });

  it("falls back to a general reason for a failing maintenance criterion without a message", () => {
    expect(computeEndorsement([result("maintenance", "fail"), maintainable], 4, config()).reasons).toEqual([
      "No valid maintenance contract",
    ]);
  });

  it("is not yet suitable when the maintenance contract could not be checked", () => {
    expect(computeEndorsement([result("maintenance", "warn"), maintainable], 4, config())).toEqual({
      passed: false,
      reasons: ["Maintenance contract not checked"],
    });
  });

  it("names a mandatory maintenance criterion that fails once", () => {
    const endorsement = computeEndorsement(
      [result("maintenance", "fail", { title: "Maintenance contract" }), maintainable],
      4,
      config({ maintenance: mandatory })
    );

    expect(endorsement.reasons).toEqual(["Mandatory criterion fails: Maintenance contract"]);
  });

  it("does not judge maintenance for a scan made before the criterion existed", () => {
    expect(computeEndorsement([result("license", "pass"), maintainable], 4, config()).passed).toBe(true);
  });

  it("passes with a mandatory criterion that warns", () => {
    expect(computeEndorsement([result("tests", "warn", { requirementLevel: "mandatory" }), maintainable], 4, config()).passed).toBe(true);
  });

  it("passes at a maintainability of exactly 3.5, where 4 stars start", () => {
    expect(PASSING_MAINTAINABILITY_RATING).toBe(3.5);
    expect(ratingToStars(PASSING_MAINTAINABILITY_RATING)).toBe(PASSING_MAINTAINABILITY_STARS);
    expect(computeEndorsement([result("maintainability", "pass", { rating: 3.5 })], 4, config())).toEqual({
      passed: true,
      reasons: [],
    });
  });

  it("does not pass at a maintainability of 3.49, and gives the measured value", () => {
    expect(ratingToStars(3.49)).toBe(3);
    expect(computeEndorsement([result("maintainability", "warn", { rating: 3.49 })], 4, config())).toEqual({
      passed: false,
      reasons: ["Maintainability below 4 stars (3.49)"],
    });
  });

  it("does not pass when the scan has no maintainability result", () => {
    expect(computeEndorsement([result("license", "pass")], 4, config())).toEqual({
      passed: false,
      reasons: ["Maintainability not measured"],
    });
  });

  it("does not pass when the maintainability could not be rated", () => {
    for (const unrated of [
      result("maintainability", "warn", { message: "No source files in a supported language" }),
      result("maintainability", "info"),
      result("maintainability", "warn", { rating: Number.NaN }),
    ]) {
      expect(computeEndorsement([unrated], 4, config()).reasons).toEqual(["Maintainability not measured"]);
    }
  });

  it("uses the maintainability stars of a stored result without a continuous rating", () => {
    expect(computeEndorsement([result("maintainability", "pass", { starRating: 4 })], 4, config()).passed).toBe(true);
    expect(computeEndorsement([result("maintainability", "warn", { starRating: 3 })], 4, config()).reasons).toEqual([
      "Maintainability below 4 stars (3.00)",
    ]);
  });

  it("lists a low maintainability together with the other reasons", () => {
    const endorsement = computeEndorsement(
      [
        result("license", "fail", { requirementLevel: "mandatory", title: "Open source licence" }),
        result("maintenance", "fail", { message: "No publiccode.yml was found, so there is no maintenance contract." }),
        result("maintainability", "fail", { rating: 2.68 }),
      ],
      2.1,
      config()
    );

    expect(endorsement).toEqual({
      passed: false,
      reasons: [
        "Mandatory criterion fails: Open source licence",
        "Overall rating below 4",
        "No publiccode.yml was found, so there is no maintenance contract.",
        "Maintainability below 4 stars (2.68)",
      ],
    });
  });
});

describe("roundRating", () => {
  it.each([
    [3.45, 3.5],
    [3.44, 3.4],
    [2.05, 2.1],
    [5.5, 5.5],
  ])("rounds %s to %s", (value, rounded) => {
    expect(roundRating(value)).toBe(rounded);
  });
});

describe("formatRating", () => {
  it("shows the stars and the number", () => {
    expect(formatRating(3.4)).toBe("★★★☆☆ 3.4");
    expect(formatRating(3.5)).toBe("★★★★☆ 3.5");
    expect(formatRating(5)).toBe("★★★★★ 5.0");
  });
});

describe("ratingsForStoredAnalysis", () => {
  const stored = {
    rating: 3.4,
    categoryRatings: { [GOVERNANCE]: 4.2, [SECURITY]: null },
    aspectRatings: { licensing: { rating: 4.2 }, "community-documents": { rating: 4, found: 4, expected: 5 } },
    endorsement: { passed: true, reasons: [] },
    results: [],
  };

  it("uses the stored ratings when present", () => {
    expect(hasStoredRatings(stored)).toBe(true);
    expect(ratingsForStoredAnalysis(stored, config())).toEqual({
      rating: 3.4,
      categoryRatings: { [GOVERNANCE]: 4.2, [SECURITY]: null },
      aspectRatings: { licensing: { rating: 4.2 }, "community-documents": { rating: 4, found: 4, expected: 5 } },
      endorsement: { passed: true, reasons: [] },
    });
  });

  it("gives an older analysis the reason its stored Maintained result gave", () => {
    const message = "publiccode.yml declares maintenance.type internal: there is no maintenance contract.";
    const older = { results: [{ id: "maintenance", title: "Maintained", status: "fail", message }] };

    expect(ratingsForStoredAnalysis(older, config()).endorsement.reasons).toContain(message);
  });

  it("leaves a stored criterion that does not apply out of the recomputed ratings", () => {
    const older = {
      results: [
        { id: "license", status: "pass" },
        { id: "artifacthub", title: "Helm chart on Artifact Hub, images scanned", status: "fail", notApplicable: true },
      ],
    };

    const ratings = ratingsForStoredAnalysis(older, config({ artifacthub: mandatory }));
    expect(ratings.aspectRatings["container-images"]).toEqual({ rating: null });
    expect(ratings.categoryRatings[SECURITY]).toBeNull();
    expect(ratings.endorsement.reasons).not.toContain("Mandatory criterion fails: Helm chart on Artifact Hub, images scanned");
  });

  it("keeps a stored null rating", () => {
    const unrated = { ...stored, rating: null, endorsement: { passed: false, reasons: ["No overall rating"] } };

    expect(hasStoredRatings(unrated)).toBe(true);
    expect(ratingsForStoredAnalysis(unrated, config()).rating).toBeNull();
  });

  it("recomputes when part of the ratings is missing", () => {
    expect(hasStoredRatings({ rating: 3.4, categoryRatings: {} })).toBe(false);
  });

  it("computes the ratings of an older analysis from its stored results", () => {
    const older = {
      results: [
        { id: "license", title: "Open source licence", status: "fail", requirementLevel: "mandatory", starRating: 1 },
        { id: "owaspsecurecoding", status: "pass" },
        { id: "maintainability", status: "warn", rating: 2.9, aspectRatings: { analysability: 2.6, modularity: "x" } },
        { id: "eupllicense", status: "pass", requirementLevel: "informative" },
        "not a result",
        { status: "fail" },
      ],
    };

    expect(hasStoredRatings(older)).toBe(false);
    const ratings = ratingsForStoredAnalysis(older, config());
    expect(ratings.categoryRatings[GOVERNANCE]).toBe(1);
    expect(ratings.categoryRatings[SECURITY]).toBe(5.5);
    expect(ratings.aspectRatings.analysability.rating).toBe(2.6);
    expect(ratings.aspectRatings.modularity.rating).toBeNull();
    expect(ratings.endorsement.reasons).toContain("Mandatory criterion fails: Open source licence");
  });

  it("is unrated without stored ratings or results", () => {
    const ratings = ratingsForStoredAnalysis({ results: "corrupt" }, config());

    expect(ratings.rating).toBeNull();
    expect(ratings.endorsement.passed).toBe(false);
  });
});

describe("the transition period of a mandatory criterion", () => {
  const maintainable = result("maintainability", "pass", { rating: 4.4, starRating: 4 });
  const versions: CriterionVersions = {
    license: { introducedIn: "2026.1", mandatoryFrom: "2027-03-01" },
    maintenance: { introducedIn: "2026.1", mandatoryFrom: "2027-03-01" },
  };
  const before = new Date("2027-02-28T12:00:00Z");
  const after = new Date("2027-03-01T00:00:00Z");

  function failingLicence(now: Date): RatingInput {
    return withTransition(
      { ...result("license", "fail", { title: "Open source licence" }), requirementLevel: "mandatory" as const },
      now,
      versions
    );
  }

  it("does not block the verdict before the date", () => {
    expect(computeEndorsement([failingLicence(before), maintainable], 4, config())).toEqual({ passed: true, reasons: [] });
  });

  it("fails the verdict from the date on", () => {
    expect(computeEndorsement([failingLicence(after), maintainable], 4, config())).toEqual({
      passed: false,
      reasons: ["Mandatory criterion fails: Open source licence"],
    });
  });

  it("does not require a maintenance contract before the maintenance criterion's date", () => {
    const maintenance = (now: Date) =>
      withTransition(
        { ...result("maintenance", "fail", { message: "No valid maintenance contract" }), requirementLevel: "mandatory" as const },
        now,
        versions
      );

    expect(computeEndorsement([maintenance(before), maintainable], 4, config())).toEqual({ passed: true, reasons: [] });
    expect(computeEndorsement([maintenance(after), maintainable], 4, config())).toEqual({
      passed: false,
      reasons: ["Mandatory criterion fails: maintenance"],
    });
  });

  it("keeps the transition of a stored analysis that is recomputed from its results", () => {
    const reasons = (now: Date) =>
      ratingsForStoredAnalysis({ results: [failingLicence(now), maintainable] }, config()).endorsement.reasons;

    expect(reasons(before)).not.toContain("Mandatory criterion fails: Open source licence");
    expect(reasons(after)).toContain("Mandatory criterion fails: Open source licence");
  });
});

describe("storedCategoryRatings", () => {
  it("reads a rating stored under an earlier category name under the current name", () => {
    expect(storedCategoryRatings({ Maintainability: 2.2, Security: 2.6, Governance: "x" })).toEqual({
      "Software Quality": 2.2,
      Security: 2.6,
      Governance: null,
    });
  });

  it("gives an empty map for something that is not a rating map", () => {
    expect(storedCategoryRatings(null)).toEqual({});
  });
});

describe("Suitable needs a stable publiccode.yml and enough users", () => {
  const noConfig: RatingConfig = { criterionConfigByCheckId: {} };
  const maintainable: RatingInput = { id: "maintainability", status: "pass", rating: 4.4 };
  function verdict(publiccode: RatingInput["publiccode"]) {
    return computeEndorsement([maintainable, { id: "publiccode", status: "pass", publiccode }], 4, noConfig);
  }

  it("asks at least 2 organisations from checklist 2027.1", () => {
    expect(MIN_USERS_FOR_SUITABLE).toBe(2);
    expect(minUsersForSuitable()).toBe(2);
  });

  it("passes a stable component with 2 organisations under usedBy, whatever the case of the status", () => {
    expect(verdict({ developmentStatus: "stable", usedBy: ["Utrecht", "Tilburg"] })).toEqual({ passed: true, reasons: [] });
    expect(verdict({ developmentStatus: "Stable", usedBy: ["Utrecht", "Tilburg", "Delft"] }).passed).toBe(true);
  });

  it.each(["beta", "development", "concept"])("does not pass a %s component", (status) => {
    expect(verdict({ developmentStatus: status, usedBy: ["Utrecht", "Tilburg"] })).toEqual({
      passed: false,
      reasons: [`publiccode.yml developmentStatus is ${status}; Suitable needs stable`],
    });
  });

  it.each([
    [[], "no organisation"],
    [["Utrecht"], "1 organisation"],
    [["Utrecht", " utrecht "], "1 organisation"],
  ])("does not pass with usedBy %j", (usedBy, named) => {
    expect(verdict({ developmentStatus: "stable", usedBy })).toEqual({
      passed: false,
      reasons: [`publiccode.yml usedBy names ${named}; Suitable needs at least 2`],
    });
  });

  it("gives both reasons without a publiccode.yml", () => {
    expect(computeEndorsement([maintainable, { id: "publiccode", status: "fail" }], 4, noConfig).reasons).toEqual([
      "publiccode.yml developmentStatus is not declared; Suitable needs stable",
      "publiccode.yml usedBy names no organisation; Suitable needs at least 2",
    ]);
  });

  it("does not judge a scan without the publiccode criterion on publiccode.yml", () => {
    expect(computeEndorsement([maintainable], 4, noConfig)).toEqual({ passed: true, reasons: [] });
    expect(adoptionFactsOf([maintainable])).toEqual({});
  });
});

describe("withAdoptionConditions", () => {
  it("judges an old stored Suitable verdict again", () => {
    expect(withAdoptionConditions({ passed: true, reasons: [] }, { developmentStatus: "beta", declaredUserCount: 1 })).toEqual({
      passed: false,
      reasons: [
        "publiccode.yml developmentStatus is beta; Suitable needs stable",
        "publiccode.yml usedBy names 1 organisation; Suitable needs at least 2",
      ],
    });
  });

  it("keeps the other reasons and does not repeat its own", () => {
    const stored = {
      passed: false,
      reasons: ["Overall rating below 2.5", "publiccode.yml usedBy names 1 organisation; Suitable needs at least 2"],
    };
    expect(withAdoptionConditions(stored, { developmentStatus: "stable", declaredUserCount: 1 })).toEqual(stored);
    expect(withAdoptionConditions(stored, { developmentStatus: "stable", declaredUserCount: 2 })).toEqual({
      passed: false,
      reasons: ["Overall rating below 2.5"],
    });
  });

  it("passes a verdict that failed only on the conditions once they are met", () => {
    const stored = { passed: false, reasons: ["publiccode.yml developmentStatus is beta; Suitable needs stable"] };
    expect(withAdoptionConditions(stored, { developmentStatus: "stable", declaredUserCount: 2 })).toEqual({
      passed: true,
      reasons: [],
    });
  });

  it("shows the stored verdict when the facts were not recorded", () => {
    const stored = { passed: true, reasons: [] };
    expect(withAdoptionConditions(stored, {})).toBe(stored);
    expect(withAdoptionConditions(stored, { declaredUserCount: null })).toBe(stored);
  });
});

describe("ratingsForStoredAnalysis with an old Suitable verdict", () => {
  const old = {
    rating: 4.2,
    categoryRatings: { [GOVERNANCE]: 4.2 },
    aspectRatings: { licensing: { rating: 4.2 } },
    endorsement: { passed: true, reasons: [] },
  };

  it("recomputes it from the stored publiccode result", () => {
    const analysis = {
      ...old,
      results: [{ id: "publiccode", status: "pass", publiccode: { developmentStatus: "stable", usedBy: ["Utrecht"] } }],
    };
    expect(ratingsForStoredAnalysis(analysis, config()).endorsement).toEqual({
      passed: false,
      reasons: ["publiccode.yml usedBy names 1 organisation; Suitable needs at least 2"],
    });
  });

  it("recomputes it from the stored developmentStatus and number of users when the results are not stored", () => {
    const analysis = { ...old, results: [], developmentStatus: "beta", declaredUserCount: 3 };
    expect(ratingsForStoredAnalysis(analysis, config()).endorsement).toEqual({
      passed: false,
      reasons: ["publiccode.yml developmentStatus is beta; Suitable needs stable"],
    });
  });

  it("keeps it when nothing about publiccode.yml was stored", () => {
    expect(ratingsForStoredAnalysis({ ...old, results: [] }, config()).endorsement).toEqual({ passed: true, reasons: [] });
  });
});

describe("the users threshold before and after checklist 2027.1", () => {
  const noConfig: RatingConfig = { criterionConfigByCheckId: {} };
  const maintainable: RatingInput = { id: "maintainability", status: "pass", rating: 4.4 };
  const before = new Date("2027-05-18T23:59:59Z");
  const after = new Date("2027-05-19T00:00:00Z");
  function verdict(usedBy: string[], now: Date) {
    return computeEndorsement(
      [maintainable, { id: "publiccode", status: "pass", publiccode: { developmentStatus: "stable", usedBy } }],
      4,
      noConfig,
      now
    );
  }

  it("takes the date from the usage criterion's stricter threshold", () => {
    expect(USERS_THRESHOLD_FROM).toMatchObject({ version: "2027.1", date: "2027-05-19" });
    expect(MIN_USERS_FOR_SUITABLE_ALV).toBe(1);
    expect(minUsersForSuitable(before)).toBe(1);
    expect(minUsersForSuitable(after)).toBe(2);
  });

  it("does not pass with no organisation, before and after", () => {
    expect(verdict([], before)).toEqual({
      passed: false,
      reasons: ["publiccode.yml usedBy names no organisation; Suitable needs at least 1 (2 from checklist 2027.1)"],
    });
    expect(verdict([], after)).toEqual({
      passed: false,
      reasons: ["publiccode.yml usedBy names no organisation; Suitable needs at least 2"],
    });
  });

  it("passes with 1 organisation before the date, with a note, and not from the date", () => {
    expect(verdict(["Utrecht"], before)).toEqual({ passed: true, reasons: [], notes: [USERS_THRESHOLD_NOTE] });
    expect(USERS_THRESHOLD_NOTE).toBe("From checklist 2027.1 Suitable needs 2 organisations under usedBy (our proposal)");
    expect(verdict(["Utrecht"], after)).toEqual({
      passed: false,
      reasons: ["publiccode.yml usedBy names 1 organisation; Suitable needs at least 2"],
    });
  });

  it("passes with 2 organisations before and after, without a note", () => {
    expect(verdict(["Utrecht", "Tilburg"], before)).toEqual({ passed: true, reasons: [] });
    expect(verdict(["Utrecht", "Tilburg"], after)).toEqual({ passed: true, reasons: [] });
  });

  it("judges a stored verdict again with the rule of the day it is shown", () => {
    const stored = { passed: true, reasons: [] };
    expect(withAdoptionConditions(stored, { developmentStatus: "stable", declaredUserCount: 1 }, before)).toEqual({
      passed: true,
      reasons: [],
      notes: [USERS_THRESHOLD_NOTE],
    });
    expect(withAdoptionConditions(stored, { developmentStatus: "stable", declaredUserCount: 1 }, after)).toEqual({
      passed: false,
      reasons: ["publiccode.yml usedBy names 1 organisation; Suitable needs at least 2"],
    });
    expect(withAdoptionConditions(stored, { developmentStatus: "stable", declaredUserCount: 0 }, before)).toEqual({
      passed: false,
      reasons: ["publiccode.yml usedBy names no organisation; Suitable needs at least 1 (2 from checklist 2027.1)"],
    });
    expect(withAdoptionConditions(stored, { developmentStatus: "stable", declaredUserCount: 2 }, after)).toEqual(stored);
  });

  it("passes a stored verdict that failed on 1 organisation while 1 is enough, and drops a stale note", () => {
    const failedOnUsers = {
      passed: false,
      reasons: ["publiccode.yml usedBy names 1 organisation; Suitable needs at least 2"],
    };
    expect(withAdoptionConditions(failedOnUsers, { developmentStatus: "stable", declaredUserCount: 1 }, before)).toEqual({
      passed: true,
      reasons: [],
      notes: [USERS_THRESHOLD_NOTE],
    });
    const noted = { passed: true, reasons: [], notes: [USERS_THRESHOLD_NOTE] };
    expect(withAdoptionConditions(noted, { developmentStatus: "stable", declaredUserCount: 2 }, before)).toEqual({
      passed: true,
      reasons: [],
    });
  });

  it("re-judges a stored analysis with the rule of the day", () => {
    const analysis = {
      rating: 4.2,
      categoryRatings: { [GOVERNANCE]: 4.2 },
      aspectRatings: { licensing: { rating: 4.2 } },
      endorsement: { passed: true, reasons: [] },
      results: [{ id: "publiccode", status: "pass", publiccode: { developmentStatus: "stable", usedBy: ["Utrecht"] } }],
    };
    vi.setSystemTime(before);
    expect(ratingsForStoredAnalysis(analysis, config()).endorsement).toEqual({
      passed: true,
      reasons: [],
      notes: [USERS_THRESHOLD_NOTE],
    });
    vi.setSystemTime(after);
    expect(ratingsForStoredAnalysis(analysis, config()).endorsement.passed).toBe(false);
  });
});
