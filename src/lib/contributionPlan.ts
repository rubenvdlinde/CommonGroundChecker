/**
 * The contribution plan: the work on the fork, offered to the upstream
 * checker as one ordered stack of pull requests in final form. The page
 * /docs/contribution-plan renders it.
 */

export const CONTRIBUTION_PLAN_PATH = "/docs/contribution-plan";
export const PLAN_ISSUE_URL = "https://github.com/Hugo-ter-Doest/CommonGroundChecker/issues/54";
export const FRONTEND_REPOSITORY_URL = "https://github.com/Hugo-ter-Doest/CommonGroundChecker";
export const BACKEND_REPOSITORY_URL = "https://github.com/Hugo-ter-Doest/CommonGroundCheckerBackend";
export const FORK_REPOSITORY_URL = "https://github.com/rubenvdlinde/CommonGroundChecker";

export type PlanRepository = "frontend" | "backend";

/** A pull request that is open on the upstream repositories now. */
export interface ExistingPr {
  repo: PlanRepository;
  number: number;
}

/** Rough size of the code change; generated files, recorded fixtures and seed data are left out. */
export type PlanSize = "XS" | "S" | "M" | "L";

export const SIZE_LABELS: Record<PlanSize, string> = {
  XS: "under 50 lines",
  S: "50 to 500 lines",
  M: "500 to 1,500 lines",
  L: "over 1,500 lines",
};

export interface SeeIt {
  label: string;
  /** A path on this site, with an optional query or anchor */
  href: string;
}

export interface PlannedPr {
  /** Stable id, used for dependencies and anchors */
  id: string;
  repo: PlanRepository;
  title: string;
  adds: string;
  size: PlanSize;
  /** Ids of the planned pull requests this one builds on */
  dependsOn: string[];
  /** The open pull requests this one replaces; empty for work that was never offered */
  replaces: ExistingPr[];
  /** Fork branches with work that was not offered as a pull request yet */
  fromBranches?: string[];
  seeIt: SeeIt[];
  /** Why there is nothing to click, for a change without a visible result */
  seeItNote?: string;
}

export interface PlanGroup {
  id: string;
  title: string;
  intro: string;
  prs: PlannedPr[];
}

const fe = (...numbers: number[]): ExistingPr[] => numbers.map((number) => ({ repo: "frontend", number }));
const be = (...numbers: number[]): ExistingPr[] => numbers.map((number) => ({ repo: "backend", number }));

const OPEN_ZAAK = "/components/open-zaak/open-zaak";
const OPEN_KLANT = "/components/maykinmedia/open-klant";

