/** The rows of the sovereignty matrix: one per component with an analysis, with its SEALs. */
import type { RepoSummary } from "@/generated/openapi-client";
import { componentHref } from "../routes";
import { parseSovereigntySummary, type SovereigntySummary } from "./summary";

export interface MatrixRow {
  key: string;
  name: string;
  href: string;
  summary: SovereigntySummary | null;
}

/** Components that have an analysis, sorted by overall SEAL (highest first), then by name. */
export function matrixRows(repositories: RepoSummary[]): MatrixRow[] {
  return repositories
    .filter((repository) => repository.latestAnalysis)
    .map((repository) => {
      const latest = repository.latestAnalysis as unknown as Record<string, unknown>;
      return {
        key: `${repository.owner}/${repository.name}`,
        name: repository.displayName?.trim() || `${repository.owner}/${repository.name}`,
        href: componentHref(repository.owner, repository.name),
        summary: parseSovereigntySummary(latest.sovereignty),
      };
    })
    .sort(
      (a, b) =>
        (b.summary?.seal ?? -1) - (a.summary?.seal ?? -1) || a.name.localeCompare(b.name, "en", { sensitivity: "base" })
    );
}
