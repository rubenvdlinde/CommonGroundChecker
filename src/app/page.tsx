"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CheckerForm from "@/components/CheckerForm";
import IssueBlocks from "@/components/IssueBlocks";
import ResultCard from "@/components/ResultCard";
import RatingBadge from "@/components/RatingBadge";
import RatingSummary from "@/components/RatingSummary";
import CategoryRatings from "@/components/CategoryRatings";
import { aspectComposition, aspectsOfCategory, documentCountText } from "@/lib/componentRating";
import { sizeSummary } from "@/lib/size";
import { ratingToStars } from "@/lib/stars";
import { MAX_RATING } from "@/lib/ratings";
import RepoMeta from "@/components/RepoMeta";
import PublicCodeSection from "@/components/PublicCodeSection";
import type { CheckReport } from "@/lib/types";
import ScannedRef from "@/components/ScannedRef";
import type { CriteriaCategory } from "@/lib/criteria";
import { CATEGORY_ORDER, RESULT_CATEGORY_BY_ID, RESULT_ORDER_BY_ID, checklistVersionLabel } from "@/lib/criteria";
import { getAdminScoring, streamCheck } from "@/lib/apiClient";
import { formatDateTime } from "@/lib/dates";
import { USAGE_CHECK_ID } from "@/lib/usage";
import { AlertCircle, ClipboardList } from "lucide-react";

function sanitizePdfFileName(value: string): string {
  return value.replace(/[^a-z0-9-_]+/gi, "-").replace(/-+/g, "-").toLowerCase();
}

/** Plain text for the PDF, whose standard fonts have no star glyphs. */
function describeRating(rating: number | null): string {
  if (rating === null) return "not rated";
  const stars = ratingToStars(rating);
  return `${rating.toFixed(1)} of ${MAX_RATING} (${stars} ${stars === 1 ? "star" : "stars"})`;
}

async function exportAnalysisReportAsPdf(report: CheckReport): Promise<void> {
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensurePageSpace = (required = 20) => {
    if (y + required <= pageHeight - margin) return;
    doc.addPage();
    y = margin;
  };

  const addBlock = (text: string, options?: { size?: number; indent?: number; gapAfter?: number }) => {
    const size = options?.size ?? 10;
    const indent = options?.indent ?? 0;
    const gapAfter = options?.gapAfter ?? 8;
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, contentWidth - indent);
    const lineHeight = size + 2;

    for (const line of lines) {
      ensurePageSpace(lineHeight);
      doc.text(line, margin + indent, y);
      y += lineHeight;
    }

    y += gapAfter;
  };

  doc.setFont("helvetica", "bold");
  addBlock("Common Ground Component Checker — Analysis Report", {
    size: 16,
    gapAfter: 10,
  });

  doc.setFont("helvetica", "normal");
  addBlock(`Repository: ${report.owner}/${report.repo}`, { size: 11, gapAfter: 4 });
  addBlock(`URL: ${report.repoUrl}`, { size: 10, gapAfter: 4 });
  addBlock(`Checked at: ${formatDateTime(report.checkedAt)}`, {
    size: 10,
    gapAfter: 4,
  });
  addBlock(checklistVersionLabel(report.checklistVersion), { size: 10, gapAfter: 4 });
  addBlock(`Overall rating: ${describeRating(report.rating)}`, { size: 11, gapAfter: 4 });
  if (report.endorsement) {
    addBlock(
      report.endorsement.passed
        ? "Suitable for Common Ground"
        : `Not yet suitable for Common Ground: ${report.endorsement.reasons.join("; ")}`,
      { size: 10, indent: 10, gapAfter: 4 }
    );
  }
  for (const category of CATEGORY_ORDER) {
    addBlock(`${category}: ${describeRating(report.categoryRatings?.[category] ?? null)}`, {
      size: 10,
      indent: 10,
      gapAfter: 1,
    });
    for (const aspect of aspectsOfCategory(category).filter((entry) => !(entry.source.type === "informative" && entry.source.checkId === USAGE_CHECK_ID))) {
      const aspectRating = report.aspectRatings?.[aspect.id];
      const count = documentCountText(aspectRating);
      const rating = aspectRating?.rating ?? null;
      const composition = aspect.source.type === "size" ? aspectComposition(aspect, report.results) : null;
      const value =
        composition?.type === "size" && composition.size
          ? sizeSummary(composition.size)
          : rating === null
            ? "not measured"
            : describeRating(rating);
      addBlock(`${aspect.title}: ${value}${count ? ` (${count})` : ""}`, {
        size: 9,
        indent: 20,
        gapAfter: 1,
      });
    }
  }
  y += 5;
  addBlock(`Compliance score: ${report.score}/100`, { size: 11, gapAfter: report.notMeasured?.length ? 4 : 10 });
  if (report.notMeasured?.length) {
    addBlock(`Incomplete: not measured, so left out of the score: ${report.notMeasured.join(", ")}`, {
      size: 10,
      gapAfter: 10,
    });
  }

  const passCount = report.results.filter((r) => r.status === "pass").length;
  const warnCount = report.results.filter((r) => r.status === "warn").length;
  const failCount = report.results.filter((r) => r.status === "fail").length;
  const infoCount = report.results.filter((r) => r.status === "info").length;

  addBlock(
    `Summary: ${passCount} passed, ${warnCount} warnings, ${failCount} failed, ${infoCount} informational`,
    { size: 10, gapAfter: 12 }
  );

  doc.setFont("helvetica", "bold");
  addBlock("Detailed results", { size: 12, gapAfter: 8 });
  doc.setFont("helvetica", "normal");

  for (const result of report.results) {
    ensurePageSpace(40);
    doc.setFont("helvetica", "bold");
    addBlock(
      `${result.title} [${result.status.toUpperCase()}] — ${(result.requirementLevel ?? "recommended").toUpperCase()}`,
      { size: 10, gapAfter: 2 }
    );

    doc.setFont("helvetica", "normal");
    addBlock(`Message: ${result.message}`, { size: 10, indent: 10, gapAfter: 2 });

    if (result.evidence && result.evidence.length > 0) {
      addBlock("Evidence:", { size: 9, indent: 10, gapAfter: 2 });
      for (const evidenceItem of result.evidence.slice(0, 6)) {
        addBlock(`- ${evidenceItem}`, { size: 9, indent: 20, gapAfter: 1 });
      }
      y += 3;
    } else {
      y += 4;
    }
  }

  const checkedDate = new Date(report.checkedAt).toISOString().slice(0, 10);
  const fileName = `${sanitizePdfFileName(report.owner)}-${sanitizePdfFileName(report.repo)}-analysis-${checkedDate}.pdf`;
  doc.save(fileName);
}