export const PLAN_GROUPS: PlanGroup[] = [
  {
    id: "foundations",
    title: "Foundations",
    intro: "Fixes to what the checker already measures, the layout, and the backend fields the rest builds on.",
    prs: [
      {
        id: "untrack-build-cache",
        repo: "frontend",
        title: "Stop tracking the TypeScript build cache",
        adds: "Removes tsconfig.tsbuildinfo from git and ignores it. Without this, every later pull request conflicts on that file.",
        size: "XS",
        dependsOn: [],
        replaces: [],
        seeIt: [],
        seeItNote: "No visible change: it removes a build file.",
      },
      {
        id: "find-files",
        repo: "frontend",
        title: "Find files where a component keeps them",
        adds: "Reads files from the scanned branch, and finds compose files, Dockerfiles, SBOMs and Helm charts in the places projects use. publiccode.yml passes without a country section.",
        size: "M",
        dependsOn: ["untrack-build-cache"],
        replaces: fe(6, 15, 16, 17, 18, 19, 20),
        seeIt: [
          { label: "Open Zaak", href: OPEN_ZAAK },
          { label: "Docker criterion", href: "/docs/criteria/docker" },
          { label: "SBOM criterion", href: "/docs/criteria/sbom" },
        ],
      },
      {
        id: "fair-scoring",
        repo: "frontend",
        title: "Score the existing checks fairly",
        adds: "A tool that fails is flagged, not scored as a fail. The API, secure coding and complexity checks count errors, not notices, and leave test code out.",
        size: "M",
        dependsOn: ["untrack-build-cache"],
        replaces: fe(2, 3, 4, 5, 22, 23, 24, 25, 40, 45, 46, 47, 48, 49),
        seeIt: [
          { label: "Secure coding criterion", href: "/docs/criteria/owaspsecurecoding" },
          { label: "OpenAPI criterion", href: "/docs/criteria/openapi" },
          { label: "Complexity criterion", href: "/docs/criteria/complexity" },
        ],
      },
      {
        id: "mobile-and-display",
        repo: "frontend",
        title: "Mobile layout and consistent display",
        adds: "Every page works at 360 pixels wide. Dates and times look the same everywhere, cards show the measured version, and the navigation appears once.",
        size: "S",
        dependsOn: ["untrack-build-cache"],
        replaces: fe(41, 43, 44, 69),
        fromBranches: ["fix/mobile-layout"],
        seeIt: [
          { label: "Components on a phone", href: "/components" },
          { label: "About on a phone", href: "/about" },
        ],
      },
      {
        id: "be-scoring-config",
        repo: "backend",
        title: "Backend: scoring configuration and fixes",
        adds: "Adds the new criteria to the admin scoring list and migrates the category weights. Raises the request body limit and returns the version in the repository list.",
        size: "S",
        dependsOn: [],
        replaces: be(2, 3, 4, 5, 13, 15, 16),
        fromBranches: ["feat/artifacthub-criterion"],
        seeIt: [],
        seeItNote: "Backend only: the admin page of a server instance shows it.",
      },
      {
        id: "be-analysis-fields",
        repo: "backend",
        title: "Backend: what an analysis and the repository list store",
        adds: "Stores the checklist version, aspect ratings and issue counts with each analysis. The repository list returns the publiccode.yml details, search, followed repositories and the standards found.",
        size: "M",
        dependsOn: ["be-scoring-config"],
        replaces: be(6, 7, 8, 12, 14),
        fromBranches: ["feat/checklist-version", "feat/landscape-compare"],
        seeIt: [],
        seeItNote: "Backend only: the frontend pull requests below show the fields.",
      },
      {
        id: "be-scans",
        repo: "backend",
        title: "Backend: scan a branch or tag, on a schedule or on a push",
        adds: "Scans a chosen branch or tag and stores which ref and commit were scanned. Rescans followed repositories on a schedule, or on a webhook call.",
        size: "M",
        dependsOn: ["be-analysis-fields"],
        replaces: be(9, 10, 17),
        fromBranches: ["feat/suitable-needs-stable-and-users"],
        seeIt: [],
        seeItNote: "Backend only: the scan pull requests below show the result.",
      },
      {
        id: "checklist-versions",
        repo: "frontend",
        title: "Checklist versions and transition periods",
        adds: "The checklist gets a version, and every analysis records it. A new mandatory criterion can get a date from which it counts; until then a fail is a warning.",
        size: "M",
        dependsOn: ["fair-scoring", "be-analysis-fields"],
        replaces: [],
        fromBranches: ["feat/checklist-version"],
        seeIt: [
          { label: "How a component is rated", href: "/about#rating" },
          { label: "The checklist and its versions", href: "/docs" },
        ],
      },
    ],
  },
  {
    id: "criteria",
    title: "Criteria and measurements",
    intro: "New criteria and measures. Each one names its tool, its version and its thresholds.",
    prs: [
      {
        id: "open-source-health",
        repo: "frontend",
        title: "Open Source Health: licences, headers, secrets and Scorecard",
        adds: "Checks licence consistency, SPDX headers, leaked secrets and the OpenSSF Scorecard, and the test code ratio. Rates them with published thresholds.",
        size: "L",
        dependsOn: ["fair-scoring", "checklist-versions"],
        replaces: fe(9, 10, 11, 12, 13, 14, 37, 51),
        seeIt: [
          { label: "Open Source Health criterion", href: "/docs/criteria/opensourcehealth" },
          { label: "Secret scanning criterion", href: "/docs/criteria/secretscanning" },
          { label: "OpenSSF Scorecard criterion", href: "/docs/criteria/openssfscorecard" },
        ],
      },
      {
        id: "maintainability-estimate",
        repo: "frontend",
        title: "Maintainability estimate on the SIG/TÜV NORD model",
        adds: "The closest open reproduction of the published SIG/TÜV NORD model v18.1, with duplication measured by Simian. It is not calibrated against real audits, and every page says so.",
        size: "L",
        dependsOn: ["fair-scoring", "be-scoring-config"],
        replaces: fe(8, 58, 62),
        seeIt: [
          { label: "Maintainability in the rating guide", href: "/docs/maintainability" },
          { label: "Maintainability criterion", href: "/docs/criteria/maintainability" },
        ],
      },
      {
        id: "open-track",
        repo: "frontend",
        title: "Open track: size, duplication, coupling and its rating",
        adds: "Measures size, duplication and coupling with open tools and open thresholds, on one definition of the components of a repository. Shown next to the estimate.",
        size: "L",
        dependsOn: ["maintainability-estimate"],
        replaces: fe(59, 61, 64, 66),
        fromBranches: ["feat/declared-components"],
        seeIt: [
          { label: "Open track criterion", href: "/docs/criteria/opentrack" },
          { label: "Coupling criterion", href: "/docs/criteria/coupling" },
          { label: "Size criterion", href: "/docs/criteria/size" },
        ],
      },
      {
        id: "publiccode",
        repo: "frontend",
        title: "publiccode.yml in full, layer and supported standards",
        adds: "Reads every publiccode.yml field and shows the details on the component page. Checks the declared Common Ground layer and the standards a component supports.",
        size: "L",
        dependsOn: ["find-files", "be-analysis-fields"],
        replaces: fe(28, 52, 53, 57),
        fromBranches: ["feat/publiccode-profile"],
        seeIt: [
          { label: "publiccode.yml criterion", href: "/docs/criteria/publiccode" },
          { label: "Supported standards criterion", href: "/docs/criteria/standards" },
          { label: "Layer criterion", href: "/docs/criteria/fivelayer" },
        ],
      },
      {
        id: "containers",
        repo: "frontend",
        title: "Container images and Artifact Hub",
        adds: "Finds the container image a repository publishes, and checks its Helm chart and image scan on Artifact Hub. Artifact Hub is the first criterion with a transition period.",
        size: "L",
        dependsOn: ["find-files", "checklist-versions", "be-scoring-config"],
        replaces: fe(7),
        fromBranches: ["feat/artifacthub-image-scan"],
        seeIt: [
          { label: "Artifact Hub criterion", href: "/docs/criteria/artifacthub" },
          { label: "Container image criterion", href: "/docs/criteria/dockerimage" },
        ],
      },
      {
        id: "maintenance-and-usage",
        repo: "frontend",
        title: "Maintenance contract and usage",
        adds: "Checks the maintenance contract in publiccode.yml. Shows who uses a component and how it spreads, for information only: usage never gives stars.",
        size: "M",
        dependsOn: ["publiccode", "be-scoring-config"],
        replaces: fe(55, 65),
        seeIt: [
          { label: "Maintenance contract criterion", href: "/docs/criteria/maintenance" },
          { label: "Usage criterion", href: "/docs/criteria/usage" },
        ],
      },
      {
        id: "informative",
        repo: "frontend",
        title: "Informative measures: project health, SonarQube and AI readiness",
        adds: "Adds CHAOSS project health, a SonarQube comparison and AI readiness. They are shown with their own stars and never count in a rating or the verdict.",
        size: "L",
        dependsOn: ["open-source-health", "open-track"],
        replaces: fe(60, 63),
        fromBranches: ["feat/ai-readiness"],
        seeIt: [
          { label: "AI readiness in the rating guide", href: "/docs/ai-readiness" },
          { label: "Project health criterion", href: "/docs/criteria/projecthealth" },
          { label: "Components filtered on AI readiness", href: "/components?ai=1" },
        ],
      },
    ],
  },
  {
    id: "rating",
    title: "Rating and levels",
    intro: "How criteria add up to stars, when a component is suitable for Common Ground, and how maintenance is followed.",
    prs: [
      {
        id: "aspects",
        repo: "frontend",
        title: "Aspect ratings, errors and warnings",
        adds: "Groups criteria into aspects with their own stars, as the SIG models do. Every result lists its errors and warnings in one block.",
        size: "L",
        dependsOn: ["open-source-health", "maintainability-estimate", "open-track", "be-analysis-fields"],
        replaces: fe(33, 35),
        seeIt: [
          { label: "Security aspects", href: "/docs/security" },
          { label: "Open Zaak", href: OPEN_ZAAK },
        ],
      },
      {
        id: "suitable",
        repo: "frontend",
        title: "Suitable for Common Ground",
        adds: "The verdict: every mandatory item, 3 stars overall, a maintenance contract, 4 stars maintainability, a stable release and 1 user. We propose 2 users for checklist 2027.1, with a transition period.",
        size: "M",
        dependsOn: ["aspects", "maintenance-and-usage", "checklist-versions"],
        replaces: fe(56),
        fromBranches: ["feat/suitable-needs-stable-and-users", "feat/two-users-proposal"],
        seeIt: [
          { label: "The levels on About", href: "/about#setup-levels" },
          { label: "Suitable components", href: "/components?status=suitable" },
          { label: "The path to Common Ground", href: "/docs/common-ground-path" },
        ],
      },
      {
        id: "be-usage-status",
        repo: "backend",
        title: "Backend: users, usage counts and Common Ground status",
        adds: "Stores the users declared per scan and the usage counts, and returns the Common Ground status of each repository. Maintained comes from a VNG decision in the component list.",
        size: "M",
        dependsOn: ["be-analysis-fields"],
        replaces: [],
        fromBranches: ["feat/approved-level", "feat/organisation-pages", "feat/lifecycle-status", "feat/maintained-is-a-decision"],
        seeIt: [],
        seeItNote: "Backend only: the status and users pull requests show it.",
      },
      {
        id: "status",
        repo: "frontend",
        title: "Common Ground status, Maintained and the basisset",
        adds: "Four states: Listed, Measured, Suitable and Maintained. Maintained is a VNG decision with an SLA that follows it. The basisset page compares versions.",
        size: "L",
        dependsOn: ["suitable", "be-usage-status"],
        replaces: [],
        fromBranches: ["feat/lifecycle-status", "feat/approved-level", "feat/maintained-is-a-decision"],
        seeIt: [
          { label: "Levels and lifecycle", href: "/about#levels-and-lifecycle" },
          { label: "Maintained components", href: "/components?status=maintained" },
          { label: "The basisset", href: "/basisset" },
        ],
      },
      {
        id: "be-nightly",
        repo: "backend",
        title: "Backend: the nightly check, drops and fix terms",
        adds: "Measures followed repositories every night, records drops with a fix term per issue type, and notifies a webhook. Skips what did not change.",
        size: "L",
        dependsOn: ["be-usage-status", "be-scans"],
        replaces: [],
        fromBranches: ["feat/maintenance-drops", "feat/incremental-scans", "feat/ai-readiness"],
        seeIt: [],
        seeItNote: "Backend only: the drops pull request shows it.",
      },
      {
        id: "drops",
        repo: "frontend",
        title: "Drops, fix terms and SLA times",
        adds: "Shows what dropped in the nightly check and the term to fix it. SLA times per category follow Dutch working days, with KPI targets.",
        size: "L",
        dependsOn: ["status", "be-nightly"],
        replaces: [],
        fromBranches: ["feat/maintenance-drops"],
        seeIt: [
          { label: "Maintenance and SLA", href: "/about#maintenance" },
          { label: "Open Zaak", href: OPEN_ZAAK },
        ],
      },
    ],
  },
  {
    id: "pages",
    title: "Pages and navigation",
    intro: "The pages a visitor uses: components, their ratings, the rating guide, users, providers and functionalities.",
    prs: [
      {
        id: "component-page",
        repo: "frontend",
        title: "One page per component",
        adds: "A component has one page with its rating, the rating over time and its runs. Each run has its own page.",
        size: "L",
        dependsOn: ["aspects", "mobile-and-display"],
        replaces: fe(30, 36, 39, 42),
        seeIt: [
          { label: "Open Zaak", href: OPEN_ZAAK },
          { label: "Open Klant", href: OPEN_KLANT },
        ],
      },
      {
        id: "components-list",
        repo: "frontend",
        title: "Components: search, sort and follow",
        adds: "Search the components, sort them by rating, and follow the ones you care about.",
        size: "M",
        dependsOn: ["component-page", "status"],
        replaces: fe(29, 31, 38),
        seeIt: [
          { label: "Sorted by rating", href: "/components?sort=rating&direction=desc" },
          { label: "Search for zaak", href: "/components?q=zaak" },
        ],
      },
      {
        id: "rating-guide",
        repo: "frontend",
        title: "Rating guide and a page per criterion",
        adds: "A guide per category and aspect, and a page per criterion: what it measures, why, where it comes from and how to pass it.",
        size: "L",
        dependsOn: ["aspects", "checklist-versions"],
        replaces: fe(34),
        fromBranches: ["feat/criterion-pages"],
        seeIt: [
          { label: "Rating guide", href: "/docs" },
          { label: "All criteria", href: "/docs/criteria" },
          { label: "One criterion", href: "/docs/criteria/sbom" },
        ],
      },
      {
        id: "users-providers",
        repo: "frontend",
        title: "Components as home page, Users and Providers",
        adds: "Components becomes the home page. Users come from usedBy, providers are the owners of the repositories. Old links to History and Organisations redirect.",
        size: "L",
        dependsOn: ["components-list", "be-usage-status"],
        replaces: [],
        fromBranches: ["feat/organisation-pages", "feat/restructure-nav", "feat/providers-are-owners"],
        seeIt: [
          { label: "Users", href: "/users" },
          { label: "Providers", href: "/providers" },
          { label: "Components", href: "/components" },
        ],
      },
      {
        id: "functionalities-compare",
        repo: "frontend",
        title: "Functionalities, filters and compare",
        adds: "Maps components onto the GEMMA application services. Filter on functionality or standard, and compare two components side by side.",
        size: "L",
        dependsOn: ["users-providers", "publiccode"],
        replaces: [],
        fromBranches: ["feat/landscape-compare"],
        seeIt: [
          { label: "Functionalities", href: "/functionalities" },
          { label: "One functionality", href: "/functionalities/registreren-en-delen-van-zaken" },
          {
            label: "Compare two components",
            href: "/compare?a=infonl/dimpact-zaakafhandelcomponent&b=generiekzaakafhandelcomponent/gzac-backend-template",
          },
        ],
      },
    ],
  },
  {
    id: "scans",
    title: "Static mode and scans",
    intro: "Running the checker without a server, scanning a chosen branch, and scanning only what changed.",
    prs: [
      {
        id: "scan-ref-local",
        repo: "frontend",
        title: "Scan a branch or tag, and scan locally",
        adds: "Choose the branch or tag to scan; the run page shows the ref and commit. A command scans a repository on your own machine.",
        size: "M",
        dependsOn: ["be-scans", "find-files"],
        replaces: fe(50, 68),
        seeIt: [
          { label: "Run it yourself", href: "/about#run" },
          { label: "Open Zaak", href: OPEN_ZAAK },
        ],
      },
      {
        id: "static-site",
        repo: "frontend",
        title: "The checker as a static site",
        adds: "One data source for server and static mode. The component list is a config file with a schema and a pull request check. The static export needs no server.",
        size: "L",
        dependsOn: ["components-list", "scan-ref-local"],
        replaces: [],
        fromBranches: ["feat/static-site"],
        seeIt: [
          { label: "Run without a server", href: "/docs/run-without-a-server" },
          { label: "Add a component", href: "/add-component" },
        ],
      },
      {
        id: "nightly-static",
        repo: "frontend",
        title: "Nightly scan and publish",
        adds: "A nightly workflow scans the component list and publishes the site. It waits for the rate limit instead of failing, and a script scans locally and publishes.",
        size: "M",
        dependsOn: ["static-site", "drops"],
        replaces: [],
        fromBranches: ["fix/nightly-and-small-bugs"],
        seeIt: [
          { label: "Run without a server", href: "/docs/run-without-a-server" },
          { label: "Components", href: "/components" },
        ],
      },
      {
        id: "incremental",
        repo: "frontend",
        title: "Incremental scans",
        adds: "When the code did not change, the checker measures again only what depends on the outside world. On OpenRegister a repeat scan went from 112.5 to 25.5 seconds.",
        size: "L",
        dependsOn: ["nightly-static", "be-nightly"],
        replaces: [],
        fromBranches: ["feat/incremental-scans"],
        seeIt: [{ label: "OpenRegister", href: "/components/ConductionNL/openregister" }],
      },
    ],
  },
  {
    id: "governance",
    title: "Governance texts",
    intro: "The pages that explain the setup: the tools, publiccode.yml, the path to Common Ground and About.",
    prs: [
      {
        id: "reference-pages",
        repo: "frontend",
        title: "Tools and models, and the publiccode.yml profile",
        adds: "Names the tool behind every measure and where the checker deviates from the SIG model. Explains how to fill publiccode.yml so the checker can read it.",
        size: "L",
        dependsOn: ["rating-guide", "publiccode"],
        replaces: fe(21, 67),
        fromBranches: ["feat/publiccode-profile"],
        seeIt: [
          { label: "Tools and models", href: "/docs/tools-and-models" },
          { label: "The publiccode.yml profile", href: "/docs/publiccode-profile" },
        ],
      },
      {
        id: "path-and-about",
        repo: "frontend",
        title: "The path to Common Ground and the About page",
        adds: "Explains how a component becomes a Common Ground component. About says where the criteria come from, with the measuring stick and a diagram of the sources.",
        size: "L",
        dependsOn: ["reference-pages", "status", "functionalities-compare"],
        replaces: fe(70, 71),
        fromBranches: ["docs/meetlat", "docs/about-rewrite"],
        seeIt: [
          { label: "The path to Common Ground", href: "/docs/common-ground-path" },
          { label: "Where the criteria come from", href: "/about#criteria-sources" },
          { label: "The measuring stick", href: "/about#measuring-stick" },
        ],
      },
    ],
  },
];

