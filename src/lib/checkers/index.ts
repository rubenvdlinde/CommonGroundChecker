import { resolveRepositoryContext } from "../providers";
import type { CheckReport, CheckResult } from "../types";
import type { RepoContext } from "../providers/types";
import { checkOpenApi } from "./openapi";
import { checkLicense } from "./license";
import { analysePublicCode } from "./publiccode";
import { checkDocker } from "./docker";
import { checkDockerImage, findDeclaredImages, isImageDeclarationFile } from "./dockerImage";
import { confirmImageCandidates, findImageCandidates, imageTextFiles } from "../containerImages";
import { checkCiConfig } from "./ciConfig";
import { checkFiveLayer } from "./fiveLayer";
import { checkHelmChart } from "./helmchart";
import { checkSbom } from "./sbom";
import { checkArtifactHub } from "./artifactHub";
import { checkDocumentation } from "./documentation";
import { checkChangelog } from "./changelog";
import { checkMaintenance } from "./maintenance";
import { checkContributing } from "./contributing";
import { checkCodeOfConduct } from "./codeofconduct";
import { checkSecurity } from "./security";
import { checkTests } from "./tests";
import { checkComplexity } from "./complexity";
import { checkMaintainability } from "./maintainability";
import { checkOpenSourceHealth } from "./openSourceHealth";
import { checkTestCodeRatio } from "./testCodeRatio";
import { checkSize } from "./size";
import { checkDuplication } from "./duplication";
import { checkSonarQube } from "./sonarqube";
import { checkCoupling } from "./coupling";
import { measureOpenTrack, rateOpenTrack, withOpenTrackExtras } from "./openTrack";
import { checkCodeMetrics } from "./codeMetrics";
import { checkCoverage } from "./coverage";
import { checkAdrValidator } from "./adrValidator";
import { checkSourceCode } from "./sourcecode";
import { checkSemver } from "./semver";
import { checkCopyrightOwner } from "./copyrightOwner";
import { checkOwaspSecureCoding } from "./owaspSecureCoding";
import { checkEuplLicense } from "./eupl";
import { checkLicenceConsistency } from "./licenceConsistency";
import { checkSpdxHeaders } from "./spdxHeaders";
import { checkSecretScanning } from "./secretScanning";
import { checkOpenSsfScorecard } from "./openssfScorecard";
import { checkProjectHealth } from "./projectHealth";
import { checkUsage } from "./usage";
import { checkStandards } from "./standards";
import {
  getActiveScoringConfig,
  type ActiveScoringConfig,
} from "./config";
import { derivedStarRating } from "../stars";
import { computeEndorsement, computeRatings } from "../ratings";
import { resolveScanRef } from "../scanRef";
import {
  CATEGORY_WEIGHTS,
  CHECKLIST_VERSION,
  RESULT_CATEGORY_BY_ID,
  upcomingMandatoryFrom,
  withTransition,
  type CriteriaCategory,
} from "../criteria";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

interface CommandResult {
  code: number;
  stdout: string;
  stderr: string;
}

function runCommand(command: string, args: string[], env?: Partial<NodeJS.ProcessEnv>): Promise<CommandResult> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, ...env },
    });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });

    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });

    child.on("error", (error) => {
      resolve({
        code: 127,
        stdout,
        stderr: `${stderr}\n${error.message}`,
      });
    });

    child.on("close", (code) => {
      resolve({
        code: code ?? 1,
        stdout,
        stderr,
      });
    });
  });
}

export type ProgressCallback = (step: string, pct: number) => void;

/** Evidence lines kept per result, so a report stays small enough to store. */
export const MAX_EVIDENCE_LINES = 50;

function capEvidence(evidence?: string[]): string[] | undefined {
  if (!evidence || evidence.length <= MAX_EVIDENCE_LINES) return evidence;
  return [
    ...evidence.slice(0, MAX_EVIDENCE_LINES),
    `... and ${evidence.length - MAX_EVIDENCE_LINES} more`,
  ];
}

