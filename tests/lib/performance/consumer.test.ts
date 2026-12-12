import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  JWT_CONSUMER_NAME,
  countSessionKeys,
  describeNextcloudAuth,
  jwtConsumerAuth,
  jwtConsumerRequest,
  jwtProbeFailure,
  signHs256Jwt,
  usesJwtConsumer,
} from "@/lib/performance/consumer";
import { Redactor } from "@/lib/performance/redact";

const SECRET = "f".repeat(64);

describe("jwtConsumerRequest", () => {
  it("creates an HS256 consumer whose secret is OpenRegister's publicKey, acting as the given user", () => {
    expect(jwtConsumerRequest(SECRET, "admin")).toEqual({
      name: JWT_CONSUMER_NAME,
      description: expect.any(String),
      authorizationType: "jwt",
      authorizationConfiguration: { algorithm: "HS256", publicKey: SECRET },
      userId: "admin",
    });
  });

  it("gives k6 a zgw-jwt login with the consumer name as issuer", () => {
    expect(jwtConsumerAuth(SECRET)).toEqual({ type: "zgw-jwt", clientId: JWT_CONSUMER_NAME, secret: SECRET });
  });

  it("is used for the OpenRegister scenarios only", () => {
    expect(usesJwtConsumer("openregister-objects")).toBe(true);
    expect(usesJwtConsumer("openregister-app-objects")).toBe(true);
    expect(usesJwtConsumer("generic-openapi-get")).toBe(false);
    expect(usesJwtConsumer("zgw-zaken")).toBe(false);
  });
});

describe("signHs256Jwt", () => {
  it("signs iss and iat with HS256 over the header and payload", () => {
    const token = signHs256Jwt("cgc-benchmark", SECRET, 1_800_000_000);
    const [header, payload, signature] = token.split(".");
    expect(JSON.parse(Buffer.from(header, "base64url").toString())).toEqual({ alg: "HS256", typ: "JWT" });
    expect(JSON.parse(Buffer.from(payload, "base64url").toString())).toMatchObject({ iss: "cgc-benchmark", iat: 1_800_000_000 });
    expect(signature).toBe(createHmac("sha256", SECRET).update(`${header}.${payload}`).digest("base64url"));
    // The shape OpenRegister's ConsumerCredentialMiddleware accepts as a bearer JWT.
    expect(token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/);
  });

  it("is scrubbed by the redactor, as is the secret once added", () => {
    const token = signHs256Jwt("cgc-benchmark", SECRET, 1_800_000_000);
    const out = new Redactor().add(SECRET).redact(`token ${token} body {"publicKey":"${SECRET}"}`);
    expect(out).not.toContain(token);
    expect(out).not.toContain(SECRET);
  });
});

describe("jwtProbeFailure", () => {
  it("accepts a consumer whose token is admitted and a wrong one refused", () => {
    expect(jwtProbeFailure({ status: 200, body: "{}" }, { status: 401 })).toBeNull();
  });

  it("names a refused consumer token", () => {
    expect(jwtProbeFailure({ status: 401, body: '{"error":"Unauthorized"}' }, { status: 401 })).toMatch(/consumer's JWT answered HTTP 401/);
  });

  it("names an OpenRegister that does not check the token at all", () => {
    expect(jwtProbeFailure({ status: 200, body: "{}" }, { status: 200 })).toMatch(/did not check the token/);
  });
});

describe("describeNextcloudAuth", () => {
  it("says the consumer carried the load", () => {
    expect(describeNextcloudAuth(true, "admin")).toMatch(/^OpenRegister JWT consumer cgc-benchmark \(HS256 Bearer token, acting as admin\)/);
  });

  it("says when the app password was a fallback, and why", () => {
    const text = describeNextcloudAuth(false, "admin", "POST answered HTTP 404");
    expect(text).toMatch(/^Nextcloud app password of admin/);
    expect(text).toContain("fallback, the OpenRegister JWT consumer could not be used: POST answered HTTP 404");
    expect(describeNextcloudAuth(false, "admin")).not.toContain("fallback");
  });
});

describe("countSessionKeys", () => {
  it("counts the PHP session keys redis-cli --scan printed", () => {
    expect(countSessionKeys("PHPREDIS_SESSION:abc\nPHPREDIS_SESSION:def\n\n")).toBe(2);
    expect(countSessionKeys("")).toBe(0);
  });
});
