import type { CheckStatus, RequirementLevel } from "../types";
import { getAdminScoring } from "@/lib/apiClient";
import type { ScoringConfigResponse } from "@/generated/openapi-client";
import { CATEGORY_WEIGHTS } from "../criteria";
import type { CriteriaCategory, CategoryWeights } from "../criteria";
import {
  DEFAULT_KPI_TARGETS,
  DEFAULT_SLA_TERMS,
  parseKpiTargets,
  parseSlaTerms,
  type KpiTarget,
  type SlaCategory,
  type SlaTerm,
} from "../maintenanceTerms";

export interface CriterionConfig {
  weight: number;
  requirementLevel: RequirementLevel;
}

interface ScoringConfigOverrides {
  criterionWeights?: Record<string, number>;
  criterionRequirementLevels?: Record<string, RequirementLevel>;
  categoryWeights?: Record<string, number>;
  complexityThreshold?: number;
  complexityMaxCcnThreshold?: number;
  spectralRulesetSource?: string;
  kpiTargets?: Record<string, KpiTarget>;
  slaTerms?: Record<SlaCategory, SlaTerm>;
}

export interface ScoringConfig {
  criterionConfigByCheckId: Record<string, CriterionConfig>;
  categoryWeights: CategoryWeights;
  statusScoreByStatus: Record<CheckStatus, number>;
  complexityThreshold: number;
  complexityMaxCcnThreshold: number;
  spectralRulesetSource: string;
  /** Proposed targets of the project health KPIs; informative */
  kpiTargets: Record<string, KpiTarget>;
  /** Proposed SLA terms for issues, in working days; informative */
  slaTerms: Record<SlaCategory, SlaTerm>;
}

export interface ActiveScoringConfig {
  id: string | null;
  config: ScoringConfig;
}

export const DEFAULT_STATUS_SCORE_BY_STATUS: Record<CheckStatus, number> = {
  pass: 1,
  warn: 0.5,
  info: 0.5,
  fail: 0,
};

export const DEFAULT_COMPLEXITY_THRESHOLD = 15;
export const DEFAULT_COMPLEXITY_MAX_CCN_THRESHOLD = 30;
export const DEFAULT_SPECTRAL_RULESET_SOURCE =
  "https://static.developer.overheid.nl/adr/ruleset.yaml";

