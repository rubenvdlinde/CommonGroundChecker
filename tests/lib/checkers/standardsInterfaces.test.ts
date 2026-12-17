import { describe, expect, it, vi } from "vitest";
import { checkStandards } from "@/lib/checkers/standards";
import { GitHubRepositoryProvider } from "@/lib/providers/github";
import type { RepoContext } from "@/lib/providers/types";
import {
  findAsyncApiFiles,
  findGraphQlFiles,
  matchAsyncApiDocument,
  resolveSupportsId,
  standardUri,
  STANDARD_FAMILIES,
} from "@/lib/standards";

const GRAPHQL_2021 = "https://spec.graphql.org/October2021/";
const ASYNCAPI_300 = "https://www.asyncapi.com/docs/reference/specification/v3.0.0";
const ASYNCAPI_260 = "https://www.asyncapi.com/docs/reference/specification/v2.6.0";

function contextWith(files: Record<string, string>): RepoContext {
  return {
    owner: "example",
    repo: "events",
    projectPath: "example/events",
    repoUrl: "https://github.com/example/events",
    defaultBranch: "main",
    provider: {
      ...GitHubRepositoryProvider,
      getFileContent: vi.fn(async (_context: RepoContext, path: string) => files[path] ?? null),
    },
  };
}

function publiccode(...ids: string[]): string {
  return `publiccodeYmlVersion: "0.8"\nsupports:\n${ids.map((id) => `  - id: "${id}"`).join("\n")}\n`;
}

describe("open interface standards in the registry", () => {
  it("resolves the GraphQL editions, AsyncAPI versions and OpenAPI Specification versions", () => {
    expect(resolveSupportsId(GRAPHQL_2021)).toMatchObject({ kind: "known", version: "October2021" });
    expect(resolveSupportsId(ASYNCAPI_300)).toMatchObject({ kind: "known", version: "3.0.0" });
    expect(resolveSupportsId("https://spec.openapis.org/oas/v3.1.0")).toMatchObject({ kind: "known", version: "3.1.0" });
    expect(resolveSupportsId("https://www.asyncapi.com/docs/reference/specification/v9.9.9")).toMatchObject({
      kind: "unlisted-version",
    });
    expect(resolveSupportsId("https://example.org/not-a-standard/1.0")).toMatchObject({ kind: "unknown" });
    expect(resolveSupportsId("https://gitdocumentatie.logius.nl/publicatie/api/oauth/v1.0/")).toMatchObject({ kind: "known", version: "1.0" });
    expect(resolveSupportsId("https://gitdocumentatie.logius.nl/publicatie/api/oidc/1.0.1/")).toMatchObject({ kind: "known", version: "1.0.1" });
    expect(resolveSupportsId("https://gitdocumentatie.logius.nl/publicatie/fsc/core/1.1.2/")).toMatchObject({ kind: "known", version: "1.1.2" });
    expect(resolveSupportsId("https://www.w3.org/TR/WCAG21/")).toMatchObject({ kind: "known", version: "21" });
    const odata = "https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html";
    expect(resolveSupportsId(odata)).toMatchObject({ kind: "known", version: "4.01" });
    expect(
      resolveSupportsId("https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.0-part1-protocol.html")
    ).toMatchObject({ kind: "unknown" });
    const family = STANDARD_FAMILIES.find((candidate) => candidate.id === "odata");
    expect(family && standardUri(family, "4.0")).toBe(
      "https://docs.oasis-open.org/odata/odata/v4.0/odata-v4.0-part1-protocol.html"
    );
  });

  it("groups them and builds their URIs from the template", () => {
    const graphql = STANDARD_FAMILIES.find((family) => family.id === "graphql");
    expect(graphql?.group).toBe("Open interface standards");
    expect(graphql && standardUri(graphql, "June2018")).toBe("https://spec.graphql.org/June2018/");
  });

  it("finds GraphQL schemas and AsyncAPI documents by file name and reads the AsyncAPI version", () => {
    const tree = ["api/schema.graphql", "src/types.graphqls", "docs/asyncapi.yaml", "README.md", "asyncapi-notes.md"];
    expect(findGraphQlFiles(tree)).toEqual(["api/schema.graphql", "src/types.graphqls"]);
    expect(findAsyncApiFiles(tree)).toEqual(["docs/asyncapi.yaml"]);
    expect(matchAsyncApiDocument({ asyncapi: "3.0.0" }, "docs/asyncapi.yaml")).toMatchObject([
      { version: "3.0.0", method: "document" },
    ]);
    expect(matchAsyncApiDocument({ openapi: "3.0.3" }, "openapi.yaml")).toEqual([]);
    expect(matchAsyncApiDocument(null, "asyncapi.yaml")).toEqual([]);
  });
});

describe("checkStandards with GraphQL and AsyncAPI", () => {
  it("reports declared and found, declared not found, and found not declared", async () => {
    const files = {
      "publiccode.yml": publiccode(GRAPHQL_2021, ASYNCAPI_260),
      "api/schema.graphql": "type Query { hello: String }",
      "events/asyncapi.yaml": "asyncapi: 3.0.0\ninfo:\n  title: Events\n  version: 1.0.0\n",
    };
    const result = await checkStandards(contextWith(files), Object.keys(files));

    expect(result.evidence).toContain("Declared and found: GraphQL (no version) in api/schema.graphql (by document)");
    expect(result.evidence).toContain("Declared, not found in the repository: AsyncAPI 2.6.0");
    expect(result.evidence).toContain("Found in the repository, not declared: AsyncAPI 3.0.0 in events/asyncapi.yaml (by document)");
  });

  it("still marks an id outside the registry", async () => {
    const files = { "publiccode.yml": publiccode("https://example.org/my-standard/1.0") };
    const result = await checkStandards(contextWith(files), Object.keys(files));

    expect(result.evidence).toContain("Not in the registry: https://example.org/my-standard/1.0");
  });
});

describe("Forum Standaardisatie email, transport and identity standards", () => {
  it("resolves the RFC and OASIS addresses and leaves CloudEvents at URI to agree", () => {
    expect(resolveSupportsId("https://www.rfc-editor.org/rfc/rfc7489")).toMatchObject({ kind: "known", version: "RFC7489" });
    expect(resolveSupportsId("https://www.rfc-editor.org/rfc/rfc6797")).toMatchObject({ kind: "known", version: "RFC6797" });
    expect(resolveSupportsId("https://docs.oasis-open.org/security/saml/v2.0/")).toMatchObject({ kind: "known", version: "2.0" });
    expect(resolveSupportsId("https://www.rfc-editor.org/rfc/rfc0001")).toMatchObject({ kind: "unknown" });
    expect(STANDARD_FAMILIES.find((family) => family.id === "cloudevents")?.uriTemplate).toBeNull();
  });
});