type RequirementLevelLabel = "mandatory" | "recommended" | "informative";

const DEFAULT_REQUIREMENT_LEVEL_BY_CHECK_ID: Record<string, RequirementLevelLabel> = {
  sourcecode: "mandatory",
  fivelayer: "mandatory",
  license: "mandatory",
  eupllicense: "recommended",
  licenceconsistency: "recommended",
  copyrightowner: "mandatory",
  spdxheaders: "recommended",
  publiccode: "mandatory",
  maintenance: "recommended",
  docker: "mandatory",
  dockerimage: "mandatory",
  openapi: "mandatory",
  adrvalidator: "mandatory",
  helmchart: "mandatory",
  sbom: "recommended",
  artifacthub: "mandatory",
  documentation: "mandatory",
  tests: "mandatory",
  complexity: "informative",
  maintainability: "recommended",
  opentrack: "informative",
  opensourcehealth: "recommended",
  testcoderatio: "recommended",
  size: "informative",
  duplication: "informative",
  sonarqube: "informative",
  coupling: "informative",
  codemetrics: "informative",
  projecthealth: "informative",
  changelog: "recommended",
  coverage: "mandatory",
  owaspsecurecoding: "recommended",
  contributing: "recommended",
  codeofconduct: "recommended",
  security: "recommended",
  secretscanning: "recommended",
  openssfscorecard: "recommended",
  semver: "recommended",
};