export interface RunChecksOptions {
  helmChartLocations?: string[];
  documentationLocations?: string[];
  dockerLocations?: string[];
  apiSpecificationLocations?: string[];
  isRegister?: boolean;
  /** Scan this checkout in place instead of cloning the repository */
  localRepoPath?: string;
  /** Use this scoring configuration instead of the one served by the API */
  scoringConfig?: ActiveScoringConfig;
  /** Branch or tag to scan, or `latest-release`; the default branch when unset. */
  ref?: string | null;
  /** The time the check runs at; decides which criteria are still in their transition period */
  now?: Date;
  /** The repository's own labels for the SLA times, on top of GitHub's default labels */
  slaLabels?: Record<string, string> | null;
}

export async function runChecks(
  repoUrl: string,
  options?: RunChecksOptions,
  onProgress?: ProgressCallback,
): Promise<CheckReport> {
  const context = resolveRepositoryContext(repoUrl);
  if (!context) throw new Error("Invalid repository URL.");
  return runChecksOnContext(context, options, onProgress);
}

export async function runChecksOnContext(
  context: RepoContext,
  options?: RunChecksOptions,
  onProgress?: ProgressCallback,
): Promise<CheckReport> {
  const { provider, owner, repo } = context;

  // Fetch repo metadata first (needed to know default branch)
  onProgress?.("Fetching repository metadata...", 15);
  const meta = await provider.getRepoMeta(context);
  context.defaultBranch = String(meta.default_branch ?? "main");

  const scanned = await resolveScanRef(context, context.defaultBranch, options?.ref ?? null);
  // The commit pins the tree and every file read to one snapshot of the ref.
  context.ref = scanned.commit ?? scanned.ref;

  onProgress?.("Loading repository file tree...", 30);
  const [tree, versionInfo] = await Promise.all([
    provider.getRepoTree(context, context.ref),
    provider.getRepoVersion(context),
  ]);

  const version = versionInfo.version;
  const activeScoringConfig = options?.scoringConfig ?? await getActiveScoringConfig();
  const scoringConfig = activeScoringConfig.config;
  const isRegister = options?.isRegister === true;
  const checkedAt = options?.now ?? new Date();

  let tempRoot: string | undefined;
  let localRepoPath: string | undefined;

  try {
    const cloneUrl = provider.getCloneUrl(context);
    if (options?.localRepoPath) {
      localRepoPath = options.localRepoPath;
    } else {
      tempRoot = await mkdtemp(path.join(os.tmpdir(), "cgchecker-repo-"));
      localRepoPath = path.join(tempRoot, "repo");
      const clone = await runCommand(
        "git",
        ["clone", "--depth", "1", "--branch", scanned.ref, cloneUrl, localRepoPath],
        { GIT_LFS_SKIP_SMUDGE: "1" }
      );

      if (clone.code !== 0) {
        localRepoPath = undefined;
      }
    }

    const openApiCheckPromise: Promise<CheckResult> = isRegister
    ? checkOpenApi(context, tree, options?.apiSpecificationLocations ?? [])
    : Promise.resolve({
        id: "openapi",
        title: "API-first / OpenAPI Specification",
        description:
          "The component must expose a machine-readable OpenAPI (or Swagger) specification.",
        status: "pass",
        message:
          "Component is not marked as a register; OpenAPI specification check is not required.",
        evidence: [],
        referenceUrl: "https://commonground.nl/cms/view/54476259/api-designrules",
      });

  const helmChartPromise = checkHelmChart(context, tree, options?.helmChartLocations ?? []);

  // Kick off network-dependent and slow checks immediately so they run concurrently
  const networkChecksPromise = Promise.all([
    openApiCheckPromise,
    checkLicense(context, meta, tree),
    checkCopyrightOwner(context, meta, tree),
    analysePublicCode(context, tree),
    checkMaintenance(context, tree),
    checkFiveLayer(context, tree, meta),
    helmChartPromise,
    checkLicenceConsistency(context, tree),
    checkOpenSsfScorecard(context),
    checkProjectHealth(context, meta, checkedAt, {
      kpiTargets: scoringConfig.kpiTargets,
      slaTerms: scoringConfig.slaTerms,
      slaLabels: options?.slaLabels,
    }),
    checkStandards(context, tree, options?.apiSpecificationLocations ?? []),
  ]);
  const usagePromise = networkChecksPromise.then(([, , , publiccodeAnalysis]) =>
    checkUsage(context, meta, tree, publiccodeAnalysis.result.publiccode, {
      dockerLocations: options?.dockerLocations,
    })
  );
  const complexityPromise = checkComplexity(
    owner,
    repo,
    scoringConfig.complexityThreshold,
    scoringConfig.complexityMaxCcnThreshold,
    localRepoPath,
    cloneUrl,
    scanned.ref
  );
  const maintainabilityPromise = checkMaintainability(localRepoPath);
  const couplingPromise = checkCoupling(localRepoPath);
  const openSourceHealthPromise = checkOpenSourceHealth(localRepoPath);
  const testCodeRatioPromise = checkTestCodeRatio(localRepoPath);
  const sizePromise = checkSize(localRepoPath);
  const duplicationPromise = checkDuplication(localRepoPath);
  const sonarQubePromise = checkSonarQube(context, tree);
  const openTrackPromise = measureOpenTrack(localRepoPath);
  const codeMetricsPromise = checkCodeMetrics(owner, repo, localRepoPath, cloneUrl, scanned.ref);
  const owaspSecureCodingPromise = checkOwaspSecureCoding(context, tree, localRepoPath);
  const spdxHeadersPromise = checkSpdxHeaders(localRepoPath);
  const secretScanningPromise = checkSecretScanning(localRepoPath);
  const adrValidatorPromise = checkAdrValidator(
    owner,
    repo,
    context.projectPath,
    context.provider.id,
    context.ref,
    tree,
    options?.apiSpecificationLocations ?? [],
    scoringConfig.spectralRulesetSource
  );

  // Instant checks — synchronous pure functions on the tree array
  onProgress?.("Running code structure checks...", 45);
  let sourcecode = checkSourceCode(tree);
  const docker = checkDocker(tree, repo);
  const declarationFiles = await Promise.all(
    tree.filter(isImageDeclarationFile).slice(0, 20).map(async (filePath) => ({
      path: filePath,
      content: (await provider.getFileContent(context, filePath)) ?? "",
    }))
  );
  const imageTexts = await Promise.all(
    imageTextFiles(tree).map(async (filePath) => ({
      path: filePath,
      content: (await provider.getFileContent(context, filePath)) ?? "",
    }))
  );
  const dockerimage = checkDockerImage(
    options?.dockerLocations ?? [],
    findDeclaredImages(declarationFiles, owner, repo),
    await confirmImageCandidates(findImageCandidates(imageTexts, owner, repo))
  );
  const artifactHubPromise = helmChartPromise.then((helmChart) =>
    checkArtifactHub(context, tree, {
      dockerImage: dockerimage,
      helmChart,
      helmChartLocations: options?.helmChartLocations ?? [],
      now: checkedAt,
    })
  );
  const cicd = checkCiConfig(tree);
  const sbom = await checkSbom(context, tree);
  const documentation = checkDocumentation(tree, options?.documentationLocations ?? []);
  const changelog = checkChangelog(tree);
  const tests = checkTests(tree);
  const coverage = await checkCoverage(context, tree);
  const contributing = checkContributing(tree);
  const codeofconduct = checkCodeOfConduct(tree);
  const security = checkSecurity(tree);
  const semver = checkSemver(version);

  // Instant checks done; emit next step while slower checks complete in parallel
  onProgress?.("Analysing API specs, licence & deployment files...", 60);
  const [[openapi, license, copyrightowner, publiccodeAnalysis, maintenance, fivelayer, helmchart, licenceconsistency, openssfscorecard, projecthealth, standards], complexity, maintainability, openTrackMeasurement, opensourcehealth, testcoderatio, size, duplication, sonarqube, coupling, codemetrics, owaspsecurecoding, secretscanning, adrvalidator, spdxheaders, usage, artifacthub] = await Promise.all([
    networkChecksPromise,
    complexityPromise,
    maintainabilityPromise,
    openTrackPromise,
    openSourceHealthPromise,
    testCodeRatioPromise,
    sizePromise,
    duplicationPromise,
    sonarQubePromise,
    couplingPromise,
    codeMetricsPromise,
    owaspSecureCodingPromise,
    secretScanningPromise,
    adrValidatorPromise,
    spdxHeadersPromise,
    usagePromise,
    artifactHubPromise,
  ]);
  const publiccode = publiccodeAnalysis.result;

  // Always merge code metrics into Actual Source Code result if available
  if (sourcecode && codemetrics) {
    const metricsMsg = codemetrics.message || "";
    let lines = null, funcs = null, files = null;
    const match = metricsMsg.match(/([\d,]+) lines of code, ([\d,]+) functions across ([\d,]+) files/);
    if (match) {
      lines = match[1];
      funcs = match[2];
      files = match[3];
    }
    let metricsSummary = "";
    if (lines && funcs && files) {
      metricsSummary = `Code metrics: ${lines} lines of code, ${funcs} functions, ${files} files analyzed.`;
    } else if (metricsMsg) {
      metricsSummary = `Code metrics: ${metricsMsg}`;
    }
    sourcecode = {
      ...sourcecode,
      // Only show the code metrics summary, not the original file count
      message: metricsSummary ? metricsSummary : sourcecode.message,
      evidence: [
        ...(sourcecode.evidence || []),
        ...(codemetrics.evidence || []),
      ],
    };
  }
  const eupllicense = checkEuplLicense(meta, license.message);

  onProgress?.("Calculating compliance score...", 90);

  const opentrack = rateOpenTrack(openTrackMeasurement);
  // The open track is rated again with the measures other checks report, such as duplication.
  const results = withOpenTrackExtras([
    sourcecode,
    openapi,
    license,
    eupllicense,
    licenceconsistency,
    copyrightowner,
    spdxheaders,
    publiccode,
    maintenance,
    docker,
    dockerimage,
    cicd,
    sbom,
    artifacthub,
    documentation,
    changelog,
    tests,
    coverage,
    complexity,
    maintainability,
    ...(sonarqube ? [sonarqube] : []),
    opentrack,
    coupling,
    opensourcehealth,
    testcoderatio,
    size,
    duplication,
    // codemetrics is now merged into sourcecode, so do not include separately
    owaspsecurecoding,
    adrvalidator,
    contributing,
    codeofconduct,
    security,
    secretscanning,
    openssfscorecard,
    semver,
    fivelayer,
    helmchart,
    projecthealth,
    usage,
    standards,
  ], openTrackMeasurement);

  const categoryAggregates = results.reduce(
    (acc, result) => {
      const requirementLevel =
        scoringConfig.criterionConfigByCheckId[result.id]?.requirementLevel ??
        "recommended";
      // "info" means the criterion could not be measured, so it neither adds nor costs points.
      if (
        requirementLevel !== "mandatory" ||
        result.status === "info" ||
        result.notApplicable ||
        upcomingMandatoryFrom({ id: result.id, requirementLevel }, checkedAt) !== null
      ) {
        return acc;
      }

      const criterionWeight =
        scoringConfig.criterionConfigByCheckId[result.id]?.weight ?? 1;
      const weight = Math.max(0, criterionWeight);
      if (weight === 0) {
        return acc;
      }

      const category = RESULT_CATEGORY_BY_ID[result.id] as CriteriaCategory | undefined;
      if (!category) {
        return acc;
      }

      const statusScore = scoringConfig.statusScoreByStatus[result.status] ?? 0;
      const existing = acc[category] ?? { weightedScoreSum: 0, totalWeight: 0 };
      return {
        ...acc,
        [category]: {
          weightedScoreSum: existing.weightedScoreSum + statusScore * weight,
          totalWeight: existing.totalWeight + weight,
        },
      };
    },
    {} as Record<CriteriaCategory, { weightedScoreSum: number; totalWeight: number }>
  );

  const effectiveCategoryWeights =
    scoringConfig.categoryWeights ?? CATEGORY_WEIGHTS;

  const categoryScores = Object.entries(categoryAggregates).map(
    ([category, aggregate]) => ({
      category: category as CriteriaCategory,
      score:
        aggregate.totalWeight > 0
          ? aggregate.weightedScoreSum / aggregate.totalWeight
          : 0,
      categoryWeight: effectiveCategoryWeights[category as CriteriaCategory] ?? 0,
    })
  );

  const totalCategoryWeight = categoryScores.reduce(
    (sum, category) => sum + category.categoryWeight,
    0
  );
  const weightedCategoryScore = categoryScores.reduce(
    (sum, category) => sum + category.score * category.categoryWeight,
    0
  );

  const baseScore = totalCategoryWeight > 0
    ? Math.round((weightedCategoryScore / totalCategoryWeight) * 100)
    : 0;
  const score = Math.min(100, baseScore);
  const notMeasured = results
    .filter(
      (result) =>
        result.status === "info" &&
        scoringConfig.criterionConfigByCheckId[result.id]?.requirementLevel === "mandatory"
    )
    .map((result) => result.title);

  const resultsWithRequirementLevels = results.map((result) =>
    withTransition(
      {
        ...result,
        requirementLevel:
          scoringConfig.criterionConfigByCheckId[result.id]?.requirementLevel ??
          "recommended",
        evidence: capEvidence(result.evidence),
      },
      checkedAt
    )
  );
  // Rated before the status stars are filled in, so a criterion without a scale is rated from its status.
  const { rating, categoryRatings, aspectRatings } = computeRatings(resultsWithRequirementLevels, scoringConfig);
  const endorsement = computeEndorsement(resultsWithRequirementLevels, rating, scoringConfig);
  // An informative criterion is not rated, so it gets no stars from its status.
  const resultsWithStars = resultsWithRequirementLevels.map((result) => ({
    ...result,
    starRating: derivedStarRating(result),
  }));

  return {
    repoUrl: context.repoUrl,
    owner,
    repo,
    checkedAt: checkedAt.toISOString(),
    scoringConfigId: activeScoringConfig.id,
    checklistVersion: CHECKLIST_VERSION,
    score,
    rating,
    categoryRatings,
    aspectRatings,
    endorsement,
    notMeasured,
    results: resultsWithStars,
    scannedRef: scanned.ref,
    scannedRefKind: scanned.kind,
    scannedCommit: scanned.commit,
    ...(scanned.warning ? { scanRefWarning: scanned.warning } : {}),
    repoMeta: {
      description: meta.description ?? null,
      language: meta.language ?? null,
      stars: meta.stargazers_count ?? 0,
      forks: meta.forks_count ?? 0,
      defaultBranch: meta.default_branch ?? "main",
      topics: meta.topics ?? [],
      license: meta.license?.name ?? null,
      version,
      versionEvidence: versionInfo.evidence,
      ...publiccodeAnalysis.details,
    },
  };
  } finally {
    if (tempRoot) {
      await rm(tempRoot, { recursive: true, force: true });
    }
  }
}
