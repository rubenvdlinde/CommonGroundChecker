import { describe, expect, it, vi } from "vitest";
import * as github from "@/lib/github";
import { checkOwaspSecureCoding, isPascalCaseName, isSecretLookAlike, stripCommentLines } from "@/lib/checkers/owaspSecureCoding";

describe("OWASP secure coding checker", () => {
  it("passes when no risky patterns are found", async () => {
    vi.spyOn(github, "getFileContent").mockResolvedValueOnce(
      "export function safeAdd(a, b) { return a + b; }"
    );

    const result = await checkOwaspSecureCoding("owner", "repo", ["src/main.ts"]);

    expect(result.status).toBe("pass");
    expect(result.message).toContain("No obvious OWASP-style risky coding patterns");
  });

  it("warns when a risky pattern is detected", async () => {
    vi.spyOn(github, "getFileContent").mockResolvedValueOnce(
      "const hash = crypto.createHash('md5');"
    );

    const result = await checkOwaspSecureCoding("owner", "repo", ["src/main.ts"]);

    expect(result.status).toBe("warn");
    expect(result.evidence?.[0]).toContain("Weak hash algorithm");
  });

  it.each([
    ["a PHP closure", "$ids = array_map(function ($item) { return $item->id; }, $items);"],
    ["a JavaScript anonymous function", "items.forEach(function (item) { console.log(item); });"],
    ["a method call named Function", "registry.Function(name);"],
  ])("does not flag %s as dynamic code execution", async (_label, code) => {
    vi.spyOn(github, "getFileContent").mockResolvedValueOnce(code);

    const result = await checkOwaspSecureCoding("owner", "repo", ["src/main.ts"]);

    expect(result.status).toBe("pass");
  });

  it.each([
    ["the Function constructor", 'const run = new Function("return 1");'],
    ["eval", "eval(userInput);"],
    ["a string timer", 'setTimeout("doWork()", 10);'],
  ])("flags %s as dynamic code execution", async (_label, code) => {
    vi.spyOn(github, "getFileContent").mockResolvedValueOnce(code);

    const result = await checkOwaspSecureCoding("owner", "repo", ["src/main.ts"]);

    expect(result.status).toBe("warn");
    expect(result.evidence?.[0]).toContain("Dynamic code execution");
  });

  it.each([
    ["a PyTorch eval() method", "model.eval()"],
    ["a PHP eval() method", "$result = $parser->eval($expression);"],
    ["a docblock that names eval()", "/**\n * A parser, not eval(), reads these expressions.\n */\nfunction parse() {}"],
    ["a line comment that names eval()", "// never eval() user input\nconst x = 1;"],
    ["a Python comment that names eval()", "# no eval() here\nx = 1"],
  ])("does not flag %s as dynamic code execution", async (_label, code) => {
    vi.spyOn(github, "getFileContent").mockResolvedValueOnce(code);

    const result = await checkOwaspSecureCoding("owner", "repo", ["src/main.ts"]);

    expect(result.status).toBe("pass");
  });

  it.each([
    ["the name of a setting", "public const CONFIG_SECRET = 'portal_assertion_secret';"],
    ["a key prefix", "private const SECRET = 'example-set-secret:sha256:';"],
    ["a redaction placeholder", "$secret = '[redacted]';"],
    ["a regular expression", "private const TOKEN = '/@([a-z][a-z0-9._-]{0,63})/u';"],
    ["a regular expression with an escaped quote", "private const TOKEN = '/(?<![\\p{L}._@\\'-])@(?:\"([^\"]{1,64})\")/u';"],
    ["a map from format to input type", "const types = { password: 'password' };"],
    ["a bound Vue attribute", '<TokenDisplay :token="createdToken" />'],
    ["a template placeholder", "private const REGISTER_TOKEN = '{registerSlug}';"],
    ["a mustache placeholder", "{ id: 'userId', token: '{{user.id}}' },"],
    ["a JSON body template", "apiKey: '{\\n\\t\"apiKey\": \"\"\\n}',"],
    ["a config key name", "public const CONFIG_KEY_PROVIDER_API_KEY = 'weather_provider_api_key';"],
    ["a CSS custom property", "private const MAIN_BACKGROUND_TOKEN = '--color-main-background';"],
    ["a marker value", "public const BROKER_MANAGED_SECRET = '__managed_by_credential_broker__';"],
    ["a camelCase identifier", "confirmPassword: 'restartMismatchDebounce',"],
    ["a Vue model binding", '<Form v-model:newPassword="newPassword" />'],
    ["a union of reason codes", "export type InvalidPassword = 'length_too_short' | 'no_kind'"],
    ["a regular expression body", "private const AMOUNT_TOKEN = '(?:EUR)?\\s?[0-9]{1,3}[.,][0-9]{2}';"],
    ["a query string around a call", "$url = $base . '?token=' . rawurlencode($this->sign(action: 'cancel'));"],
    ["a selector around a variable", "el.querySelector('.swatch[data-token=\"' + name + '\"]')"],
    ["a reason text", "public const REASON_AS_SECRET = 'copy was created as a secret of its own';"],
    ["an icon component name", "const icons = { api_key: 'CodeTags', user: 'UserIcon' };"],
    ["a PascalCase token name", "const token = 'UserIconOutline';"],
    ["a key whose value is on the next line", "const icons = {\n  api_key:\n    'CodeTagsAndMore12',\n};"],
    ["a key whose value is after a blank line", "$secret =\n\n'f3Kq9ZpL0aWx7Rt2';"],
  ])("does not flag %s as a hardcoded secret", async (_label, code) => {
    vi.spyOn(github, "getFileContent").mockResolvedValueOnce(code);

    const result = await checkOwaspSecureCoding("owner", "repo", ["src/main.ts"]);

    expect(result.status).toBe("pass");
  });

  it.each([
    ["a random token", "const token = 'f3Kq9ZpL0aWx7Rt2';"],
    ["a word with digits", "$password = 'password123';"],
    ["a prefixed random secret", "API_KEY = 'secret_9fQxT2bLm8Zr'"],
    ["an object credential", 'const config = { apiKey: "AbCdEf123456GhIj" };'],
    ["a capitalised password", "$password = 'CorrectHorseBattery';"],
    ["a short passphrase", "$password = 'correct horse battery staple';"],
    ["a key with a trailing pad", "const token = 'dGhpc2lzYXRva2Vu==';"],
    ["a PascalCase name with digits", "const token = 'CodeTags2024';"],
    ["a mixed-case random key", "const apiKey = 'aBcDeFgHiJkLmN';"],
    ["a long hex key", "api_key = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'"],
    ["a long base64 key", "const secret = 'c2VjcmV0LWtleS1mb3ItdGVzdGluZy1vbmx5';"],
    ["a same-line key with tab spacing", "const token =\t'f3Kq9ZpL0aWx7Rt2';"],
  ])("flags %s as a hardcoded secret", async (_label, code) => {
    vi.spyOn(github, "getFileContent").mockResolvedValueOnce(code);

    const result = await checkOwaspSecureCoding("owner", "repo", ["src/main.ts"]);

    expect(result.status).toBe("warn");
    expect(result.evidence?.[0]).toContain("Possible hardcoded secret");
  });

  it("keeps code lines and attribute lines when blanking comments", () => {
    expect(stripCommentLines("#[Route('x')]\n# note\n$a = 1; // eval()\n * doc")).toBe("#[Route('x')]\n\n$a = 1; // eval()\n");
  });

  it("tells look-alikes from values that may be secrets", () => {
    expect(isSecretLookAlike("openregister_case_token")).toBe(true);
    expect(isSecretLookAlike("<your-api-key>")).toBe(true);
    expect(isSecretLookAlike("mysecretpassword")).toBe(false);
    expect(isSecretLookAlike("token_8aF3kQ")).toBe(false);
    expect(isSecretLookAlike("{{unsubscribe_link}}")).toBe(true);
    expect(isSecretLookAlike("hunter2hunter")).toBe(false);
    expect(isSecretLookAlike("Summer-Holiday")).toBe(false);
  });

  it("tells PascalCase and camelCase names from random values", () => {
    expect(isPascalCaseName("CodeTags")).toBe(true);
    expect(isPascalCaseName("UserIcon")).toBe(true);
    expect(isPascalCaseName("chartBar")).toBe(true);
    expect(isPascalCaseName("Codetags")).toBe(false);
    expect(isPascalCaseName("CodeTags2")).toBe(false);
    expect(isPascalCaseName("Code_Tags")).toBe(false);
    expect(isPascalCaseName("aBcDeFgHiJkLmN")).toBe(false);
    expect(isPascalCaseName("ABCDEFGH")).toBe(false);
  });
});