const CHECK_ID_BY_CRITERION_LABEL: Record<string, string> = {
  "Actual Source Code": "sourcecode",
  "5-Layer Architecture": "fivelayer",
  "OSI License": "license",
  "EUPL License": "eupllicense",
  "Licence consistency": "licenceconsistency",
  "Copyright / IP owner": "copyrightowner",
  "SPDX licence headers": "spdxheaders",
  "publiccode.yml": "publiccode",
  "Maintenance contract": "maintenance",
  "Docker support": "docker",
  "Available Docker image": "dockerimage",
  "OpenAPI / API-first": "openapi",
  "NL API Design Rules": "adrvalidator",
  "Helm chart (Kubernetes)": "helmchart",
  SBOM: "sbom",
  "Helm chart on Artifact Hub": "artifacthub",
  Documentation: "documentation",
  "Changelog presence": "changelog",
  "Test suite presence": "tests",
  "Code coverage": "coverage",
  "Cyclomatic complexity": "complexity",
  "Maintainability (ISO 25010)": "maintainability",
  "Maintainability, open track": "opentrack",
  "Open Source Health": "opensourcehealth",
  "Test code ratio": "testcoderatio",
  "Duplication (open track)": "duplication",
  "Coupling (open track)": "coupling",
  "Code Metrics": "codemetrics",
  "OWASP Secure Coding": "owaspsecurecoding",
  "Contributing guide": "contributing",
  "Code of Conduct": "codeofconduct",
  "Project health": "projecthealth",
  "Security policy": "security",
  "No committed secrets": "secretscanning",
  "OpenSSF Scorecard": "openssfscorecard",
  "Semantic Versioning": "semver",
};

function formatRequirementLabel(level: RequirementLevelLabel): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

function getRequirementBadgeClass(level: RequirementLevelLabel): string {
  switch (level) {
    case "mandatory":
      return "border-red-300 text-red-700 bg-red-50";
    case "recommended":
      return "border-amber-300 text-amber-700 bg-amber-50";
    case "informative":
    default:
      return "border-blue-300 text-blue-700 bg-blue-50";
  }
}