/** Open pull requests that are not carried over, with the reason. */
export const NOT_CARRIED_OVER: Array<ExistingPr & { reason: string }> = [
  { repo: "frontend", number: 32, reason: "The rename of Software Quality to Maintainability was dropped on 20 November." },
  { repo: "backend", number: 11, reason: "The backend half of the same rename." },
];

/** The open pull requests on the upstream repositories, all from the fork. */
export const EXISTING_PR_NUMBERS: Record<PlanRepository, number[]> = {
  frontend: [
    ...Array.from({ length: 24 }, (_, i) => i + 2),
    ...Array.from({ length: 26 }, (_, i) => i + 28),
    ...Array.from({ length: 17 }, (_, i) => i + 55),
  ],
  backend: Array.from({ length: 16 }, (_, i) => i + 2),
};

/** Choices for our own measuring that stay on the fork. */
export const STAYS_ON_FORK: string[] = [
  "Our own apps are scanned on their development branch, because that is where Conduction works.",
  "OpenRegister is scanned on main, because it moved to developing on main.",
  "The components of Digitaal GemeenGoed are in our component list.",
  "The OpenProject repositories are in our component list.",
];

export const STAYS_ON_FORK_WHY =
  "These are entries in the component list and the branch to scan. They say what we want to measure, not how the checker works. The component list in the stack starts with the basisset and the components of the ALV papers. Anyone can add more with a pull request to that list.";