export const DEFAULT_CRITERION_CONFIG_BY_CHECK_ID: Record<string, CriterionConfig> = {
  sourcecode: { weight: 1, requirementLevel: "mandatory" },
  openapi: { weight: 1, requirementLevel: "mandatory" },
  license: { weight: 1, requirementLevel: "mandatory" },
  eupllicense: { weight: 1, requirementLevel: "mandatory" },
  licenceconsistency: { weight: 1, requirementLevel: "recommended" },
  copyrightowner: { weight: 1, requirementLevel: "mandatory" },
  spdxheaders: { weight: 1, requirementLevel: "recommended" },
  publiccode: { weight: 1, requirementLevel: "mandatory" },
  docker: { weight: 1, requirementLevel: "mandatory" },
  dockerimage: { weight: 1, requirementLevel: "mandatory" },
  helmchart: { weight: 1, requirementLevel: "mandatory" },
  documentation: { weight: 1, requirementLevel: "mandatory" },
  docspublished: { weight: 1, requirementLevel: "recommended" },
  docsfreshness: { weight: 1, requirementLevel: "recommended" },
  docslanguage: { weight: 1, requirementLevel: "recommended" },
  changelog: { weight: 1, requirementLevel: "recommended" },
  tests: { weight: 1, requirementLevel: "mandatory" },
  cicd: { weight: 1, requirementLevel: "mandatory" },
  complexity: { weight: 0, requirementLevel: "informative" },
  maintainability: { weight: 1, requirementLevel: "recommended" },
  testcoderatio: { weight: 1, requirementLevel: "recommended" },
  opensourcehealth: { weight: 1, requirementLevel: "recommended" },
  duplication: { weight: 0, requirementLevel: "informative" },
  sonarqube: { weight: 0, requirementLevel: "informative" },
  coupling: { weight: 0, requirementLevel: "informative" },
  opentrack: { weight: 0, requirementLevel: "informative" },
  codemetrics: { weight: 0, requirementLevel: "informative" },
  usage: { weight: 0, requirementLevel: "informative" },
  projecthealth: { weight: 0, requirementLevel: "informative" },
  standards: { weight: 0, requirementLevel: "informative" },
  features: { weight: 0, requirementLevel: "informative" },
  size: { weight: 0, requirementLevel: "informative" },
  owaspsecurecoding: { weight: 1, requirementLevel: "mandatory" },
  adrvalidator: { weight: 1, requirementLevel: "mandatory" },
  contributing: { weight: 1, requirementLevel: "mandatory" },
  maintenance: { weight: 1, requirementLevel: "recommended" },
  codeofconduct: { weight: 1, requirementLevel: "mandatory" },
  security: { weight: 1, requirementLevel: "mandatory" },
  secretscanning: { weight: 1, requirementLevel: "recommended" },
  openssfscorecard: { weight: 1, requirementLevel: "recommended" },
  semver: { weight: 1, requirementLevel: "mandatory" },
  sbom: { weight: 1, requirementLevel: "mandatory" },
  artifacthub: { weight: 1, requirementLevel: "mandatory" },
  coverage: { weight: 1, requirementLevel: "mandatory" },
  fivelayer: { weight: 1, requirementLevel: "mandatory" },
  declarations: { weight: 0, requirementLevel: "informative" },
  agentinstructions: { weight: 0, requirementLevel: "informative" },
  specifications: { weight: 0, requirementLevel: "informative" },
  architecturedecisions: { weight: 0, requirementLevel: "informative" },
  devenvironment: { weight: 0, requirementLevel: "informative" },
  machineinterfaces: { weight: 0, requirementLevel: "informative" },
  agenttooling: { weight: 0, requirementLevel: "informative" },
  "sov-1": { weight: 1, requirementLevel: "recommended" },
  "sov-2": { weight: 1, requirementLevel: "recommended" },
  "sov-3": { weight: 1, requirementLevel: "recommended" },
  "sov-4": { weight: 1, requirementLevel: "recommended" },
  "sov-5": { weight: 1, requirementLevel: "recommended" },
  "sov-6": { weight: 1, requirementLevel: "recommended" },
  "sov-7": { weight: 1, requirementLevel: "recommended" },
  "sov-8": { weight: 1, requirementLevel: "recommended" },
  "sfpc-code-in-the-open": { weight: 1, requirementLevel: "recommended" },
  "sfpc-bundle-policy-and-source-code": { weight: 1, requirementLevel: "recommended" },
  "sfpc-make-the-codebase-reusable-and-portable": { weight: 1, requirementLevel: "recommended" },
  "sfpc-welcome-contributors": { weight: 1, requirementLevel: "recommended" },
  "sfpc-make-contributing-easy": { weight: 1, requirementLevel: "recommended" },
  "sfpc-maintain-version-control": { weight: 1, requirementLevel: "recommended" },
  "sfpc-require-review-of-contributions": { weight: 1, requirementLevel: "recommended" },
  "sfpc-document-codebase-objectives": { weight: 1, requirementLevel: "recommended" },
  "sfpc-document-the-code": { weight: 1, requirementLevel: "recommended" },
  "sfpc-use-plain-english": { weight: 1, requirementLevel: "recommended" },
  "sfpc-use-open-standards": { weight: 1, requirementLevel: "recommended" },
  "sfpc-use-continuous-integration": { weight: 1, requirementLevel: "recommended" },
  "sfpc-publish-with-an-open-license": { weight: 1, requirementLevel: "recommended" },
  "sfpc-make-the-codebase-findable": { weight: 1, requirementLevel: "recommended" },
  "sfpc-use-a-coherent-style": { weight: 1, requirementLevel: "recommended" },
  "sfpc-document-codebase-maturity": { weight: 1, requirementLevel: "recommended" },
  performance: { weight: 1, requirementLevel: "recommended" },
  readme: { weight: 1, requirementLevel: "recommended" },
  licensefile: { weight: 1, requirementLevel: "recommended" },
  publiccodefile: { weight: 1, requirementLevel: "recommended" },
  supportfile: { weight: 1, requirementLevel: "recommended" },
  governancefile: { weight: 1, requirementLevel: "recommended" },
  dco: { weight: 1, requirementLevel: "recommended" },
  bestpracticesbadge: { weight: 1, requirementLevel: "recommended" },
};

