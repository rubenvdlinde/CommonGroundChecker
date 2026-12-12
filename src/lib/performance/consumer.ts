/**
 * The OpenRegister JWT consumer the load of an OpenRegister scenario logs in
 * with. OpenRegister's ConsumerCredentialMiddleware authenticates an API call
 * that carries `Authorization: Bearer <JWT>` and no Nextcloud user as the
 * consumer named by the token's `iss`, verified with the algorithm and key
 * pinned in the consumer's authorizationConfiguration, and acting as its
 * userId. Such a request skips Nextcloud's own login, filesystem setup and
 * session, as an API client of Open Zaak or Open Klant does with its token.
 */
import { createHmac } from "node:crypto";
import type { ScenarioAuth } from "./scenarios";

/** The consumer's name, which is the `iss` of every token the load signs. */
export const JWT_CONSUMER_NAME = "cgc-benchmark";

/** The scenarios whose load runs on OpenRegister's objects API and so logs in with the consumer. */
export const JWT_CONSUMER_SCENARIOS = ["openregister-objects", "openregister-app-objects"];

/** HS256 needs a secret of at least 32 bytes in OpenRegister; the runner uses 64. */
export const JWT_SECRET_BYTES = 32;

export function usesJwtConsumer(scenarioId: string): boolean {
  return JWT_CONSUMER_SCENARIOS.includes(scenarioId);
}

/** The body of POST /index.php/apps/openregister/api/consumers for an HS256 consumer acting as userId. */
export function jwtConsumerRequest(secret: string, userId: string): Record<string, unknown> {
  return {
    name: JWT_CONSUMER_NAME,
    description: "Common Ground Checker benchmark load",
    authorizationType: "jwt",
    authorizationConfiguration: { algorithm: "HS256", publicKey: secret },
    userId,
  };
}

/** The login k6 uses: a JWT signed per virtual user with the consumer's secret (scripts/benchmark/k6/lib.js). */
export function jwtConsumerAuth(secret: string): ScenarioAuth {
  return { type: "zgw-jwt", clientId: JWT_CONSUMER_NAME, secret };
}

function base64url(value: string | Buffer): string {
  return Buffer.from(value).toString("base64url");
}

/** An HS256 JWT with the claims k6 signs (iss, iat, client_id), for the runner's own probe. */
export function signHs256Jwt(issuer: string, secret: string, nowSeconds: number): string {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(
    JSON.stringify({ iss: issuer, iat: nowSeconds, client_id: issuer, user_id: "benchmark", user_representation: "benchmark" })
  );
  const signature = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${signature}`;
}

/**
 * Why the consumer cannot carry the load, from the probe answers, or null
 * when it can: a token signed with the secret must be accepted (200) and one
 * signed with another secret refused (401). An instance whose OpenRegister has
 * no consumer middleware answers both the same, as an anonymous request.
 */
export function jwtProbeFailure(good: { status: number; body: string }, wrong: { status: number }): string | null {
  if (good.status !== 200) return `a request with the consumer's JWT answered HTTP ${good.status}: ${good.body.replace(/\s+/g, " ").slice(0, 160)}`;
  if (wrong.status !== 401) {
    return `a request with a JWT signed with another secret answered HTTP ${wrong.status}, not 401, so OpenRegister did not check the token`;
  }
  return null;
}

/** How the load logged in, for performance.json; the fallback names why the consumer was not used. */
export function describeNextcloudAuth(consumer: boolean, userId: string, fallbackReason: string | null = null): string {
  if (consumer) {
    return `OpenRegister JWT consumer ${JWT_CONSUMER_NAME} (HS256 Bearer token, acting as ${userId}), created once per run; setup calls use a Nextcloud app password`;
  }
  const base = `Nextcloud app password of ${userId}, created once per run (HTTP Basic, OCS-APIRequest)`;
  return fallbackReason ? `${base}; fallback, the OpenRegister JWT consumer could not be used: ${fallbackReason}` : base;
}

/** The number of PHP session keys in `redis-cli --scan --pattern 'PHPREDIS_SESSION:*'` output. */
export function countSessionKeys(scanOutput: string): number {
  return scanOutput.split("\n").filter((line) => line.trim().startsWith("PHPREDIS_SESSION:")).length;
}
