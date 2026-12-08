import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import type { RepoSummary } from "@/generated/openapi-client";
import SovereigntyMatrix, { SovereigntyMatrixView } from "@/components/SovereigntyMatrix";
import { dataSource } from "@/lib/dataSource";
import { IS_STATIC_SITE } from "@/lib/dataSource/mode";
import { matrixRows } from "@/lib/sovereignty/matrix";

export const metadata: Metadata = {
  title: "Sovereignty | Common Ground Component Checker",
};

export default async function SovereigntyPage() {
  if (!IS_STATIC_SITE) await connection();
  const loaded = await dataSource()
    .listRepositories({ limit: 500 })
    .then((repositories) => ({ repositories, error: null as string | null }))
    .catch((err: unknown) => ({
      repositories: [] as RepoSummary[],
      error: err instanceof Error ? err.message : "Unable to load the components.",
    }));
  const { error } = loaded;
  const repositories = loaded.repositories;
  const rows = matrixRows(repositories);
  return (
    <Suspense fallback={<SovereigntyMatrixView rows={rows} error={error} profile={{}} onlyMeeting={false} />}>
      <SovereigntyMatrix rows={rows} error={error} />
    </Suspense>
  );
}
