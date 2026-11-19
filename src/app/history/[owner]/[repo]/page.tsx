import RepositoryRunPage, { type RepositoryApproval } from "@/components/RepositoryRunPage";
import { getOrganisations, getRepositoryUsage } from "@/lib/apiClient";
import { minUsers } from "@/lib/maintained";
import { organisationSlugsByKey } from "@/lib/organisations";
import { loadRepositoryRun } from "@/lib/repositoryRun";

interface HistoryPageProps {
  params: Promise<{
    owner: string;
    repo: string;
  }>;
}

export default async function RepoHistoryPage({ params }: HistoryPageProps) {
  const { owner: rawOwner, repo: rawRepo } = await params;
  const owner = decodeURIComponent(rawOwner);
  const repo = decodeURIComponent(rawRepo);
  const result = await loadRepositoryRun(owner, repo);

  let approval: RepositoryApproval | undefined;
  if (result.kind === "found") {
    let usage = null;
    try {
      usage = await getRepositoryUsage(result.run.repository.id);
    } catch {
      usage = null;
    }
    let organisationSlugs: Record<string, string> = {};
    try {
      organisationSlugs = Object.fromEntries(organisationSlugsByKey((await getOrganisations()).organisations ?? []));
    } catch {
      organisationSlugs = {};
    }
    approval = { usage, minUsers: minUsers(), today: new Date().toISOString().slice(0, 10), organisationSlugs };
  }

  return <RepositoryRunPage owner={owner} repo={repo} result={result} approval={approval} />;
}
