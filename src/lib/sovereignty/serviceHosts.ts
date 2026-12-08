/**
 * Hard-wired endpoints versus optional integrations: a non-EU host named in
 * code that runs as is counts as a dependency; one named where a user picks
 * or fills in a provider is an integration the user can choose. Kept apart
 * from ./codeSignals, which reads the checkout, so pages can use it.
 */

/**
 * Files a user fills in or picks from rather than code that runs as is:
 * environment examples, configuration and data files, and settings, provider
 * or integration folders. An endpoint named there is an optional integration.
 */
const OPTIONAL_CONFIG_FILE = /(^|\/)\.env(\.[^/]+)?$|(^|\/)[^/]+\.env\.(example|sample|dist)$|\.(json|ya?ml|toml|ini|neon|xml|properties|conf|cfg|dist|example|sample)$/i;
const OPTIONAL_CONFIG_DIR = /(^|\/)(settings|providers|integrations|connectors)\//i;

/** Whether a host named in this file is an optional, user-configured integration rather than a hard-wired endpoint. */
export function isOptionalIntegrationFile(filePath: string): boolean {
  return OPTIONAL_CONFIG_FILE.test(filePath) || OPTIONAL_CONFIG_DIR.test(filePath);
}

/** The file of a "host in path" entry. */
function fileOfHost(entry: string): string {
  const at = entry.indexOf(" in ");
  return at >= 0 ? entry.slice(at + 4) : "";
}

/** Hard-wired hosts and optional integrations, also for signals stored before the two were told apart. */
export function splitServiceHosts(code: { telemetryHosts: string[]; optionalIntegrations?: string[] }): {
  hardWired: string[];
  optional: string[];
} {
  const hardWired = code.telemetryHosts.filter((entry) => !isOptionalIntegrationFile(fileOfHost(entry)));
  const optional = code.telemetryHosts.filter((entry) => isOptionalIntegrationFile(fileOfHost(entry)));
  return { hardWired, optional: [...new Set([...(code.optionalIntegrations ?? []), ...optional])] };
}
