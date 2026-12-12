/**
 * The setup a run measured beyond the defaults: Nextcloud settings
 * (nextcloud-config) and a deployment variant such as OpenRegister's documented
 * lean entry. Such a run is a labelled second result: it never counts as the
 * default run, is kept beside it, and compares only with runs of the same setup.
 */
import { notApplicableLabel } from "./leanEntry";
import { describeNextcloudConfig } from "./nextcloudConfig";
import type { BenchmarkRun } from "./types";

/** True for a run on the default setup, the only kind that is graded and rated. */
export function isDefaultSetup(run: Pick<BenchmarkRun, "nextcloudConfig" | "deploymentVariant">): boolean {
  return !(run.nextcloudConfig && run.nextcloudConfig.length > 0) && !run.deploymentVariant;
}

/** The setup in words, "default" for the default setup, such as "documented lean entry; dbpersistent=true (system)". */
export function describeSetup(run: Pick<BenchmarkRun, "nextcloudConfig" | "deploymentVariant">): string {
  const parts = [
    ...(run.deploymentVariant
      ? [run.deploymentVariant.applicable === false ? notApplicableLabel(run.deploymentVariant.notApplicableReason ?? "no reason header") : run.deploymentVariant.name]
      : []),
    ...(run.nextcloudConfig && run.nextcloudConfig.length > 0 ? [describeNextcloudConfig(run.nextcloudConfig)] : []),
  ];
  return parts.length > 0 ? parts.join("; ") : "default";
}
