import { resolveRepositoryContext } from "../providers";
import type { CheckReport, CheckResult } from "../types";
import type { RepoContext, RepositoryRelease } from "../providers/types";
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
import { checkDocumentationQuality, docsSiteCandidates, storedDocumentationSignals } from "./documentation";
import { collectDocumentationSignals, readDocumentationSignals, type DocumentationSignals } from "../documentation/signals";
import { checkDocsLinks } from "../documentation/links";
import { checkChangelog } from "./changelog";
import { checkMaintenance } from "./maintenance";
import { checkContributing } from "./contributing";
import { checkCodeOfConduct } from "./codeofconduct";
import { checkLicenceFile, checkPubliccodeFile, checkReadme } from "./repositoryFiles";
import { LAUNCH_CHECKLIST_CHECK_IDS, checkLaunchChecklist, readLaunchChecklistFiles } from "./launchChecklist";
import { withRuleCounting } from "../developerOverheid/counting";
import { checkSecurity } from "./security";
import { checkTests } from "./tests";
import { checkComplexity } from "./complexity";
import { checkMaintainability } from "./maintainability";
import { checkTestCodeRatio } from "./testCodeRatio";
import { checkOpenSourceHealth } from "./openSourceHealth";
import { checkSize } from "./size";
import { checkDuplication } from "./duplication";
import { checkSonarQube } from "./sonarqube";
import { checkCoupling } from "./coupling";
import { measureOpenTrack, rateOpenTrack, withOpenTrackExtras, type OpenTrackMeasurement } from "./openTrack";
import { checkCodeMetrics } from "./codeMetrics";
import { checkCoverage } from "./coverage";
import { checkAdrValidator } from "./adrValidator";
import { checkSourceCode } from "./sourcecode";
import { checkSemver } from "./semver";
import { checkCopyrightOwner } from "./copyrightOwner";
import { checkOwaspSecureCoding } from "./owaspSecureCoding";
import { checkEuplLicense } from "./eupl";
import { checkUsage } from "./usage";
import { USAGE_CHECK_ID } from "../usage";
import { checkProjectHealth } from "./projectHealth";
import { checkStandards } from "./standards";
import { checkLicenceConsistency } from "./licenceConsistency";
import { checkSpdxHeaders } from "./spdxHeaders";
import { checkSecretScanning } from "./secretScanning";
import { checkOpenSsfScorecard } from "./openssfScorecard";
import { AI_READINESS_CHECK_IDS, checkAiReadiness } from "./aiReadiness";
import { checkSovereignty, storedCodeSignals } from "../sovereignty/check";
import { checkSfpc, storedRepoSignals } from "../sfpc/check";
import { readRepoSignals, type RepoSignals } from "../sfpc/repoSignals";
import { readCodeSignals, type CodeSignals } from "../sovereignty/codeSignals";
import { hostOf } from "../sovereignty/regions";
import { checkDeclarations } from "./declarations";
import { checkFeatures } from "./features";
import { loadDeclarations, readDeclarationFiles } from "../declarations";
import { checkPerformance } from "../performance/check";
import type { PerformanceFile } from "../performance/types";
import {
  getActiveScoringConfig,
  type ActiveScoringConfig,
} from "./config";
import { derivedStarRating } from "../stars";
import { computeEndorsement, computeRatings } from "../ratings";
import { resolveScanRef } from "../scanRef";
import { checkerFingerprint } from "../checkerFingerprint";
import {
  decideScanMode,
  inputsFingerprint,
  readFullScanIntervalDays,
  type PreviousAnalysis,
} from "../incremental";
import {
  CATEGORY_WEIGHTS,
  CHECKLIST_VERSION,
  RESULT_CATEGORY_BY_ID,
  upcomingMandatoryFrom,
  withTransition,
  type CountedCategory,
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

/** The newest release that is not a draft or a pre-release, or null. */
export function latestRelease(releases: RepositoryRelease[]): { tag: string; publishedAt: string } | null {
  const published = releases.filter(
    (release): release is RepositoryRelease & { publishedAt: string } =>
      !release.draft && !release.prerelease && !!release.publishedAt && Number.isFinite(Date.parse(release.publishedAt))
  );
  if (published.length === 0) return null;
  const newest = published.reduce((a, b) => (Date.parse(b.publishedAt) > Date.parse(a.publishedAt) ? b : a));
  return { tag: newest.tag, publishedAt: newest.publishedAt };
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
  /** The repository's own labels for the SLA times, on top of GitHub's default labels */
  slaLabels?: Record<string, string> | null;
  /** Branch or tag to scan, or `latest-release`; the default branch when unset. */
  ref?: string | null;
  /** The time the check runs at; decides which criteria are still in their transition period */
  now?: Date;
  /** The previous completed analysis of this repository; its code checks are reused when the commit did not change */
  previousAnalysis?: PreviousAnalysis | null;
  /** Run every check, also when the commit did not change */
  full?: boolean;
  /** A full scan at least this often; FULL_SCAN_INTERVAL_DAYS or 7 when unset */
  fullScanIntervalDays?: number;
  /** The stored benchmark runs of this repository (performance.json); the benchmark itself runs in its own job */
  benchmarks?: PerformanceFile | null;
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
  const startedAt = Date.now();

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

  const toolFingerprint = checkerFingerprint().fingerprint;
  const scanInputs = inputsFingerprint({
    helmChartLocations: options?.helmChartLocations,
    dockerLocations: options?.dockerLocations,
    documentationLocations: options?.documentationLocations,
    apiSpecificationLocations: options?.apiSpecificationLocations,
    isRegister,
    complexityThreshold: scoringConfig.complexityThreshold,
    complexityMaxCcnThreshold: scoringConfig.complexityMaxCcnThreshold,
  });
  const decision = decideScanMode({
    previous: options?.previousAnalysis ?? null,
    commit: scanned.commit,
    checklistVersion: CHECKLIST_VERSION,
    toolFingerprint,
    inputsFingerprint: scanInputs,
    now: checkedAt,
    fullScanIntervalDays: options?.fullScanIntervalDays ?? readFullScanIntervalDays(),
    full: options?.full,
  });
  const { reused } = decision;
  /** The reused result of a per-commit criterion, else the result of running its check. */
  const measure = (id: string, run: () => CheckResult | Promise<CheckResult>): Promise<CheckResult> => {
    const copy = reused.get(id);
    return copy ? Promise.resolve(copy) : Promise.resolve().then(run);
  };

  let tempRoot: string | undefined;
  let clonePromise: Promise<string | undefined> | null = null;

  try {
    const cloneUrl = provider.getCloneUrl(context);
    /** The checkout the code tools read, cloned on first use; a scan that reuses every code check never clones. */
    const checkout = (): Promise<string | undefined> => {
      clonePromise ??= (async () => {
        if (options?.localRepoPath) return options.localRepoPath;
        tempRoot = await mkdtemp(path.join(os.tmpdir(), "cgchecker-repo-"));
        const target = path.join(tempRoot, "repo");
        const clone = await runCommand(
          "git",
          ["clone", "--depth", "1", "--branch", scanned.ref, cloneUrl, target],
          { GIT_LFS_SKIP_SMUDGE: "1" }
        );
        return clone.code === 0 ? target : undefined;
      })();
      return clonePromise;
    };

    if (decision.mode === "partial") {
      onProgress?.("Code unchanged: reusing the code checks, running the outside-world checks...", 35);
    }

    const openApiCheckPromise = measure("openapi", () =>
      isRegister
        ? checkOpenApi(context, tree, options?.apiSpecificationLocations ?? [])
        : {
            id: "openapi",
            title: "API-first / OpenAPI Specification",
            description:
              "The component must expose a machine-readable OpenAPI (or Swagger) specification.",
            status: "pass",
            message:
              "Component is not marked as a register; OpenAPI specification check is not required.",
            evidence: [],
            referenceUrl: "https://commonground.nl/cms/view/54476259/api-designrules",
          }
    );

  const dockerimagePromise = measure("dockerimage", async () => {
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
    return checkDockerImage(
      options?.dockerLocations ?? [],
      findDeclaredImages(declarationFiles, owner, repo),
      await confirmImageCandidates(findImageCandidates(imageTexts, owner, repo))
    );
  });
  // Declarations expire by date, so they are read again on every scan.
  const declarationsPromise = readDeclarationFiles(tree, (filePath) => provider.getFileContent(context, filePath)).then(
    (reader) => checkDeclarations(loadDeclarations(reader, { today: checkedAt.toISOString().slice(0, 10) }))
  );
  const featuresPromise = declarationsPromise.then(async (declarations) =>
    measure("features", async () =>
      checkFeatures(context, tree, declarations.declarations, {
        // A partial scan does not clone; the few files are then read through the provider.
        localRepoPath: decision.mode === "partial" ? undefined : await checkout(),
        apiSpecificationLocations: options?.apiSpecificationLocations ?? [],
      })
    )
  );
  const helmChartPromise = measure("helmchart", () => checkHelmChart(context, tree, options?.helmChartLocations ?? []));

  // Kick off network-dependent and slow checks immediately so they run concurrently.
  // publiccode.yml is always read: the repository details and the usage check need it.
  const networkChecksPromise = Promise.all([
    openApiCheckPromise,
    measure("license", () => checkLicense(context, meta, tree)),
    measure("copyrightowner", () => checkCopyrightOwner(context, meta, tree)),
    analysePublicCode(context, tree),
    measure("maintenance", () => checkMaintenance(context, tree)),
    measure("fivelayer", () => checkFiveLayer(context, tree, meta)),
    helmChartPromise,
    measure("projecthealth", () =>
      checkProjectHealth(context, meta, new Date(), {
        kpiTargets: scoringConfig.kpiTargets,
        slaTerms: scoringConfig.slaTerms,
        slaLabels: options?.slaLabels,
      })
    ),
    measure("standards", () => checkStandards(context, tree, options?.apiSpecificationLocations ?? [])),
    measure("licenceconsistency", () => checkLicenceConsistency(context, tree)),
    measure("openssfscorecard", () => checkOpenSsfScorecard(context)),
  ]);
  const usagePromise = networkChecksPromise.then(([, , , publiccodeAnalysis]) =>
    measure(USAGE_CHECK_ID, () =>
      checkUsage(context, meta, tree, publiccodeAnalysis.result.publiccode, {
        dockerLocations: options?.dockerLocations,
      })
    )
  );
  // A reused open-track result needs no new measurement, so the scan does not clone for it.
  const openTrackPromise: Promise<OpenTrackMeasurement | null> = reused.has("opentrack")
    ? Promise.resolve(null)
    : checkout().then(measureOpenTrack);
  const couplingPromise = measure("coupling", async () => checkCoupling(await checkout()));
  // Null when no SonarQube is configured, so it is not reused like a measured result.
  const sonarQubePromise = checkSonarQube(context, tree);
  const duplicationPromise = measure("duplication", async () => checkDuplication(await checkout()));
  const sizePromise = measure("size", async () => checkSize(await checkout()));
  const openSourceHealthPromise = measure("opensourcehealth", async () => checkOpenSourceHealth(await checkout()));
  const secretScanningPromise = measure("secretscanning", async () => checkSecretScanning(await checkout()));
  const spdxHeadersPromise = measure("spdxheaders", async () => checkSpdxHeaders(await checkout()));
  const complexityPromise = measure("complexity", async () =>
    checkComplexity(
      owner,
      repo,
      scoringConfig.complexityThreshold,
      scoringConfig.complexityMaxCcnThreshold,
      await checkout(),
      cloneUrl,
      scanned.ref
    )
  );
  const maintainabilityPromise = measure("maintainability", async () => checkMaintainability(await checkout()));
  const testCodeRatioPromise = measure("testcoderatio", async () => checkTestCodeRatio(await checkout()));
  // Code metrics are merged into the source code result, so a reused source code result needs none.
  const codeMetricsPromise: Promise<CheckResult | null> = reused.has("sourcecode")
    ? Promise.resolve(null)
    : checkout().then((localRepoPath) => checkCodeMetrics(owner, repo, localRepoPath, cloneUrl, scanned.ref));
  const artifactHubPromise = Promise.all([dockerimagePromise, helmChartPromise]).then(([dockerImage, helmChart]) =>
    measure("artifacthub", () =>
      checkArtifactHub(context, tree, {
        dockerImage,
        helmChart,
        helmChartLocations: options?.helmChartLocations ?? [],
        now: checkedAt,
      })
    )
  );
  const owaspSecureCodingPromise = measure("owaspsecurecoding", async () =>
    checkOwaspSecureCoding(context, tree, await checkout())
  );
  // The AI readiness criteria share the files they read, so they are measured or reused together.
  const aiReadinessPromise: Promise<CheckResult[]> = AI_READINESS_CHECK_IDS.every((id) => reused.has(id))
    ? Promise.resolve(AI_READINESS_CHECK_IDS.map((id) => reused.get(id)!))
    : checkAiReadiness(context, tree);
  // The sovereignty code signals depend on the commit only: an unchanged commit reuses those of the previous analysis.
  const reusedCodeSignals = decision.mode === "partial" ? storedCodeSignals(options?.previousAnalysis?.results) : null;
  const codeSignalsPromise: Promise<CodeSignals | null> = reusedCodeSignals
    ? Promise.resolve(reusedCodeSignals)
    : checkout().then((root) => (root ? readCodeSignals(root, tree) : null));
  // The Standard for Public Code repository signals also depend on the commit only.
  const reusedRepoSignals = decision.mode === "partial" ? storedRepoSignals(options?.previousAnalysis?.results) : null;
  const repoSignalsPromise: Promise<RepoSignals | null> = reusedRepoSignals
    ? Promise.resolve(reusedRepoSignals)
    : checkout().then((root) => (root ? readRepoSignals(root, tree) : null));
  // The documentation signals, history included, also depend on the commit only.
  const reusedDocsSignals = decision.mode === "partial" ? storedDocumentationSignals(options?.previousAnalysis?.results) : null;
  const docsSignalsPromise: Promise<DocumentationSignals> = reusedDocsSignals
    ? Promise.resolve(reusedDocsSignals)
    : checkout().then((root) =>
        root
          ? readDocumentationSignals(root, tree, { fetchRef: scanned.commit ?? scanned.ref, now: checkedAt }, { owner, name: repo })
          : { ...collectDocumentationSignals(tree, {}, { owner, name: repo }), history: null, historyError: "the repository could not be cloned" }
      );
  // The site, the links and the last release change without a commit, so they are checked on every scan.
  const documentationPromise: Promise<CheckResult[]> = Promise.all([
    docsSignalsPromise,
    networkChecksPromise,
    declarationsPromise,
    Promise.resolve()
      .then(() => provider.listReleases(context))
      .then(latestRelease, () => null),
  ]).then(async ([signals, network, declared, lastRelease]) => {
    const input = {
      signals,
      publiccode: network[3].result.publiccode,
      documentationLocations: options?.documentationLocations ?? [],
      declarations: declared.declarations,
      homepage: typeof meta.homepage === "string" ? meta.homepage : null,
      repo: { owner, name: repo },
    };
    const links = await checkDocsLinks(docsSiteCandidates(input), signals.externalLinks).catch(() => null);
    return checkDocumentationQuality({ ...input, links, lastRelease });
  });
  const adrValidatorPromise = measure("adrvalidator", () =>
    checkAdrValidator(
      owner,
      repo,
      context.projectPath,
      context.provider.id,
      scanned.commit ?? scanned.ref,
      tree,
      options?.apiSpecificationLocations ?? [],
      scoringConfig.spectralRulesetSource
    )
  );

  // Instant checks — synchronous pure functions on the tree array
  onProgress?.("Running code structure checks...", 45);
  const freshSourcecode = !reused.has("sourcecode");
  let sourcecode = await measure("sourcecode", () => checkSourceCode(tree));
  const docker = await measure("docker", () => checkDocker(tree, repo));
  const dockerimage = await dockerimagePromise;
  const cicd = await measure("cicd", () => checkCiConfig(tree));
  const sbom = await measure("sbom", () => checkSbom(context, tree));
  const changelog = await measure("changelog", () => checkChangelog(tree));
  const tests = await measure("tests", () => checkTests(tree));
  const coverage = await measure("coverage", () => checkCoverage(context, tree));
  const contributing = await measure("contributing", () => checkContributing(tree));
  const codeofconduct = await measure("codeofconduct", () => checkCodeOfConduct(tree));
  const security = await measure("security", () => checkSecurity(tree));
  const readme = await measure("readme", () => checkReadme(tree));
  const licensefile = await measure("licensefile", () => checkLicenceFile(tree));
  const publiccodefile = await measure("publiccodefile", () => checkPubliccodeFile(tree));
  // The launch checklist items share the files they read, so they are measured or reused together.
  const launchChecklist: CheckResult[] = LAUNCH_CHECKLIST_CHECK_IDS.every((id) => reused.has(id))
    ? LAUNCH_CHECKLIST_CHECK_IDS.map((id) => reused.get(id)!)
    : checkLaunchChecklist(tree, await readLaunchChecklistFiles(context, tree));
  const semver = await measure("semver", () => checkSemver(version));
  const declarations = await declarationsPromise;
  const features = await featuresPromise;

  // Instant checks done; emit next step while slower checks complete in parallel
  onProgress?.("Analysing API specs, licence & deployment files...", 60);
  const [[openapi, license, copyrightowner, publiccodeAnalysis, maintenance, fivelayer, helmchart, projecthealth, standards, licenceconsistency, openssfscorecard], complexity, maintainability, testcoderatio, codemetrics, owaspsecurecoding, adrvalidator, usage, artifacthub, spdxheaders, secretscanning, opensourcehealth, size, duplication, sonarqube, coupling, openTrackMeasurement, aiReadiness] = await Promise.all([
    networkChecksPromise,
    complexityPromise,
    maintainabilityPromise,
    testCodeRatioPromise,
    codeMetricsPromise,
    owaspSecureCodingPromise,
    adrValidatorPromise,
    usagePromise,
    artifactHubPromise,
    spdxHeadersPromise,
    secretScanningPromise,
    openSourceHealthPromise,
    sizePromise,
    duplicationPromise,
    sonarQubePromise,
    couplingPromise,
    openTrackPromise,
    aiReadinessPromise,
  ]);
  const codeSignals = await codeSignalsPromise;
  const documentationResults = await documentationPromise;
  const repoSignals = await repoSignalsPromise;
  const publiccode = reused.get("publiccode") ?? publiccodeAnalysis.result;

  // Always merge code metrics into Actual Source Code result if available
  if (freshSourcecode && sourcecode && codemetrics) {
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
  const eupllicense = await measure("eupllicense", () => checkEuplLicense(meta, license.message));

  onProgress?.("Calculating compliance score...", 90);

  const opentrack = openTrackMeasurement ? rateOpenTrack(openTrackMeasurement) : reused.get("opentrack")!;
  const checkedResults = [
    sourcecode,
    openapi,
    license,
    eupllicense,
    licenceconsistency,
    copyrightowner,
    spdxheaders,
    publiccode,
    declarations,
    maintenance,
    docker,
    dockerimage,
    cicd,
    sbom,
    artifacthub,
    ...documentationResults,
    changelog,
    tests,
    coverage,
    complexity,
    maintainability,
    ...(sonarqube ? [sonarqube] : []),
    opentrack,
    testcoderatio,
    opensourcehealth,
    size,
    duplication,
    coupling,
    // codemetrics is now merged into sourcecode, so do not include separately
    owaspsecurecoding,
    adrvalidator,
    contributing,
    codeofconduct,
    security,
    readme,
    licensefile,
    publiccodefile,
    ...launchChecklist,
    secretscanning,
    openssfscorecard,
    semver,
    fivelayer,
    helmchart,
    projecthealth,
    standards,
    features,
    ...aiReadiness,
  ];
  // The open track is rated again with the measures other checks report, such as duplication.
  const results = openTrackMeasurement ? withOpenTrackExtras(checkedResults, openTrackMeasurement) : checkedResults;
  const ratedOpenTrack = results.find((result) => result.id === "opentrack") ?? opentrack;

  const categoryAggregates = results.reduce(
    (acc, result) => {
      const requirementLevel =
        scoringConfig.criterionConfigByCheckId[result.id]?.requirementLevel ??
        "recommended";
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
      categoryWeight: effectiveCategoryWeights[category as CountedCategory] ?? 0,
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

  const measuredResults: CheckResult[] = withRuleCounting([
    sourcecode,
    openapi,
    license,
    eupllicense,
    licenceconsistency,
    copyrightowner,
    spdxheaders,
    publiccode,
    declarations,
    maintenance,
    docker,
    dockerimage,
    cicd,
    sbom,
    artifacthub,
    ...documentationResults,
    changelog,
    tests,
    coverage,
    complexity,
    maintainability,
    ...(sonarqube ? [sonarqube] : []),
    ratedOpenTrack,
    testcoderatio,
    opensourcehealth,
    size,
    duplication,
    coupling,
    // codemetrics is now merged into sourcecode, so do not include separately
    owaspsecurecoding,
    adrvalidator,
    contributing,
    codeofconduct,
    security,
    readme,
    licensefile,
    publiccodefile,
    ...launchChecklist,
    secretscanning,
    openssfscorecard,
    semver,
    fivelayer,
    helmchart,
    usage,
    projecthealth,
    standards,
    features,
    ...aiReadiness,
  ]);
  const sovereignty = checkSovereignty(measuredResults, {
    forgeHost: context.provider.hostname ?? hostOf(context.repoUrl) ?? "",
    hasIssues: typeof meta.has_issues === "boolean" ? meta.has_issues : null,
    code: codeSignals,
  });
  const sfpc = checkSfpc(measuredResults, {
    forgeHost: context.provider.hostname,
    hasIssues: typeof meta.has_issues === "boolean" ? meta.has_issues : null,
    description: typeof meta.description === "string" ? meta.description : null,
    code: codeSignals,
    repo: repoSignals,
  });
  const performance = checkPerformance(options?.benchmarks ?? null, { commit: scanned.commit, now: checkedAt });
  const resultsWithRequirementLevels = [...measuredResults, ...sovereignty, ...sfpc, performance].map((result) =>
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
  // An informative criterion is shown without stars.
  const resultsWithStars = resultsWithRequirementLevels.map((result) =>
    result.id === USAGE_CHECK_ID ? result : { ...result, starRating: derivedStarRating(result) }
  );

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
    scanMode: decision.mode,
    scanModeReason: decision.reason,
    scanDurationSeconds: Math.round((Date.now() - startedAt) / 100) / 10,
    toolFingerprint,
    inputsFingerprint: scanInputs,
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