/**
 * Whether a criterion gives the same answer for the same commit.
 * `per-commit`: depends only on the code, the scan settings and the checker's
 * tools, so a scan of an unchanged commit may copy it from the previous analysis.
 * `per-run`: depends on the outside world (registries, advisories, releases,
 * dates, other repositories), so every scan measures it again.
 * A criterion without a class counts as per-run.
 */
export type CheckFreshness = "per-commit" | "per-run";

export const CRITERION_FRESHNESS_BY_CHECK_ID: Record<string, CheckFreshness> = {
  sourcecode: "per-commit",
  openapi: "per-commit",
  license: "per-commit",
  eupllicense: "per-commit",
  copyrightowner: "per-commit",
  publiccode: "per-commit",
  docker: "per-commit",
  helmchart: "per-commit",
  changelog: "per-commit",
  tests: "per-commit",
  cicd: "per-commit",
  complexity: "per-commit",
  maintainability: "per-commit",
  codemetrics: "per-commit",
  owaspsecurecoding: "per-commit",
  contributing: "per-commit",
  codeofconduct: "per-commit",
  security: "per-commit",
  sbom: "per-commit",
  fivelayer: "per-commit",
  // Criteria of other branches, classed here so a merge needs no second pass.
  licenceconsistency: "per-commit",
  spdxheaders: "per-commit",
  opentrack: "per-commit",
  testcoderatio: "per-commit",
  duplication: "per-commit",
  sonarqube: "per-run",
  // Declared answers expire by date.
  declarations: "per-run",
  coupling: "per-commit",
  size: "per-commit",
  standards: "per-commit",
  // Evidence links and declarations can change without a commit.
  features: "per-run",
  secretscanning: "per-commit",
  // AI readiness reads the tree and a few root files of the scanned commit.
  agentinstructions: "per-commit",
  specifications: "per-commit",
  architecturedecisions: "per-commit",
  devenvironment: "per-commit",
  machineinterfaces: "per-commit",
  agenttooling: "per-commit",
  // Known vulnerabilities (OSV), freshness and activity of the locked dependencies.
  opensourcehealth: "per-run",
  openssfscorecard: "per-run",
  // CHAOSS metrics and SLA response and fix times.
  projecthealth: "per-run",
  // The Artifact Hub listing and its Trivy report.
  artifacthub: "per-run",
  // Whether the image is still in its registry.
  dockerimage: "per-run",
  // Downloads, installs and declared users change without a commit.
  usage: "per-run",
  // The contract's `until` date is compared with today.
  maintenance: "per-run",
  // Reads coverage badges from codecov, coveralls or shields.
  coverage: "per-run",
  // The NL API Design Rules ruleset is fetched from a URL that can change.
  adrvalidator: "per-run",
  // The version comes from the release and tag resolution.
  semver: "per-run",
  // Derived on every scan from the documentation signals, the declarations and a check of the site and links;
  // the signals, history included, are reused for an unchanged commit.
  documentation: "per-run",
  docspublished: "per-run",
  docsfreshness: "per-run",
  docslanguage: "per-run",
  // Derived on every scan from the other results, the hosting, the contributors and the declarations;
  // the code signals they read are reused for an unchanged commit.
  "sov-1": "per-run",
  "sov-2": "per-run",
  "sov-3": "per-run",
  "sov-4": "per-run",
  "sov-5": "per-run",
  "sov-6": "per-run",
  "sov-7": "per-run",
  "sov-8": "per-run",
  // Derived on every scan from the other results and the declarations; the repository signals are reused for an unchanged commit.
  "sfpc-code-in-the-open": "per-run",
  "sfpc-bundle-policy-and-source-code": "per-run",
  "sfpc-make-the-codebase-reusable-and-portable": "per-run",
  "sfpc-welcome-contributors": "per-run",
  "sfpc-make-contributing-easy": "per-run",
  "sfpc-maintain-version-control": "per-run",
  "sfpc-require-review-of-contributions": "per-run",
  "sfpc-document-codebase-objectives": "per-run",
  "sfpc-document-the-code": "per-run",
  "sfpc-use-plain-english": "per-run",
  "sfpc-use-open-standards": "per-run",
  "sfpc-use-continuous-integration": "per-run",
  "sfpc-publish-with-an-open-license": "per-run",
  "sfpc-make-the-codebase-findable": "per-run",
  "sfpc-use-a-coherent-style": "per-run",
  "sfpc-document-codebase-maturity": "per-run",
  // Read from the stored benchmark on every scan; the benchmark runs in its own job.
  performance: "per-run",
  // The developer.overheid.nl repository rules and launch checklist items read the tree, the root README and the CI files.
  readme: "per-commit",
  licensefile: "per-commit",
  publiccodefile: "per-commit",
  supportfile: "per-commit",
  governancefile: "per-commit",
  dco: "per-commit",
  bestpracticesbadge: "per-commit",
};

