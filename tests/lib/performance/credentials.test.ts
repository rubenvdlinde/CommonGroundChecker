import { describe, expect, it } from "vitest";
import { authSecrets, composerAuth, credentialsFromSetupConfiguration, describeAuth, parseAppPassword } from "@/lib/performance/credentials";

const zgwConfig = { vng_api_common_credentials: { items: [{ identifier: "open-zaak", secret: "G2LIVfXal1J93puQkV3O" }] } };
const tokenConfig = { tokenauth: { items: [{ token: "18b63b0e4d4ac3a5c21f19a0f4bff5c1" }] } };

describe("composerAuth", () => {
  it("passes a GitHub Actions token as http-basic, which composer does not reject for its characters", () => {
    const token = "ghs_fake-token.with-dashes_and.dots";
    const auth = JSON.parse(composerAuth(token));
    expect(auth).toEqual({ "http-basic": { "github.com": { username: token, password: "x-oauth-basic" } } });
    expect(auth["github-oauth"]).toBeUndefined();
  });
});

describe("parseAppPassword", () => {
  it("reads the app password occ printed", () => {
    const token = "A".repeat(36) + "b".repeat(36);
    expect(parseAppPassword(`app password:\n${token}\n`)).toBe(token);
  });

  it("returns null for an error or a malformed answer", () => {
    expect(parseAppPassword("The given password is invalid for login admin")).toBeNull();
    expect(parseAppPassword("app password:\n")).toBeNull();
    expect(parseAppPassword("app password:\nshort")).toBeNull();
  });
});

describe("credentialsFromSetupConfiguration", () => {
  it("uses the ZGW client for the Zaken scenario", () => {
    expect(credentialsFromSetupConfiguration("zgw-zaken", [tokenConfig, zgwConfig])).toEqual({
      type: "zgw-jwt",
      clientId: "open-zaak",
      secret: "G2LIVfXal1J93puQkV3O",
    });
    expect(credentialsFromSetupConfiguration("zgw-zaken", [tokenConfig])).toBeNull();
  });

  it("uses the token for Klantinteracties", () => {
    expect(credentialsFromSetupConfiguration("klantinteracties-partijen", [zgwConfig, tokenConfig])).toEqual({
      type: "token",
      header: "Authorization",
      prefix: "Token ",
      token: "18b63b0e4d4ac3a5c21f19a0f4bff5c1",
    });
  });

  it("logs a generic read in with whichever credential the configuration has, else without one", () => {
    expect(credentialsFromSetupConfiguration("generic-openapi-get", [null, zgwConfig])?.type).toBe("zgw-jwt");
    expect(credentialsFromSetupConfiguration("generic-openapi-get", [tokenConfig])?.type).toBe("token");
    expect(credentialsFromSetupConfiguration("generic-openapi-get", [{ oidc_db_config_enable: true }])).toEqual({ type: "none" });
  });

  it("has no credentials for an unknown scenario", () => {
    expect(credentialsFromSetupConfiguration("other", [zgwConfig])).toBeNull();
  });
});

describe("describeAuth and authSecrets", () => {
  it("describes a login without its secret", () => {
    const appPassword = { type: "basic" as const, user: "admin", password: "x".repeat(72) };
    expect(describeAuth(appPassword, true)).toBe("Nextcloud app password of admin, created once per run (HTTP Basic, OCS-APIRequest)");
    expect(describeAuth(appPassword, true)).not.toContain("xxxx");
    expect(describeAuth({ type: "zgw-jwt", clientId: "open-zaak", secret: "s" })).toContain("client open-zaak");
    expect(describeAuth({ type: "none" })).toBe("none");
  });

  it("lists the secret of each kind of login", () => {
    expect(authSecrets({ type: "basic", user: "admin", password: "p" })).toEqual(["p"]);
    expect(authSecrets({ type: "token", header: "Authorization", prefix: "Token ", token: "t" })).toEqual(["t"]);
    expect(authSecrets({ type: "zgw-jwt", clientId: "c", secret: "s" })).toEqual(["s"]);
    expect(authSecrets({ type: "none" })).toEqual([]);
  });
});