const CRITERIA_OVERVIEW = [
  {
    icon: "",
    label: "Actual Source Code",
    category: "Maintainability" as CriteriaCategory,
    desc: "Actual source code files and code metrics",
    extra:
      "Includes code metrics such as total lines of code, functions, and files analyzed.",
    tooltip:
      "The repository must contain real source code (Python, JavaScript, Java, Go, etc.), not just documentation or configuration files. This also includes code metrics analysis for lines, functions, and file count.",
  },
  {
    icon: "🏛️",
    label: "5-Layer Architecture",
    category: "Architecture" as CriteriaCategory,
    desc: "Adheres to CG layered model",
    tooltip:
      "Common Ground defines a 5-layer model (Interaction, Process, Integration, Services, Data). Repositories should not combine multiple layers in one codebase. Checked by scanning directory names and publiccode.yml categories.",
  },
  {
    icon: "⚖️",
    label: "OSI License",
    category: "Governance" as CriteriaCategory,
    desc: "Open-source license required",
    tooltip:
      "The component must carry an OSI-approved open-source license (e.g. EUPL-1.2, MIT, Apache-2.0).",
  },
  {
    icon: "🇪🇺",
    label: "EUPL License",
    category: "Governance" as CriteriaCategory,
    desc: "Explicit EUPL preference check",
    tooltip:
      "Checks explicitly whether the repository uses the European Union Public Licence (EUPL), which is recommended for public-sector software reuse in Europe.",
  },
  {
    icon: "🔗",
    label: "Licence consistency",
    category: "Governance" as CriteriaCategory,
    desc: "Every declaration names one licence",
    tooltip:
      "Collects the licence declared in the LICENSE file, package.json, composer.json, publiccode.yml, pyproject.toml, Cargo.toml, setup.cfg and the Nextcloud appinfo/info.xml, normalises each to its SPDX identifier and checks that they all name the same licence. Differing only in -only versus -or-later, or finding a single declaration, gives a warning.",
  },
  {
    icon: "©",
    label: "Copyright / IP owner",
    category: "Governance" as CriteriaCategory,
    desc: "Probable ownership disclosure",
    tooltip:
      "Detects probable copyright holder(s) from COPYRIGHT/NOTICE/LICENSE/README files and package metadata. If no explicit statement is found, it falls back to repository ownership metadata with lower confidence.",
  },
  {
    icon: "🏷️",
    label: "SPDX licence headers",
    category: "Governance" as CriteriaCategory,
    desc: "Source files carry an SPDX header",
    tooltip:
      "Clones the repository and counts the share of git-tracked source files whose first 30 lines carry an SPDX-License-Identifier header, or that REUSE.toml, .reuse/dep5 or a .license file covers. Stars: 100% five, 95% four, 80% three, 50% two, else one; these bands are the checker's own, the REUSE specification asks for every file. Four or five stars pass, three warn, fewer fail.",
  },
  {
    icon: "📋",
    label: "publiccode.yml",
    category: "Governance" as CriteriaCategory,
    desc: "Government reuse metadata file",
    tooltip:
      "A publiccode.yml file in the root of the repository provides standardised metadata (name, description, category, maintenance) used by government software catalogues across Europe.",
  },
  {
    icon: "🛠️",
    label: "Maintenance contract",
    category: "Governance" as CriteriaCategory,
    desc: "A valid maintenance contract",
    tooltip:
      "Reads maintenance from publiccode.yml. Passes only on maintenance under contract with at least one valid contractor: a name, a valid end date (until) that has not passed, and a valid email address if one is given. Any other declaration fails and says what is missing or invalid.",
  },
  {
    icon: "🐳",
    label: "Docker support",
    category: "Deployment & Operations" as CriteriaCategory,
    desc: "Dockerfile or compose available",
    tooltip:
      "Checks for Docker support in the source repository via Dockerfile and/or docker-compose files.",
  },
  {
    icon: "⚙️",
    label: "CI/CD configuration",
    category: "Deployment & Operations" as CriteriaCategory,
    desc: "Automated pipeline configuration",
    tooltip:
      "Checks whether the repository contains common CI/CD pipeline configuration, such as GitHub Actions, GitLab CI, CircleCI, Azure Pipelines, Bitbucket, or Jenkins.",
  },
  {
    icon: "📦",
    label: "Available Docker image",
    category: "Deployment & Operations" as CriteriaCategory,
    desc: "Published image location",
    tooltip:
      "Checks whether a Docker image location is provided (for example a container registry URL), so deployments can pull a ready-to-run image.",
  },
  {
    icon: "📄",
    label: "OpenAPI / API-first",
    category: "Architecture" as CriteriaCategory,
    desc: "Machine-readable API specification",
    tooltip:
      "An OpenAPI (Swagger) specification must be present so other services can integrate automatically. Checked via openapi.yaml/json or swagger.yaml/json in the repository.",
  },
  {
    icon: "🇳🇱",
    label: "NL API Design Rules",
    category: "Architecture" as CriteriaCategory,
    desc: "Conformance to Dutch government standards",
    tooltip:
      "API specifications must comply with the Common Ground API Design Rules (ADR), the Dutch government's standard for API design. Rules cover naming conventions, security, versioning, and more.",
  },
  {
    icon: "☸️",
    label: "Helm chart (Kubernetes)",
    category: "Deployment & Operations" as CriteriaCategory,
    desc: "K8s-deployable with best practices",
    tooltip:
      "Haven is the Dutch government standard for Kubernetes deployments. Charts must include resource limits, liveness/readiness probes, a security context, and NetworkPolicy manifests.",
  },
  {
    icon: "🧾",
    label: "SBOM",
    category: "Security" as CriteriaCategory,
    desc: "SPDX or CycloneDX inventory file",
    tooltip:
      "A Software Bill of Materials (SBOM) lists every dependency and its version. Common formats are SPDX (.spdx.json) and CycloneDX (.cdx.json / bom.xml). Currently a recommended — not mandatory — check. The checker checks that an SBOM is present, not what it lists.",
  },
  {
    icon: "🛡️",
    label: "Helm chart on Artifact Hub",
    category: "Security" as CriteriaCategory,
    desc: "Container images scanned, no critical vulnerabilities",
    tooltip:
      "For container components only. The Helm chart is registered on Artifact Hub, which scans its container images with Trivy. The latest version must have no critical vulnerabilities. Mandatory from 19 May 2027; until then a fail is a warning.",
  },
  {
    icon: "📚",
    label: "Documentation",
    category: "Governance" as CriteriaCategory,
    desc: "Docs in repo or external docs site",
    tooltip:
      "Documentation should be available for users and integrators. This checker looks for common docs files in the repository and optionally accepts a separate documentation site URL.",
  },
  {
    icon: "📝",
    label: "Changelog presence",
    category: "Governance" as CriteriaCategory,
    desc: "CHANGELOG or release notes present",
    tooltip:
      "A changelog helps users and integrators understand what changed between releases. The checker looks for common changelog or release notes files.",
  },
  {
    icon: "🧪",
    label: "Test suite presence",
    category: "Maintainability" as CriteriaCategory,
    desc: "Automated tests detected",
    tooltip:
      "Checks for common test directories, test file naming conventions, or test configuration files.",
  },
  {
    icon: "🧪",
    label: "Code coverage",
    category: "Maintainability" as CriteriaCategory,
    desc: "Coverage above 80%",
    tooltip:
      "Checks whether code coverage is reported and exceeds 80% based on available coverage reports.",
  },
  {
    icon: "📉",
    label: "Cyclomatic complexity",
    category: "Maintainability" as CriteriaCategory,
    desc: "Lizard analysis on target repo",
    tooltip:
      "Clones the analyzed repository and runs Lizard locally to measure cyclomatic complexity across supported languages.",
  },
  {
    icon: "⭐",
    label: "Maintainability (ISO 25010)",
    category: "Maintainability" as CriteriaCategory,
    desc: "1 to 5 star maintainability rating",
    tooltip:
      "Rates unit size, unit complexity, unit interfacing, duplication, module coupling and component structure from 1 to 5 stars, and estimates an overall maintainability rating. 4 stars or more passes, and is needed to be suitable for Common Ground.",
  },
  {
    icon: "⭐",
    label: "Maintainability (ISO 25010)",
    category: "Maintainability" as CriteriaCategory,
    desc: "1 to 5 star maintainability rating",
    tooltip:
      "Rates unit size, unit complexity, unit interfacing, duplication, module coupling and component structure from 1 to 5 stars, and estimates an overall maintainability rating. 4 stars or more passes.",
  },
  {
    icon: "⭐",
    label: "Maintainability, open track",
    category: "Maintainability" as CriteriaCategory,
    desc: "Open thresholds from a public benchmark",
    tooltip:
      "Rates unit size, unit complexity, unit interfacing, duplication, module coupling, component independence and component entanglement against open thresholds derived from a public benchmark of Common Ground and Developer Overheid repositories. Informative: shown next to the estimate and not counted.",
  },
  {
    icon: "📦",
    label: "Open Source Health",
    category: "Security" as CriteriaCategory,
    desc: "1 to 5 star rating of the dependencies",
    tooltip:
      "Rates the production dependencies from the lockfiles on known vulnerabilities (OSV.dev), freshness, activity, licence risk and dependency management, each from 0.5 to 5.5 (1 to 5 stars). 4 stars or more passes.",
    },
    {
    icon: "⚖️",
    label: "Test code ratio",
    category: "Maintainability" as CriteriaCategory,
    desc: "Test code vs production code, 1 to 5 stars",
    tooltip:
      "Counts code lines in test files and in production files of the cloned repository and rates the ratio: 120% or more is 5 stars, 100% is 4, 75% is 3, 25% is 2, lower is 1. A 100% test code ratio corresponds roughly to 80% coverage.",
    },
    {
    icon: "📑",
    label: "Duplication (open track)",
    category: "Maintainability" as CriteriaCategory,
    desc: "jscpd duplicated lines, informative",
    tooltip:
      "Runs jscpd on the production code per language and shows the share of duplicated lines and the largest clones. Informative: the raw figures are shown here and rated by \"Maintainability, open track\" when that rating is available.",
  },
  {
    icon: "🔗",
    label: "Coupling (open track)",
    category: "Maintainability" as CriteriaCategory,
    desc: "Module and component structure",
    tooltip:
      "Builds the module dependency graph with pdepend (PHP), grimp (Python) and dependency-cruiser (JavaScript, TypeScript, Vue) and shows module coupling, component independence, entanglement and cycles. Informative: the raw figures are shown here and rated by \"Maintainability, open track\" when that rating is available.",
  },
  {
    icon: "🛡️",
    label: "OWASP Secure Coding",
    category: "Security" as CriteriaCategory,
    desc: "Heuristic secure code scan",
    tooltip:
      "Performs a heuristic static scan for common risky coding patterns aligned with OWASP secure coding concerns, such as eval usage, weak hashes, disabled TLS verification, or hardcoded secrets.",
  },
  {
    icon: "🤝",
    label: "Contributing guide",
    category: "Governance" as CriteriaCategory,
    desc: "CONTRIBUTING.md present",
    tooltip:
      "Checks whether a CONTRIBUTING.md-style file exists, so external contributors know how to propose and submit changes.",
  },
  {
    icon: "🛡️",
    label: "Code of Conduct",
    category: "Governance" as CriteriaCategory,
    desc: "CODE_OF_CONDUCT.md present",
    tooltip:
      "Checks whether a Code of Conduct file exists, documenting expected behavior and incident reporting for contributors.",
  },
  {
    icon: "📈",
    label: "Project health",
    category: "Governance" as CriteriaCategory,
    desc: "CHAOSS activity metrics, shown without stars",
    tooltip:
      "Shows six CHAOSS metrics from the GitHub or GitLab API: the bus factor, the spread over organisations, the change request closure ratio, the time to a first response on change requests and issues, and the release frequency. Informative: it does not count in any rating.",
  },
  {
    icon: "🔒",
    label: "Security policy",
    category: "Security" as CriteriaCategory,
    desc: "SECURITY.md present",
    tooltip:
      "Checks whether a SECURITY.md file exists, explaining how vulnerabilities should be reported privately and how security handling works.",
  },
  {
    icon: "🔑",
    label: "No committed secrets",
    category: "Security" as CriteriaCategory,
    desc: "Gitleaks scan of the working tree",
    tooltip:
      "Scans the cloned repository with gitleaks for committed secrets such as API keys, tokens and private keys. The project's own .gitleaks.toml allowlist is honoured. Findings show the rule and location only, never the secret.",
    },
    {
    icon: "⭐",
    label: "OpenSSF Scorecard",
    category: "Security" as CriteriaCategory,
    desc: "Scorecard rated 1 to 5 stars",
    tooltip:
      "Reads the repository's OpenSSF Scorecard (0 to 10) from the public Scorecard API, GitHub repositories only. The checker's own bands turn it into stars: 9+ is 5, 7+ is 4, 5+ is 3, 3+ is 2, lower is 1. 4 or 5 stars pass, 3 warns, fewer fail.",
  },
  {
    icon: "🔢",
    label: "Semantic Versioning",
    category: "Deployment & Operations" as CriteriaCategory,
    desc: "Version follows semver format",
    tooltip:
      "Checks whether the detected repository version follows semantic versioning (MAJOR.MINOR.PATCH), optionally with prerelease/build metadata.",
  },
];


