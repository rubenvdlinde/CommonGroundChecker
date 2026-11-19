"use client";

import { useMemo, useState } from "react";
import { postAdminScoring } from "@/lib/apiClient";
import { CATEGORY_WEIGHTS } from "@/lib/criteria";

interface CriterionField {
  id: string;
  label: string;
  explanation: string;
  requirementLevel?: "mandatory" | "recommended" | "informative";
}

interface CriterionCategory {
  category: string;
  criteria: CriterionField[];
}

const CRITERION_CATEGORIES: CriterionCategory[] = [
  {
    category: "Governance",
    criteria: [
      {
        id: "license",
        label: "OSI license",
        explanation:
          "The component must carry an OSI-approved open-source license (e.g. EUPL-1.2, MIT, Apache-2.0).",
      },
      {
        id: "eupllicense",
        label: "EUPL license",
        explanation:
          "Checks explicitly whether the repository uses the European Union Public Licence (EUPL), which is recommended for public-sector software reuse in Europe.",
      },
      {
        id: "licenceconsistency",
        label: "Licence consistency",
        explanation:
          "Collects the licence declared in the LICENSE file, package.json, composer.json, publiccode.yml, pyproject.toml, Cargo.toml, setup.cfg and the Nextcloud appinfo/info.xml, normalises each to its SPDX identifier and checks that they all name the same licence. Differing only in -only versus -or-later, or finding a single declaration, gives a warning.",
      },
      {
        id: "copyrightowner",
        label: "Copyright / IP owner",
        explanation:
          "Detects probable copyright holder(s) from COPYRIGHT/NOTICE/LICENSE/README files and package metadata. If no explicit statement is found, it falls back to repository ownership metadata with a warning.",
      },
      {
        id: "spdxheaders",
        label: "SPDX licence headers",
        explanation:
          "Clones the repository and counts the share of git-tracked source files whose first 30 lines carry an SPDX-License-Identifier header, or that REUSE.toml, .reuse/dep5 or a .license file covers. Stars: 100% five, 95% four, 80% three, 50% two, else one; these bands are the checker's own, the REUSE specification asks for every file. Four or five stars pass, three warn, fewer fail.",
      },
      {
        id: "publiccode",
        label: "publiccode.yml",
        explanation:
          "A publiccode.yml file in the root of the repository provides standardised metadata (name, description, category, maintenance) used by government software catalogues across Europe.",
      },
      {
        id: "maintenance",
        label: "Maintenance contract",
        explanation:
          "Reads maintenance from publiccode.yml: passes only on maintenance under contract with at least one valid contractor (a name, an end date that has not passed, a valid email address if given). Any other declaration fails and says what is missing or invalid.",
      },
      {
        id: "contributing",
        label: "Contributing guide",
        explanation:
          "Checks whether a CONTRIBUTING.md-style file exists, so external contributors know how to propose and submit changes.",
      },
      {
        id: "codeofconduct",
        label: "Code of Conduct",
        explanation:
          "Checks whether a Code of Conduct file exists, documenting expected behavior and incident reporting for contributors.",
      },
      {
        id: "documentation",
        label: "Documentation",
        explanation:
          "Documentation should be available for users and integrators. This checker looks for common docs files in the repository and optionally accepts a separate documentation site URL.",
      },
      {
        id: "changelog",
        label: "Changelog presence",
        explanation:
          "Checks whether a changelog or release notes file exists, so users and integrators can track changes between releases.",
      },
      {
        id: "projecthealth",
        label: "Project health (CHAOSS)",
        explanation:
          "Shows six CHAOSS metrics from the GitHub or GitLab API: contributor absence factor, organisational diversity, change request closure ratio, time to first response, issue response time and release frequency. This criterion is informative and does not contribute to the score.",
        requirementLevel: "informative",
      },
    ],
  },
  {
    category: "Security",
    criteria: [
      {
        id: "owaspsecurecoding",
        label: "OWASP Secure Coding",
        explanation:
          "Runs a heuristic static scan for common risky coding patterns aligned with OWASP secure coding concerns, such as dynamic code execution, weak hashes, disabled TLS verification, or possible hardcoded secrets.",
      },
      {
        id: "security",
        label: "Security policy",
        explanation:
          "Checks whether a SECURITY.md file exists, explaining how vulnerabilities should be reported privately and how security handling works.",
      },
      {
        id: "sbom",
        label: "SBOM",
        explanation:
          "A Software Bill of Materials (SBOM) lists every dependency and its version. Common formats are SPDX (.spdx.json) and CycloneDX (.cdx.json / bom.xml). Currently a recommended — not mandatory — check.",
      },
      {
        id: "artifacthub",
        label: "Helm chart on Artifact Hub, images scanned",
        explanation:
          "For container components only. The Helm chart is registered on Artifact Hub, and the Trivy report of its latest version has no critical vulnerabilities. Counted in Security. Mandatory from 19 May 2027; until then a fail is a warning.",
      },
      {
        id: "opensourcehealth",
        label: "Open Source Health",
        explanation:
          "Reads the lockfiles and rates the production dependencies from 0.5 to 5.5 (1 to 5 stars) on known vulnerabilities (OSV.dev), freshness, activity, licence risk and dependency management. The criterion passes at 4 stars or more and warns at 3 stars.",
      },
      {
        id: "secretscanning",
        label: "No committed secrets",
        explanation:
          "Scans the cloned repository's working tree with gitleaks for committed secrets such as API keys, tokens and private keys, honouring the project's .gitleaks.toml. Passes when nothing is found, fails with the rule and location of each finding.",
      },
      {
        id: "openssfscorecard",
        label: "OpenSSF Scorecard",
        explanation:
          "Reads the repository's OpenSSF Scorecard (0 to 10) from the public Scorecard API, GitHub repositories only, and rates it with the checker's own bands: 9+ is 5 stars, 7+ is 4, 5+ is 3, 3+ is 2, lower is 1. 4 or 5 stars pass, 3 warns, fewer fail; a repository outside the Scorecard dataset is informative.",
      },
    ],
  },
  {
    category: "Architecture",
    criteria: [
      {
        id: "fivelayer",
        label: "5-layer architecture",
        explanation:
          "Common Ground defines a 5-layer model (Interaction, Process, Integration, Services, Data). Repositories should not combine multiple layers in one codebase. Checked by scanning directory names and publiccode.yml categories.",
      },
      {
        id: "openapi",
        label: "OpenAPI / API-first",
        explanation:
          "An OpenAPI (Swagger) specification must be present so other services can integrate automatically. Checked via openapi.yaml/json or swagger.yaml/json in the repository.",
      },
      {
        id: "adrvalidator",
        label: "NL API Design Rules",
        explanation:
          "API specifications must comply with the Common Ground API Design Rules (ADR), the Dutch government's standard for API design. Rules cover naming conventions, security, versioning, and more.",
      },
    ],
  },
  {
    category: "Maintainability",
    criteria: [
      {
        id: "sourcecode",
        label: "Source code",
        explanation:
          "The repository must contain real source code (Python, JavaScript, Java, Go, etc.), not just documentation or configuration files. This verifies the repository is a real software project.",
      },
      {
        id: "tests",
        label: "Test suite presence",
        explanation:
          "Checks for common test directories, test file naming conventions, or test configuration files.",
      },
      {
        id: "coverage",
        label: "Code coverage",
        explanation:
          "Checks whether the project has a coverage report and whether line coverage exceeds 80%.",
      },
      {
        id: "complexity",
        label: "Cyclomatic complexity",
        explanation:
          "Clones the analyzed repository and runs Lizard locally. The criterion passes when average cyclomatic complexity (AvgCCN) stays within the configured threshold, and the maximum cyclomatic complexity stays within the configured threshold. This criterion is informative: the figures stay visible but do not count in the score.",
        requirementLevel: "informative",
      },
      {
        id: "maintainability",
        label: "Maintainability (ISO 25010)",
        explanation:
          "Clones the analyzed repository and rates unit size, unit complexity, unit interfacing, duplication, module coupling and component structure from 1 to 5 stars. The criterion passes at an estimated rating of 4 stars or more and warns at 3 stars.",
      },
      {
        id: "opentrack",
        label: "Maintainability, open track",
        explanation:
          "Rates the same code properties against open thresholds derived from a public benchmark of Common Ground and Developer Overheid repositories (scripts/open-benchmark). This criterion is informative and does not contribute to the overall score.",
        requirementLevel: "informative",
      },
      {
        id: "testcoderatio",
        label: "Test code ratio",
        explanation:
          "Counts non-blank, non-comment lines in test files and in production files of the cloned repository and rates test code as a percentage of production code: 120% or more is 5 stars, 100% is 4, 75% is 3, 25% is 2, lower is 1. 4 or 5 stars passes, 3 warns, lower fails. A 100% ratio corresponds roughly to 80% coverage.",
      },
      {
        id: "size",
        label: "Size",
        explanation:
          "Counts the lines of production code per language with scc and estimates the effort to rebuild it. This criterion is informative and does not contribute to the score.",
        requirementLevel: "informative",
      },
      {
        id: "duplication",
        label: "Duplication (open track)",
        explanation:
          "Runs jscpd 5.4.2 on the production code, one language at a time (clones of at least 6 lines and 30 tokens, comments ignored), and shows the share of duplicated lines per language and overall, with the largest clones. This criterion is informative and does not contribute to the overall score by default.",
        requirementLevel: "informative",
      },
      {
        id: "sonarqube",
        label: "External comparison: SonarQube",
        explanation:
          "Only shown when SONARQUBE_URL and SONARQUBE_TOKEN are set and that SonarQube already analyses the component. Reads the technical debt ratio and the open issues of four SIG-like rules through the Web API. Information only: never stars, never part of the score.",
        requirementLevel: "informative",
      },
      {
        id: "coupling",
        label: "Coupling (open track)",
        explanation:
          "Builds the module dependency graph with pdepend (PHP), grimp (Python) and dependency-cruiser (JavaScript, TypeScript, Vue) and shows module coupling, component independence, component entanglement and dependency cycles per language. This criterion is informative: the raw figures are shown here and rated by \"Maintainability, open track\" when that rating is available.",
        requirementLevel: "informative",
      },
      {
        id: "codemetrics",
        label: "Code metrics",
        explanation:
          "Shows supplementary repository metrics as supporting information: total lines of code (NLOC) and function count. This criterion is informative and does not contribute to the overall score by default.",
        requirementLevel: "informative",
      },
    ],
  },
  {
    category: "Deployment & Operations",
    criteria: [
      {
        id: "docker",
        label: "Docker support",
        explanation:
          "Checks for Docker support in the source repository via Dockerfile and/or docker-compose files.",
      },
      {
        id: "dockerimage",
        label: "Available Docker image",
        explanation:
          "Checks whether a Docker image location is provided (for example a container registry URL), so deployments can pull a ready-to-run image.",
      },
      {
        id: "cicd",
        label: "CI/CD configuration",
        explanation:
          "Checks whether the repository contains CI/CD pipeline configuration such as GitHub Actions, GitLab CI, CircleCI, Azure Pipelines, Bitbucket Pipelines, or Jenkins.",
      },
      {
        id: "helmchart",
        label: "Helm chart (Kubernetes)",
        explanation:
          "Haven is the Dutch government standard for Kubernetes deployments. Charts must include resource limits, liveness/readiness probes, a security context, and NetworkPolicy manifests.",
      },
      {
        id: "semver",
        label: "Semantic versioning",
        explanation:
          "Checks whether the detected repository version follows semantic versioning (MAJOR.MINOR.PATCH), optionally with prerelease/build metadata.",
      },
    ],
  },
];

