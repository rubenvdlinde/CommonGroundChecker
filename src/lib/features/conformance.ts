/**
 * Executable conformance tests that exist for a standard: Postman collections
 * of the VNG API test platform, run with Newman against a running instance.
 *
 * The checker does not run them during a scan; it lists them per standard
 * claim. The benchmark runner (scripts/benchmark/), which starts the component
 * in its own compose project, is the place to run them:
 *
 *   1. conformancePlan(report) lists the suites for the standards claimed,
 *      with the Newman command and the variables the runner has to fill in
 *      (the base URL of each API, and a client id and secret).
 *   2. The runner records each run as a ConformanceRun.
 *   3. applyConformanceRuns(report, runs) puts the outcome on the claims: a
 *      claim with all assertions of a suite passing is verified by execution,
 *      one with failures stays as the OpenAPI comparison left it and says so.
 */

export interface ConformanceSuite {
  id: string;
  name: string;
  /** Standard ids of the registry the suite tests */
  standards: string[];
  /** Where the collection can be downloaded */
  collectionUrl: string;
  /** Who publishes the tests, and where they come from */
  source: string;
  runner: "newman";
  /** Collection variables the runner fills in before the run */
  variables: string[];
}

const ZGW_VARIABLES = ["zrc_url", "ztc_url", "drc_url", "brc_url", "client_id", "secret"];
const ZGW_COLLECTIONS = "https://raw.githubusercontent.com/ConductionNL/dossiq/development/data";
const ZGW_SOURCE =
  "VNG Realisatie API test platform (api-test.nl), the ZGW collections; public copy in ConductionNL/dossiq";

export const CONFORMANCE_SUITES: ConformanceSuite[] = [
  {
    id: "vng-zgw-oas",
    name: "ZGW OAS tests",
    standards: ["zgw-zaken", "zgw-catalogi", "zgw-documenten", "zgw-besluiten"],
    collectionUrl: `${ZGW_COLLECTIONS}/ZGW%20OAS%20tests.postman_collection.json`,
    source: ZGW_SOURCE,
    runner: "newman",
    variables: ZGW_VARIABLES,
  },
  {
    id: "vng-zgw-business-rules",
    name: "ZGW business rules",
    standards: ["zgw-zaken", "zgw-catalogi", "zgw-documenten", "zgw-besluiten"],
    collectionUrl: `${ZGW_COLLECTIONS}/ZGW%20business%20rules.postman_collection.json`,
    source: ZGW_SOURCE,
    runner: "newman",
    variables: ZGW_VARIABLES,
  },
];

/** The suites that test a standard. */
export function conformanceSuitesFor(standard: string, suites: ConformanceSuite[] = CONFORMANCE_SUITES): ConformanceSuite[] {
  return suites.filter((suite) => suite.standards.includes(standard));
}

export interface ConformancePlanItem {
  suite: ConformanceSuite;
  /** The claimed standards the suite covers */
  standards: string[];
  /** The command, with an environment file the runner writes from `variables` */
  command: string;
}

/** The suites to run for the standards of a report, each once. */
export function conformancePlan(report: { standards: Array<{ id: string }> }): ConformancePlanItem[] {
  const claimed = new Set(report.standards.map((claim) => claim.id));
  return CONFORMANCE_SUITES.filter((suite) => suite.standards.some((id) => claimed.has(id))).map((suite) => ({
    suite,
    standards: suite.standards.filter((id) => claimed.has(id)),
    command: `npx newman@6.2.2 run "${suite.collectionUrl}" --environment <environment.json> --reporters cli,json`,
  }));
}

/** One run of a suite against a running instance, as the benchmark runner reports it. */
export interface ConformanceRun {
  suiteId: string;
  /** YYYY-MM-DD */
  ranAt: string;
  assertions: number;
  failed: number;
  /** The run's report, when it is published */
  reportUrl?: string;
}

export interface ConformanceOutcome {
  suiteId: string;
  name: string;
  ranAt: string;
  assertions: number;
  failed: number;
  reportUrl?: string;
}

/**
 * Puts conformance runs on the standard claims they cover. A claim whose
 * suites all ran without a failed assertion becomes verified; a failed
 * assertion lowers a verified claim to partly. Claims without a run stay as they are.
 */
export function applyConformanceRuns<
  T extends { standards: Array<{ id: string; status: string; reason: string; conformanceRuns?: ConformanceOutcome[] }> },
>(report: T, runs: ConformanceRun[]): T {
  const suites = new Map(CONFORMANCE_SUITES.map((suite) => [suite.id, suite]));
  return {
    ...report,
    standards: report.standards.map((claim) => {
      const outcomes: ConformanceOutcome[] = runs
        .filter((run) => suites.get(run.suiteId)?.standards.includes(claim.id))
        .map((run) => ({ ...run, name: suites.get(run.suiteId)!.name }));
      if (outcomes.length === 0) return claim;
      const failed = outcomes.reduce((sum, run) => sum + run.failed, 0);
      const ran = outcomes.map((run) => `${run.name} (${run.assertions - run.failed} of ${run.assertions} assertions passed)`).join(", ");
      if (failed === 0) {
        return { ...claim, status: "verified", reason: `${claim.reason} Conformance tests passed: ${ran}.`, conformanceRuns: outcomes };
      }
      return {
        ...claim,
        status: claim.status === "verified" ? "partly" : claim.status,
        reason: `${claim.reason} Conformance tests failed: ${ran}.`,
        conformanceRuns: outcomes,
      };
    }),
  };
}
