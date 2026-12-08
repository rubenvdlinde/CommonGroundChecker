import { IS_STATIC_SITE } from "@/lib/dataSource/mode";
import { staticRepositoryParams } from "@/lib/dataSource/staticDataSource";
import { componentAttestation } from "@/lib/declarations/exports";
import { CSF } from "@/lib/frameworks/csf";
import { loadRepositoryRun } from "@/lib/repositoryRun";

/** The static export writes one file per component; the server answers on request. */
export const dynamic = IS_STATIC_SITE ? "force-static" : "force-dynamic";
export const generateStaticParams = IS_STATIC_SITE ? staticRepositoryParams : undefined;

/** The component's measured and declared CSF answers of its latest run, as a CycloneDX 1.7 attestation. */
export async function GET(_request: Request, { params }: { params: Promise<{ owner: string; repo: string }> }) {
  const { owner: rawOwner, repo: rawRepo } = await params;
  const owner = decodeURIComponent(rawOwner);
  const repo = decodeURIComponent(rawRepo);
  const result = await loadRepositoryRun(owner, repo);
  if (result.kind !== "found" || !result.run.selected) return new Response("Not found", { status: 404 });
  const { run } = result;
  const { results } = result.run.selected;
  const now = new Date();
  const bom = componentAttestation(
    CSF,
    {
      owner: run.repository.owner,
      repo: run.repository.name,
      repoUrl: run.repository.repoUrl,
      version: run.runs[0]?.version ?? run.repoMeta.version ?? null,
    },
    results,
    { today: now.toISOString().slice(0, 10), timestamp: now.toISOString().replace(/\.\d{3}Z$/, "Z") }
  );
  return new Response(`${JSON.stringify(bom, null, 2)}\n`, {
    headers: { "Content-Type": "application/vnd.cyclonedx+json" },
  });
}