export const OPEN_QUESTIONS: string[] = [
  "Is this the right cut? We can make the pull requests smaller or combine some.",
  "Do you want the stack in waves, for example the foundations and criteria first, or all at once in this order?",
  "Can you merge with merge commits instead of squashing? Then each pull request applies cleanly once the ones before it are in.",
  "Are there parts you do not want in your checker, such as the static site or the informative measures?",
  "Do you agree to propose 2 users for Suitable in checklist 2027.1, with 1 user until then?",
  "Should the component list start with the basisset and the ALV components only?",
];

export function allPlannedPrs(groups: PlanGroup[] = PLAN_GROUPS): PlannedPr[] {
  return groups.flatMap((group) => group.prs);
}

export function existingPrUrl(pr: ExistingPr): string {
  const base = pr.repo === "frontend" ? FRONTEND_REPOSITORY_URL : BACKEND_REPOSITORY_URL;
  return `${base}/pull/${pr.number}`;
}

export function existingPrLabel(pr: ExistingPr): string {
  return `${pr.repo === "frontend" ? "frontend" : "backend"} #${pr.number}`;
}

export function forkBranchUrl(branch: string): string {
  return `${FORK_REPOSITORY_URL}/tree/${branch}`;
}

/** The position of each planned pull request in the stack, from 1. */
export function planNumbers(groups: PlanGroup[] = PLAN_GROUPS): Map<string, number> {
  return new Map(allPlannedPrs(groups).map((pr, index) => [pr.id, index + 1]));
}

/**
 * The ids of planned pull requests that depend on one that comes later or on
 * one that does not exist; empty when the order is a valid merge order.
 */
export function orderViolations(groups: PlanGroup[] = PLAN_GROUPS): string[] {
  const seen = new Set<string>();
  const violations: string[] = [];
  for (const pr of allPlannedPrs(groups)) {
    if (pr.dependsOn.some((dependency) => !seen.has(dependency))) violations.push(pr.id);
    seen.add(pr.id);
  }
  return violations;
}

/** True when following dependsOn never leads back to where it started. */
export function hasNoCycles(groups: PlanGroup[] = PLAN_GROUPS): boolean {
  const byId = new Map(allPlannedPrs(groups).map((pr) => [pr.id, pr]));
  const state = new Map<string, "visiting" | "done">();
  const visit = (id: string): boolean => {
    if (state.get(id) === "done") return true;
    if (state.get(id) === "visiting") return false;
    state.set(id, "visiting");
    const ok = (byId.get(id)?.dependsOn ?? []).every(visit);
    state.set(id, "done");
    return ok;
  };
  return [...byId.keys()].every(visit);
}
