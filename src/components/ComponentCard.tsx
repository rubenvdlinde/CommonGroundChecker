import { formatDateTime } from "@/lib/dates";
import { versionLabel } from "@/lib/scanRef";
import Link from "next/link";
import LifecycleChip, { BasissetChip } from "@/components/LifecycleChip";
import SealPill from "@/components/SealPill";
import SfpcPill, { sfpcPillProps } from "@/components/SfpcPill";
import RatingBadge from "@/components/RatingBadge";
import RepoLogo from "@/components/RepoLogo";
import RunStatus, { runStatus } from "@/components/RunStatus";
import DeveloperOverheidPill, { developerOverheidPillProps } from "@/components/DeveloperOverheidPill";
import type { RepoSummary } from "@/generated/openapi-client";
import type { HistoryIndexEntry } from "@/lib/historyIndex";
import { isRating } from "@/lib/ratings";
import { componentHref } from "@/lib/routes";

type LatestAnalysis = {
  version?: string | null;
  scannedRef?: string | null;
  scannedRefKind?: string | null;
  scannedCommit?: string | null;
} | null;

/** Version shown on a card: the scanned branch and commit, else the latest analysis's version, else the repository's. */
export function cardVersion(repository: RepoSummary): string | null {
  const latest = repository.latestAnalysis as LatestAnalysis;
  return versionLabel(latest?.version || repository.version, latest ?? {});
}

/**
 * One component as the component list shows it: logo, name with its rating, the
 * lifecycle, SEAL, SfPC and developer.overheid chips, its description and repository,
 * the analyses, open drops and last check, and a bottom row with the endorsement,
 * Followed and the version. The compare page shows the same card for each side.
 */
export default function ComponentCard({ repository }: { repository: HistoryIndexEntry }) {
  const latest = repository.latestAnalysis as { checkedAt: string; score: number; rating?: unknown; version?: string | null } | null;
  const fullName = `${repository.owner}/${repository.name}`;
  const displayName = repository.displayName ?? fullName;
  const status = runStatus(latest, repository.developmentStatus);
  const version = cardVersion(repository);

  return (
    <Link
      href={componentHref(repository.owner, repository.name)}
      className="block min-w-0 flex-1 border border-gray-200 rounded-xl px-4 py-3 hover:border-cg-lightblue hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex min-w-0 items-start gap-3">
          <RepoLogo logoUrl={repository.logoUrl ?? null} name={displayName} size={40} />
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p className="flex flex-wrap items-baseline gap-x-2 font-semibold text-gray-800">
              <span>{displayName}</span>
              {latest && isRating(latest.rating) && <RatingBadge rating={latest.rating} />}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-2">
              <LifecycleChip status={repository.lifecycle.status} />
              <SealPill seal={repository.sovereignty?.seal ?? null} coverage={repository.sovereignty} />
              <SfpcPill {...sfpcPillProps(repository.sfpc ?? null)} />
              <DeveloperOverheidPill {...developerOverheidPillProps(repository.developerOverheid)} />
              {repository.basisset.entries.length > 0 && (
                <BasissetChip inBasisset={repository.basisset.entries.some((entry) => entry.inBasisset)} />
              )}
            </p>
            {repository.lifecycle.note && (
              <p className="text-xs text-amber-900">{repository.lifecycle.note}</p>
            )}
            {repository.displayName && (
              <p className="text-xs text-gray-600">{fullName}</p>
            )}
            {repository.shortDescription && (
              <p className="text-sm text-gray-600">{repository.shortDescription}</p>
            )}
            <p className="break-all text-xs text-gray-500">{repository.repoUrl}</p>
          </div>
        </div>
        <div className="text-right text-xs text-gray-500">
          <p>{repository.analysisCount} analyses</p>
          {(repository.openDropCount ?? 0) > 0 && (
            <p className={(repository.overdueDropCount ?? 0) > 0 ? "font-semibold text-red-700" : "text-amber-800"}>
              {repository.openDropCount} open {repository.openDropCount === 1 ? "drop" : "drops"}
              {(repository.overdueDropCount ?? 0) > 0 && `, ${repository.overdueDropCount} overdue`}
            </p>
          )}
          {latest && (
            <p>
              Last: {formatDateTime(latest.checkedAt)}
            </p>
          )}
          {repository.followed && repository.nextCheckAt && (
            <p>
              Next check: {formatDateTime(repository.nextCheckAt)}
            </p>
          )}
        </div>
      </div>
      {(latest || repository.followed || version) && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {status && <RunStatus status={status} />}
          {repository.followed && (
            <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-green-300 text-green-800 bg-green-50">
              Followed
            </span>
          )}
          {version && (
            <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-purple-200 text-purple-700 bg-purple-50">
              Version: {version}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