const ALL_CRITERION_FIELDS = CRITERION_CATEGORIES.flatMap((group) =>
  group.criteria
);

interface AdminWeightsFormProps {
  initialWeights: Record<string, number>;
  defaultWeights: Record<string, number>;
  initialRequirementLevels: Record<string, string>;
  defaultRequirementLevels: Record<string, string>;
  initialCategoryWeights: Record<string, number>;
  defaultCategoryWeights: Record<string, number>;
  initialComplexityThreshold: number;
  defaultComplexityThreshold: number;
  initialComplexityMaxCcnThreshold: number;
  defaultComplexityMaxCcnThreshold: number;
  initialSpectralRulesetSource: string;
  defaultSpectralRulesetSource: string;
}

export default function AdminWeightsForm({
  initialWeights,
  defaultWeights,
  initialRequirementLevels,
  defaultRequirementLevels,
  initialCategoryWeights,
  defaultCategoryWeights,
  initialComplexityThreshold,
  defaultComplexityThreshold,
  initialComplexityMaxCcnThreshold,
  defaultComplexityMaxCcnThreshold,
  initialSpectralRulesetSource,
  defaultSpectralRulesetSource,
}: AdminWeightsFormProps) {
  const [weights, setWeights] = useState<Record<string, number>>(initialWeights);
  const [requirementLevels, setRequirementLevels] = useState<Record<string, string>>(initialRequirementLevels);
  const [savedWeights, setSavedWeights] = useState<Record<string, number>>(initialWeights);
  const [savedRequirementLevels, setSavedRequirementLevels] = useState<Record<string, string>>(initialRequirementLevels);
  const [complexityThreshold, setComplexityThreshold] = useState<number>(
    initialComplexityThreshold
  );
  const [savedComplexityThreshold, setSavedComplexityThreshold] = useState<number>(
    initialComplexityThreshold
  );
  const [complexityMaxCcnThreshold, setComplexityMaxCcnThreshold] =
    useState<number>(initialComplexityMaxCcnThreshold);
  const [savedComplexityMaxCcnThreshold, setSavedComplexityMaxCcnThreshold] = useState<number>(
    initialComplexityMaxCcnThreshold
  );
  const [spectralRulesetSource, setSpectralRulesetSource] = useState<string>(
    initialSpectralRulesetSource
  );
  const [savedSpectralRulesetSource, setSavedSpectralRulesetSource] = useState<string>(
    initialSpectralRulesetSource
  );
  const [categoryWeights, setCategoryWeights] = useState<Record<string, number>>(initialCategoryWeights);
  const [savedCategoryWeights, setSavedCategoryWeights] = useState<Record<string, number>>(initialCategoryWeights);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasChanges = useMemo(() => {
    const weightChanged = ALL_CRITERION_FIELDS.some(({ id }) => {
      const current = Number(weights[id] ?? 0);
      const saved = Number(savedWeights[id] ?? 0);
      return current !== saved;
    });

    const reqLevelChanged = ALL_CRITERION_FIELDS.some(({ id }) => {
      return (requirementLevels[id] ?? "") !== (savedRequirementLevels[id] ?? "");
    });

    const categoryWeightChanged = Object.keys(defaultCategoryWeights).some((category) => {
      const current = Number(categoryWeights[category] ?? 0);
      const saved = Number(savedCategoryWeights[category] ?? 0);
      return current !== saved;
    });

    return (
      weightChanged ||
      reqLevelChanged ||
      categoryWeightChanged ||
      complexityThreshold !== savedComplexityThreshold ||
      complexityMaxCcnThreshold !== savedComplexityMaxCcnThreshold ||
      spectralRulesetSource.trim() !== savedSpectralRulesetSource.trim()
    );
  }, [
    weights,
    savedWeights,
    requirementLevels,
    savedRequirementLevels,
    categoryWeights,
    savedCategoryWeights,
    complexityThreshold,
    savedComplexityThreshold,
    complexityMaxCcnThreshold,
    savedComplexityMaxCcnThreshold,
    spectralRulesetSource,
    savedSpectralRulesetSource,
  ]);

  async function save() {
    console.log("Admin save clicked", { hasChanges, weights, requirementLevels, complexityThreshold, complexityMaxCcnThreshold, spectralRulesetSource });

    if (!hasChanges) {
      console.log("Admin save skipped because no changes detected");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const payload = {
        criterionWeights: weights,
        criterionRequirementLevels: requirementLevels as Record<
          string,
          "mandatory" | "recommended"
        >,
        categoryWeights,
        complexityThreshold,
        complexityMaxCcnThreshold,
        spectralRulesetSource,
      };

      const data = await postAdminScoring(payload);
      setMessage("Configuration saved. New analyses will use this configuration.");

      const nextCriterionWeights =
        data?.criterionWeights && typeof data.criterionWeights === "object"
          ? (data.criterionWeights as Record<string, number>)
          : weights;
      const nextRequirementLevels =
        data?.criterionRequirementLevels && typeof data.criterionRequirementLevels === "object"
          ? (data.criterionRequirementLevels as Record<string, string>)
          : requirementLevels;
      const nextCategoryWeights =
        data?.categoryWeights && typeof data.categoryWeights === "object"
          ? (data.categoryWeights as Record<string, number>)
          : categoryWeights;
      const nextComplexityThreshold =
        typeof data?.complexityThreshold === "number"
          ? data.complexityThreshold
          : complexityThreshold;
      const nextComplexityMaxCcnThreshold =
        typeof data?.complexityMaxCcnThreshold === "number"
          ? data.complexityMaxCcnThreshold
          : complexityMaxCcnThreshold;
      const nextSpectralRulesetSource =
        typeof data?.spectralRulesetSource === "string"
          ? data.spectralRulesetSource
          : spectralRulesetSource;

      setWeights(nextCriterionWeights);
      setSavedWeights(nextCriterionWeights);
      setRequirementLevels(nextRequirementLevels);
      setSavedRequirementLevels(nextRequirementLevels);
      setCategoryWeights(nextCategoryWeights);
      setSavedCategoryWeights(nextCategoryWeights);
      setComplexityThreshold(nextComplexityThreshold);
      setSavedComplexityThreshold(nextComplexityThreshold);
      setComplexityMaxCcnThreshold(nextComplexityMaxCcnThreshold);
      setSavedComplexityMaxCcnThreshold(nextComplexityMaxCcnThreshold);
      setSpectralRulesetSource(nextSpectralRulesetSource);
      setSavedSpectralRulesetSource(nextSpectralRulesetSource);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while saving configuration."
      );
    } finally {
      setSaving(false);
    }
  }

  function resetToDefaults() {
    setWeights(defaultWeights);
    setRequirementLevels(defaultRequirementLevels);
    setCategoryWeights(defaultCategoryWeights);
    setComplexityThreshold(defaultComplexityThreshold);
    setComplexityMaxCcnThreshold(defaultComplexityMaxCcnThreshold);
    setSpectralRulesetSource(defaultSpectralRulesetSource);
    setMessage(null);
    setError(null);
  }

  return (
    <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6 space-y-6">


      <div className="space-y-4">
        <div className="space-y-3 border border-gray-200 rounded-xl p-4 bg-gray-50/40">
          <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
            Category weights
          </h4>
          <p className="text-xs text-gray-500">
            Configure the weight of each category in the overall score aggregation.
            These weights are used after per-category mandatory criteria have been scored.
          </p>
          {Object.entries(categoryWeights).map(([category, value]) => (
            <div key={category} className="space-y-1">
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium text-gray-700">{category}</label>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-gray-300 text-gray-700 bg-white min-w-[52px] text-center">
                  {value.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={value}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setCategoryWeights((prev) => ({ ...prev, [category]: next }));
                }}
                className="tap-target w-full accent-cg-lightblue"
              />
            </div>
          ))}
        </div>
        {CRITERION_CATEGORIES.map((group) => (
          <div
            key={group.category}
            className="space-y-3 border border-gray-200 rounded-xl p-4 bg-gray-50/40"
          >
            <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
              {group.category}
            </h4>
            {group.criteria.map(({ id, label, explanation, requirementLevel }) => {
              const isInformative = requirementLevel === "informative";
              const value = Number(weights[id] ?? 0);
              const currentLevel = requirementLevels[id] ?? requirementLevel ?? "recommended";
              const isSliderDisabled = isInformative || currentLevel === "recommended";
              return (
                <div key={id} className="space-y-1">
                  <p className="text-xs text-gray-500">{explanation}</p>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <label
                      htmlFor={`weight-${id}`}
                      className="text-sm font-medium text-gray-700"
                    >
                      {label}
                    </label>
                    <div className="flex items-center gap-2">
                      {isInformative ? (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full border border-blue-300 text-blue-700 bg-blue-50">
                          Informative
                        </span>
                      ) : (
                        <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs font-medium">
                          <button
                            type="button"
                            onClick={() => setRequirementLevels((prev) => ({ ...prev, [id]: "mandatory" }))}
                            className={`tap-target px-2.5 py-1 transition-colors ${
                              currentLevel === "mandatory"
                                ? "bg-red-600 text-white"
                                : "bg-white text-gray-500 hover:bg-gray-50"
                            }`}
                          >
                            Mandatory
                          </button>
                          <button
                            type="button"
                            onClick={() => setRequirementLevels((prev) => ({ ...prev, [id]: "recommended" }))}
                            className={`tap-target px-2.5 py-1 border-l border-gray-200 transition-colors ${
                              currentLevel === "recommended"
                                ? "bg-amber-500 text-white"
                                : "bg-white text-gray-500 hover:bg-gray-50"
                            }`}
                          >
                            Recommended
                          </button>
                        </div>
                      )}
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-gray-300 text-gray-700 bg-white min-w-[52px] text-center">
                        {isInformative ? "N/A" : value.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  {!isInformative && (
                    <input
                      id={`weight-${id}`}
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={value}
                      disabled={isSliderDisabled}
                      onChange={(event) => {
                        if (isSliderDisabled) return;
                        const next = Number(event.target.value);
                        setWeights((prev) => ({ ...prev, [id]: next }));
                      }}
                      className="tap-target w-full accent-cg-lightblue disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  )}
                  {isInformative && (
                    <p className="text-xs text-gray-500">
                      Informative criteria do not use a weight and are excluded from scoring.
                    </p>
                  )}
                  {!isInformative && currentLevel === "recommended" && (
                    <p className="text-xs text-gray-500">
                      Recommended criteria do not contribute to the score, so their weight is disabled.
                    </p>
                  )}

                  {id === "adrvalidator" && (
                    <div className="space-y-2 border border-gray-200 rounded-xl p-4 bg-gray-50/40">
                      <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                        API Design Rules - Spectral ruleset configuration
                      </h4>
                      <p className="text-xs text-gray-500">
                        Configure the Spectral ruleset source used by the NL API Design Rules checker. You can use a URL or a local file path based from the root of the
                      </p>
                      <div className="space-y-1">
                        <label htmlFor="spectral-ruleset-source" className="text-sm font-medium text-gray-700">
                          Spectral ruleset source
                        </label>
                        <input
                          id="spectral-ruleset-source"
                          type="text"
                          value={spectralRulesetSource}
                          onChange={(event) => setSpectralRulesetSource(event.target.value)}
                          placeholder="https://.../ruleset.yaml or ./rulesets/adr.yaml"
                          className="tap-target w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {id === "complexity" && (
                    <div className="mt-3 space-y-2 border border-gray-200 rounded-xl p-4 bg-white/70">
                      <h5 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                        Complexity thresholds
                      </h5>
                      <p className="text-xs text-gray-500">
                        Configure Lizard thresholds for the cyclomatic complexity criterion.
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <label htmlFor="complexity-threshold" className="text-sm font-medium text-gray-700">
                          Lizard threshold (AvgCCN)
                        </label>
                        <input
                          id="complexity-threshold"
                          type="number"
                          min={1}
                          max={100}
                          step={1}
                          value={complexityThreshold}
                          onChange={(event) => {
                            const next = Number(event.target.value);
                            if (!Number.isFinite(next)) return;
                            setComplexityThreshold(Math.max(1, Math.min(100, Math.round(next))));
                          }}
                          className="tap-target w-24 rounded-md border border-gray-300 px-2 py-1 text-sm"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <label htmlFor="complexity-max-ccn-threshold" className="text-sm font-medium text-gray-700">
                          Lizard threshold (Max CCN)
                        </label>
                        <input
                          id="complexity-max-ccn-threshold"
                          type="number"
                          min={1}
                          max={200}
                          step={1}
                          value={complexityMaxCcnThreshold}
                          onChange={(event) => {
                            const next = Number(event.target.value);
                            if (!Number.isFinite(next)) return;
                            setComplexityMaxCcnThreshold(
                              Math.max(1, Math.min(200, Math.round(next)))
                            );
                          }}
                          className="tap-target w-24 rounded-md border border-gray-300 px-2 py-1 text-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            console.log("Admin save button clicked", { hasChanges });
            save();
          }}
          disabled={saving || !hasChanges}
          className="tap-target px-4 py-2 rounded-lg bg-cg-blue text-white font-semibold hover:bg-cg-lightblue disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving…" : "Save configuration"}
        </button>
        <button
          type="button"
          onClick={resetToDefaults}
          disabled={saving}
          className="tap-target px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50"
        >
          Reset to defaults
        </button>
      </div>

      {message && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          {message}
        </p>
      )}
      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </section>
  );
}
