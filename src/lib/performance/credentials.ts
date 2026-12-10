import type { ScenarioAuth } from "./scenarios";

/**
 * COMPOSER_AUTH for downloads from GitHub with a token, as a bearer token for
 * api.github.com. composer 2.8 rejects a github-oauth token with characters
 * outside [.A-Za-z0-9_] (such as the `-` in a GitHub Actions token) and prints
 * the whole token in its error; it also turns an http-basic entry for
 * github.com with the password `x-oauth-basic` into such a github-oauth token,
 * so only the bearer form avoids that check.
 */
export function composerAuth(githubToken: string): string {
  return JSON.stringify({ bearer: { "api.github.com": githubToken } });
}

/** The app password `occ user:add-app-password` printed, or null. */
export function parseAppPassword(output: string): string | null {
  const lines = output.split("\n").map((line) => line.trim());
  const at = lines.indexOf("app password:");
  const token = at >= 0 ? lines[at + 1] : undefined;
  return token && /^[A-Za-z0-9]{32,}$/.test(token) ? token : null;
}

/**
 * API credentials from a repository's django-setup-configuration files: a ZGW
 * client (vng_api_common_credentials) for a ZGW scenario, a token (tokenauth)
 * for Klantinteracties, and whichever of the two is there for a generic read.
 * Null when the scenario needs one and none is there; a generic read without
 * either is loaded without a login.
 */
export function credentialsFromSetupConfiguration(scenarioId: string, documents: unknown[]): ScenarioAuth | null {
  let zgw: ScenarioAuth | null = null;
  let token: ScenarioAuth | null = null;
  for (const document of documents) {
    if (!document || typeof document !== "object") continue;
    const data = document as Record<string, unknown>;
    const client = (data.vng_api_common_credentials as { items?: Array<{ identifier?: string; secret?: string }> } | undefined)?.items?.[0];
    if (!zgw && client?.identifier && client.secret) zgw = { type: "zgw-jwt", clientId: client.identifier, secret: client.secret };
    const item = (data.tokenauth as { items?: Array<{ token?: string }> } | undefined)?.items?.[0];
    if (!token && item?.token) token = { type: "token", header: "Authorization", prefix: "Token ", token: item.token };
  }
  if (scenarioId === "zgw-zaken") return zgw;
  if (scenarioId === "klantinteracties-partijen") return token;
  if (scenarioId === "generic-openapi-get") return zgw ?? token ?? { type: "none" };
  return null;
}

/** The secret values in a login, for the redactor. */
export function authSecrets(auth: ScenarioAuth): string[] {
  if (auth.type === "basic") return [auth.password];
  if (auth.type === "token") return [auth.token];
  if (auth.type === "zgw-jwt") return [auth.secret];
  return [];
}

/** How a login is used, without its secret, for the stored run. */
export function describeAuth(auth: ScenarioAuth, nextcloudAppPassword = false): string {
  if (auth.type === "basic") {
    return nextcloudAppPassword
      ? `Nextcloud app password of ${auth.user}, created once per run (HTTP Basic, OCS-APIRequest)`
      : `HTTP Basic as ${auth.user}`;
  }
  if (auth.type === "token") return `API token from the repository's development configuration (${auth.header}: ${auth.prefix.trim()})`;
  if (auth.type === "zgw-jwt") return `ZGW JWT (HS256) for client ${auth.clientId} from the repository's development configuration`;
  return "none";
}
