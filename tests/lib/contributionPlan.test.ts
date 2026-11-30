import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  EXISTING_PR_NUMBERS,
  NOT_CARRIED_OVER,
  PLAN_GROUPS,
  allPlannedPrs,
  existingPrUrl,
  hasNoCycles,
  orderViolations,
  type PlanGroup,
} from "@/lib/contributionPlan";
import { RATING_DOCS } from "@/lib/ratingDocs";
import { CRITERION_DOCS } from "@/lib/criterionDocs";
import { LEGACY_PATHS } from "@/lib/routes";
import { loadTaxonomy } from "@/lib/functionalities/load";
import { parseYaml, repositoryPath } from "@/lib/staticSite/config";
import { isLifecycleStatus } from "@/lib/lifecycle";

const APP_DIR = path.resolve("src/app");

/** Every page route of the app, as path segments, e.g. ["docs", "criteria", "[id]"]. */
function pageRoutes(dir: string = APP_DIR, prefix: string[] = []): string[][] {
  const routes: string[][] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) routes.push(...pageRoutes(path.join(dir, entry.name), [...prefix, entry.name]));
    else if (entry.name === "page.tsx") routes.push(prefix);
  }
  return routes;
}

/** Pages that exist only on a server, or only to redirect. */
const NOT_IN_STATIC_EXPORT = ["/admin", ...LEGACY_PATHS.map((legacy) => legacy.from)];

const COMPONENTS_QUERY_KEYS = ["sort", "direction", "q", "status", "basisset", "functionality", "standard", "ai"];

async function dynamicValues(): Promise<Record<string, Set<string>>> {
  const repositories = (parseYaml(readFileSync("config/repositories.yml", "utf-8")) as { repositories: Array<{ url: string }> })
    .repositories.map((entry) => repositoryPath(entry.url));
  const taxonomy = await loadTaxonomy(path.resolve("config/functionalities.yml"));
  return {
    "docs/[category]": new Set(RATING_DOCS.map((category) => category.slug)),
    "docs/criteria/[id]": new Set(CRITERION_DOCS.map((doc) => doc.id)),
    "components/[owner]/[repo]": new Set(repositories.map((repo) => `${repo.owner}/${repo.repo}`)),
    "functionalities/[id]": new Set(taxonomy.functionalities.map((functionality) => functionality.id)),
  };
}

function matches(pattern: string[], segments: string[]): boolean {
  return pattern.length === segments.length && pattern.every((part, i) => part.startsWith("[") || part === segments[i]);
}

/** Why a "see it" link does not land on a page of the site, or null when it does. */
async function linkProblem(href: string): Promise<string | null> {
  const url = new URL(href, "https://checker.example");
  if (url.origin !== "https://checker.example" || !href.startsWith("/")) return "not a path on this site";
  if (NOT_IN_STATIC_EXPORT.some((prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`))) {
    return "not in the static export";
  }
  const segments = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const routes = pageRoutes();
  const exact = routes.find((route) => route.length === segments.length && route.every((part, i) => part === segments[i]));
  if (!exact) {
    const values = await dynamicValues();
    const dynamic = routes.find((route) => matches(route, segments) && values[route.join("/")]);
    if (!dynamic) return "no page for this path";
    const key = dynamic.join("/");
    const value = key === "components/[owner]/[repo]" ? segments.slice(1).join("/") : segments[segments.length - 1];
    if (!values[key].has(value)) return `${value} is not in the list for ${key}`;
  }
  if (url.pathname === "/compare") {
    const components = (await dynamicValues())["components/[owner]/[repo]"];
    for (const side of ["a", "b"]) {
      const value = url.searchParams.get(side);
      if (value !== null && !components.has(value)) return `compare side ${side} ${value} is not in the component list`;
    }
  }
  if (url.pathname === "/components") {
    for (const key of url.searchParams.keys()) if (!COMPONENTS_QUERY_KEYS.includes(key)) return `unknown filter ${key}`;
    const status = url.searchParams.get("status");
    if (status !== null && !isLifecycleStatus(status)) return `unknown status ${status}`;
  }
  if (url.hash && url.pathname !== "/about") return "anchors are checked on About only";
  return null;
}

describe("contribution plan data", () => {
  const prs = allPlannedPrs();

  it("gives every planned pull request a unique id, a replaces list and something to see", () => {
    expect(new Set(prs.map((pr) => pr.id)).size).toBe(prs.length);
    for (const pr of prs) {
      expect(Array.isArray(pr.replaces), pr.id).toBe(true);
      expect(pr.seeIt.length > 0 || Boolean(pr.seeItNote), pr.id).toBe(true);
    }
  });

  it("lands every see it link on an existing page", async () => {
    const problems: string[] = [];
    for (const pr of prs) {
      for (const link of pr.seeIt) {
        const problem = await linkProblem(link.href);
        if (problem) problems.push(`${pr.id}: ${link.href}: ${problem}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("rejects links to pages that do not exist", async () => {
    expect(await linkProblem("/nope")).toBe("no page for this path");
    expect(await linkProblem("/docs/criteria/nope")).toMatch(/not in the list/);
    expect(await linkProblem("/components/nobody/nothing")).toMatch(/not in the list/);
    expect(await linkProblem("/compare?a=nobody/nothing")).toMatch(/not in the component list/);
    expect(await linkProblem("/components?status=retired")).toMatch(/unknown status/);
    expect(await linkProblem("/history")).toBe("not in the static export");
    expect(await linkProblem("https://example.org/")).toBe("not a path on this site");
  });

  it("orders the stack so every pull request comes after the ones it builds on", () => {
    expect(orderViolations()).toEqual([]);
    expect(hasNoCycles()).toBe(true);
  });

  it("detects a dependency cycle and a dependency that comes later", () => {
    const pr = (id: string, dependsOn: string[]) => ({ ...prs[0], id, dependsOn });
    const cyclic: PlanGroup[] = [{ id: "g", title: "g", intro: "", prs: [pr("a", ["b"]), pr("b", ["a"])] }];
    expect(hasNoCycles(cyclic)).toBe(false);
    expect(orderViolations(cyclic)).toEqual(["a"]);
  });

  it("maps every open pull request to the plan, or says why it is not carried over", () => {
    const covered = new Set([
      ...prs.flatMap((pr) => pr.replaces.map((existing) => existingPrUrl(existing))),
      ...NOT_CARRIED_OVER.map((existing) => existingPrUrl(existing)),
    ]);
    const open = (["frontend", "backend"] as const).flatMap((repo) =>
      EXISTING_PR_NUMBERS[repo].map((number) => existingPrUrl({ repo, number }))
    );
    expect(open).toHaveLength(83);
    expect(open.filter((url) => !covered.has(url))).toEqual([]);
    expect([...covered].filter((url) => !open.includes(url))).toEqual([]);
  });

  it("replaces each open pull request in one place only", () => {
    const replaced = prs.flatMap((pr) => pr.replaces.map((existing) => existingPrUrl(existing)));
    expect(new Set(replaced).size).toBe(replaced.length);
  });

  it("uses no em-dashes and no names that were dropped", () => {
    const text = JSON.stringify(PLAN_GROUPS);
    expect(text).not.toMatch(/—|--/);
    expect(text).not.toMatch(/\bApproved\b|\bRetired\b/);
  });
});