// Collapsible disclaimer component
function Disclaimer() {
  const [open, setOpen] = useState(true);
  return (
    <div className={`transition-all duration-200 mb-6 ${open ? "" : "opacity-70"}`}>
      <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-300 rounded-xl p-4">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-yellow-600" />
        <div className="flex-1">
          <button
            className="tap-target float-right -my-3 -mr-2 inline-flex min-w-[44px] items-center justify-center lg:my-0 lg:mr-0 lg:min-w-0 text-xs text-yellow-700 underline hover:text-yellow-900"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            {open ? "Hide" : "Show"}
          </button>
          {open && (
            <div>
              <span className="font-semibold">Disclaimer:</span> The criteria and checks in this tool are <b>not representative or normative</b>. False positives and false negatives are possible because tests are implemented in a rudimentary way. Use results for indicative purposes only.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [report, setReport] = useState<CheckReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [requirementLevelsByCheckId, setRequirementLevelsByCheckId] = useState<
    Record<string, RequirementLevelLabel>
  >(DEFAULT_REQUIREMENT_LEVEL_BY_CHECK_ID);
  const [progress, setProgress] = useState<{ step: string; pct: number }>({
    step: "",
    pct: 0,
  });

  useEffect(() => {
    console.log("HomePage mounted");
    let cancelled = false;

    async function loadRequirementLevels() {
      try {
        const data = await getAdminScoring();

        if (cancelled || !data.criterionRequirementLevels) return;

        setRequirementLevelsByCheckId({
          ...DEFAULT_REQUIREMENT_LEVEL_BY_CHECK_ID,
          ...data.criterionRequirementLevels,
        });
      } catch {
        // Ignore failures and keep default requirement levels.
      }
    }

    void loadRequirementLevels();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCheck(
    url: string,
    helmChartLocations: string[],
    documentationLocations: string[],
    dockerLocations: string[],
    apiSpecificationLocations: string[],
    isRegister: boolean,
    ref: string
  ) {
    console.log("HomePage handleCheck", {
      url,
      helmChartLocations,
      documentationLocations,
      dockerLocations,
      apiSpecificationLocations,
      isRegister,
    });
    setLoading(true);
    setError(null);
    setReport(null);
    setProgress({ step: "Starting analysis…", pct: 0 });

    try {
      const result = await streamCheck(
        {
          repoUrl: url,
          helmChartLocations,
          documentationLocations,
          dockerLocations,
          apiSpecificationLocations,
          isRegister,
          ...(ref ? { ref } : {}),
        },
        (step, pct) => {
          setProgress({ step, pct });
        }
      );

      setReport(result);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error — could not reach the server."
      );
    } finally {
      setLoading(false);
    }
  }

  const passCount =
    report?.results.filter((r) => r.status === "pass").length ?? 0;
  const warnCount =
    report?.results.filter((r) => r.status === "warn").length ?? 0;
  const failCount =
    report?.results.filter((r) => r.status === "fail").length ?? 0;
  const publiccodeData = report?.results.find((r) => r.id === "publiccode")?.publiccode;

  return (
    <main className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-4xl mx-auto px-4 pt-10">
        <Disclaimer />
        {/* Hero */}
        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-cg-blue">
            Common Ground Component Checker
          </h2>
          <p className="text-gray-600 max-w-2xl">
            Enter the URL of a public GitHub or GitLab repository to automatically verify
            whether the component meets Common Ground standards — used by Dutch
            municipalities for open, reusable software.
          </p>
        </section>

        {/* Criteria overview by category */}
        <section>
          <div className="space-y-6">
            {CATEGORY_ORDER.map((category) => {
              const criteria = CRITERIA_OVERVIEW.filter(
                (item) => item.category === category
              );

              return (
                <div
                  key={category}
                  className="rounded-3xl border border-gray-200 bg-gray-50 p-4 shadow-sm"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-gray-900">
                        {category}
                      </h3>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {criteria.map((c) => {
                      const checkId = CHECK_ID_BY_CRITERION_LABEL[c.label];
                      const requirementLevel =
                        requirementLevelsByCheckId[checkId] ?? "informative";

                      return (
                        <div
                          key={c.label}
                          className="group relative rounded-3xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                        >
                          <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="rounded-2xl bg-gray-100 p-2 text-lg">
                                {c.icon}
                              </span>
                              <div className="min-w-0">
                                <p className="font-semibold text-gray-900">{c.label}</p>
                                <p className="text-[11px] text-gray-500 mt-1">{c.desc}</p>
                                {c.extra && (
                                  <p className="text-[10px] text-gray-400 mt-2">
                                    {c.extra}
                                  </p>
                                )}
                              </div>
                            </div>
                            <span
                              className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${getRequirementBadgeClass(
                                requirementLevel
                              )}`}
                            >
                              {formatRequirementLabel(requirementLevel)}
                            </span>
                          </div>
                          <span
                            role="tooltip"
                            className="pointer-events-none absolute inset-x-4 top-full z-40 mt-2 hidden sm:inset-x-auto sm:left-1/2 sm:w-72 rounded-lg bg-gray-900 px-3 py-2 text-xs text-white shadow-lg group-hover:block"
                          >
                            {c.tooltip}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Form */}
        <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6">
          <CheckerForm onSubmit={handleCheck} loading={loading} />
        </section>

        {/* Progress bar */}
        {loading && (
          <section className="py-10">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-700 font-medium">{progress.step}</span>
                <span className="text-cg-blue font-semibold tabular-nums">
                  {progress.pct}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-2.5 rounded-full bg-cg-lightblue transition-all duration-500 ease-out"
                  style={{ width: `${progress.pct}%` }}
                />
              </div>
              <p className="text-xs text-gray-400">
                Analysing repository — this may take a moment for complexity analysis…
              </p>
            </div>
          </section>
        )}

        {/* Error */}
        {error && !loading && (
          <section className="flex items-start gap-3 bg-red-50 border border-red-300 rounded-xl p-5 text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </section>
        )}

        {/* Results */}
        {report && !loading && (
          <section className="space-y-6">
            {/* Summary header */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <RatingSummary
                  rating={report.rating ?? null}
                  endorsement={report.endorsement}
                  score={report.score}
                />
                <div className="flex-1 w-full space-y-3">
                  {report.notMeasured?.length > 0 && (
                    <p role="status" className="text-sm rounded-lg border border-amber-300 bg-amber-50 text-amber-800 px-3 py-2">
                      Incomplete score: {report.notMeasured.length} mandatory criteria could not be measured and are
                      left out: {report.notMeasured.join(", ")}.
                    </p>
                  )}
                  <RepoMeta
                    owner={report.owner}
                    repo={report.repo}
                    repoMeta={report.repoMeta}
                  />
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span className="text-green-600 font-semibold">
                      ✓ {passCount} passed
                    </span>
                    {warnCount > 0 && (
                      <span className="text-yellow-600 font-semibold">
                        ⚠ {warnCount} warnings
                      </span>
                    )}
                    {failCount > 0 && (
                      <span className="text-red-600 font-semibold">
                        ✗ {failCount} failed
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">
                    Checked at{" "}
                    {formatDateTime(report.checkedAt)} —{" "}
                    <ScannedRef
                      scannedRef={report.scannedRef ?? report.repoMeta.defaultBranch}
                      kind={report.scannedRefKind}
                      commit={report.scannedCommit}
                      warning={report.scanRefWarning}
                    />
                  </p>
                  <p className="text-xs text-gray-400">{checklistVersionLabel(report.checklistVersion)}</p>
                  <div className="flex flex-wrap items-center gap-x-4 text-xs">
                    <Link
                      href={`/history/${encodeURIComponent(report.owner)}/${encodeURIComponent(report.repo)}`}
                      className="tap-target inline-flex items-center text-cg-lightblue hover:underline"
                    >
                      View repository history
                    </Link>
                    <Link href="/history" className="tap-target inline-flex items-center text-cg-lightblue hover:underline">
                      Search history
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        setExportingPdf(true);
                        try {
                          await exportAnalysisReportAsPdf(report);
                        } finally {
                          setExportingPdf(false);
                        }
                      }}
                      disabled={exportingPdf}
                      className="tap-target inline-flex items-center text-cg-lightblue hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {exportingPdf ? "Exporting PDF…" : "Export analysis as PDF"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {publiccodeData && <PublicCodeSection data={publiccodeData} />}

            <IssueBlocks
              results={report.results}
              rating={report.rating ?? null}
              endorsement={report.endorsement}
            />

            <CategoryRatings
              results={report.results}
              categoryRatings={report.categoryRatings ?? {}}
              aspectRatings={report.aspectRatings ?? {}}
            />

            {/* Individual results */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-3 text-gray-500">
                <ClipboardList className="w-4 h-4" />
                <h3 className="font-semibold text-sm uppercase tracking-wide">
                  Detailed results — click a row to expand
                </h3>
              </div>
              <div className="mb-3 flex flex-wrap gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full border border-green-300 text-green-700 bg-green-50 font-semibold uppercase tracking-wide">
                  Pass
                </span>
                <span className="px-2 py-0.5 rounded-full border border-yellow-300 text-yellow-700 bg-yellow-50 font-semibold uppercase tracking-wide">
                  Warning
                </span>
                <span className="px-2 py-0.5 rounded-full border border-red-300 text-red-700 bg-red-50 font-semibold uppercase tracking-wide">
                  Fail
                </span>
                <span className="px-2 py-0.5 rounded-full border border-red-300 text-red-700 bg-red-50 font-semibold uppercase tracking-wide">
                  Mandatory
                </span>
                <span className="px-2 py-0.5 rounded-full border border-amber-300 text-amber-700 bg-amber-50 font-semibold uppercase tracking-wide">
                  Recommended
                </span>
                <span className="px-2 py-0.5 rounded-full border border-blue-300 text-blue-700 bg-blue-50 font-semibold uppercase tracking-wide">
                  High confidence
                </span>
                <span className="px-2 py-0.5 rounded-full border border-blue-300 text-blue-700 bg-blue-50/70 font-semibold uppercase tracking-wide">
                  Medium confidence
                </span>
                <span className="px-2 py-0.5 rounded-full border border-blue-200 text-blue-600 bg-blue-50/40 font-semibold uppercase tracking-wide">
                  Low confidence
                </span>
              </div>
              <p className="mb-3 text-xs text-gray-500">
                Confidence indicates how strong the ownership evidence is: high = explicit legal statement, medium = manifest metadata, low = repository-owner fallback or weak evidence.
              </p>
              <div className="space-y-2">
                {CATEGORY_ORDER.map((category) => {
                  const sortedResults = report.results
                    .filter((r) => RESULT_CATEGORY_BY_ID[r.id] === category)
                    .sort((a, b) => {
                      const indexA = RESULT_ORDER_BY_ID.indexOf(a.id);
                      const indexB = RESULT_ORDER_BY_ID.indexOf(b.id);
                      const safeIndexA = indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA;
                      const safeIndexB = indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB;
                      return safeIndexA - safeIndexB;
                    });

                  return sortedResults.length > 0 ? (
                    <div key={category}>
                      <div className="flex items-center gap-3 mt-4 mb-2">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          {category}
                        </h4>
                        <RatingBadge
                          rating={report.categoryRatings?.[category] ?? null}
                          label={`${category} rating`}
                        />
                      </div>
                      <div className="space-y-2">
                        {sortedResults.map((r) => (
                          <ResultCard key={r.id} {...r} />
                        ))}
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            </div>

            {/* Disclaimer */}
            <p className="text-xs text-gray-400 text-center">
              Automated analysis only — results are indicative. Some criteria
              (e.g. architecture) require manual review. For official
              certification, contact{" "}
              <a
                href="https://commonground.nl"
                className="underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                commonground.nl
              </a>
              .
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