/** The class of a criterion; per-run when it has none. */
export function criterionFreshness(id: string): CheckFreshness {
  return CRITERION_FRESHNESS_BY_CHECK_ID[id] ?? "per-run";
}

function clampWeight(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

function clampComplexityThreshold(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_COMPLEXITY_THRESHOLD;
  const rounded = Math.round(value);
  return Math.max(1, Math.min(100, rounded));
}

function clampComplexityMaxCcnThreshold(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_COMPLEXITY_MAX_CCN_THRESHOLD;
  const rounded = Math.round(value);
  return Math.max(1, Math.min(200, rounded));
}

function sanitizeSpectralRulesetSource(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_SPECTRAL_RULESET_SOURCE;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : DEFAULT_SPECTRAL_RULESET_SOURCE;
}

function buildScoringConfig(overrides?: ScoringConfigOverrides): ScoringConfig {
  const criterionConfigByCheckId: Record<string, CriterionConfig> =
    Object.fromEntries(
      Object.entries(DEFAULT_CRITERION_CONFIG_BY_CHECK_ID).map(([checkId, config]) => {
        const overrideWeight = overrides?.criterionWeights?.[checkId];
        const overrideLevel = overrides?.criterionRequirementLevels?.[checkId];
        const effectiveLevel: RequirementLevel =
          config.requirementLevel === "informative"
            ? "informative"
            : overrideLevel === "mandatory" || overrideLevel === "recommended"
              ? overrideLevel
              : config.requirementLevel;
        const effectiveWeight =
          effectiveLevel === "informative"
            ? 0
            : typeof overrideWeight === "number"
              ? clampWeight(overrideWeight)
              : config.weight;

        return [
          checkId,
          {
            requirementLevel: effectiveLevel,
            weight: effectiveWeight,
          },
        ];
      })
    );

  return {
    criterionConfigByCheckId,
    categoryWeights: ((): CategoryWeights => {
      if (!overrides?.categoryWeights) return CATEGORY_WEIGHTS;
      return Object.fromEntries(
        Object.entries(CATEGORY_WEIGHTS).map(([category, defaultValue]) => {
          const overrideValue = overrides.categoryWeights?.[category];
          return [
            category,
            typeof overrideValue === "number"
              ? Math.max(0, Math.min(1, Math.round(overrideValue * 100) / 100))
              : defaultValue,
          ];
        })
      ) as CategoryWeights;
    })(),
    statusScoreByStatus: { ...DEFAULT_STATUS_SCORE_BY_STATUS },
    complexityThreshold:
      typeof overrides?.complexityThreshold === "number"
        ? clampComplexityThreshold(overrides.complexityThreshold)
        : DEFAULT_COMPLEXITY_THRESHOLD,
    complexityMaxCcnThreshold:
      typeof overrides?.complexityMaxCcnThreshold === "number"
        ? clampComplexityMaxCcnThreshold(overrides.complexityMaxCcnThreshold)
        : DEFAULT_COMPLEXITY_MAX_CCN_THRESHOLD,
    spectralRulesetSource: sanitizeSpectralRulesetSource(
      overrides?.spectralRulesetSource
    ),
    kpiTargets: overrides?.kpiTargets ?? DEFAULT_KPI_TARGETS,
    slaTerms: overrides?.slaTerms ?? DEFAULT_SLA_TERMS,
  };
}

function parseOverridesFromDbPayload(payload: unknown): ScoringConfigOverrides {
  if (!payload || typeof payload !== "object") {
    return {};
  }

  const candidate = payload as Record<string, unknown>;
  const criterionWeightsRaw = candidate.criterionWeights;
  const criterionRequirementLevelsRaw = candidate.criterionRequirementLevels;
  const categoryWeightsRaw = candidate.categoryWeights;
  const complexityThresholdRaw = candidate.complexityThreshold;
  const complexityMaxCcnThresholdRaw = candidate.complexityMaxCcnThreshold;
  const spectralRulesetSourceRaw = candidate.spectralRulesetSource;
  const criterionWeights: Record<string, number> = {};
  if (criterionWeightsRaw && typeof criterionWeightsRaw === "object") {
    for (const [checkId, weight] of Object.entries(
      criterionWeightsRaw as Record<string, unknown>
    )) {
      if (typeof weight === "number" && Number.isFinite(weight)) {
        criterionWeights[checkId] = weight;
      }
    }
  }

  const criterionRequirementLevels: Record<string, RequirementLevel> = {};
  if (criterionRequirementLevelsRaw && typeof criterionRequirementLevelsRaw === "object") {
    for (const [checkId, level] of Object.entries(
      criterionRequirementLevelsRaw as Record<string, unknown>
    )) {
      if (
        level === "mandatory" ||
        level === "recommended" ||
        level === "informative"
      ) {
        criterionRequirementLevels[checkId] = level;
      }
    }
  }

  const categoryWeights: Record<string, number> = {};
  if (categoryWeightsRaw && typeof categoryWeightsRaw === "object") {
    for (const [category, value] of Object.entries(
      categoryWeightsRaw as Record<string, unknown>
    )) {
      if (typeof value === "number" && Number.isFinite(value)) {
        categoryWeights[category] = Math.max(0, Math.min(1, Math.round(value * 100) / 100));
      }
    }
  }

  return {
    criterionWeights,
    criterionRequirementLevels: Object.keys(criterionRequirementLevels).length > 0 ? criterionRequirementLevels : undefined,
    categoryWeights: Object.keys(categoryWeights).length > 0 ? categoryWeights : undefined,
    complexityThreshold:
      typeof complexityThresholdRaw === "number"
        ? clampComplexityThreshold(complexityThresholdRaw)
        : undefined,
    complexityMaxCcnThreshold:
      typeof complexityMaxCcnThresholdRaw === "number"
        ? clampComplexityMaxCcnThreshold(complexityMaxCcnThresholdRaw)
        : undefined,
    spectralRulesetSource:
      typeof spectralRulesetSourceRaw === "string"
        ? sanitizeSpectralRulesetSource(spectralRulesetSourceRaw)
        : undefined,
  };
}

function parseScoringConfigResponse(response: ScoringConfigResponse) {
  return buildScoringConfig({
    criterionWeights: response.criterionWeights,
    criterionRequirementLevels: response.criterionRequirementLevels,
    categoryWeights: response.categoryWeights,
    complexityThreshold: response.complexityThreshold,
    complexityMaxCcnThreshold: response.complexityMaxCcnThreshold,
    spectralRulesetSource: response.spectralRulesetSource,
    kpiTargets: parseKpiTargets(response.kpiTargets),
    slaTerms: parseSlaTerms(response.slaTerms),
  });
}

/**
 * A scoring configuration from a payload shaped like the admin scoring response,
 * such as a saved copy of it; unknown or invalid fields fall back to the defaults.
 */
export function scoringConfigFromPayload(payload: unknown): ActiveScoringConfig {
  const id =
    payload && typeof payload === "object" && typeof (payload as Record<string, unknown>).scoringConfigId === "string"
      ? ((payload as Record<string, unknown>).scoringConfigId as string)
      : null;
  return { id, config: buildScoringConfig(parseOverridesFromDbPayload(payload)) };
}

export async function getScoringConfig(): Promise<ScoringConfig> {
  const active = await getActiveScoringConfig();
  return active.config;
}

export async function getActiveScoringConfig(): Promise<ActiveScoringConfig> {
  try {
    const response = await getAdminScoring();
    return {
      id: response.scoringConfigId ?? null,
      config: parseScoringConfigResponse(response),
    };
  } catch (error) {
    console.error("Failed to load scoring config from API, using defaults.", error);
    return {
      id: null,
      config: buildScoringConfig(),
    };
  }
}
