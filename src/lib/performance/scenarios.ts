import { matchOpenApiDocument } from "../standards";
import type { BenchmarkOperation } from "./types";

/** How the load generator authenticates against the API. */
export type ScenarioAuth =
  | { type: "none" }
  | { type: "basic"; user: string; password: string }
  | { type: "token"; header: string; prefix: string; token: string }
  /** A ZGW JWT signed with HS256 for a client id and secret */
  | { type: "zgw-jwt"; clientId: string; secret: string };

/** A standard scenario: the same operations, data and checks for every component that implements the API. */
export interface ScenarioDefinition {
  id: string;
  /** Raise when the operations, payloads or seed change */
  version: string;
  title: string;
  /** The API standard it exercises, or null for the generic scenario */
  standard: string | null;
  generic: boolean;
  operations: BenchmarkOperation[];
  /** Path that answers once the component is up, relative to the base URL */
  healthPath: string;
  /** Statuses of the health path that mean up */
  healthStatus: number[];
}

export const SCENARIOS: Record<string, ScenarioDefinition> = {
  "zgw-zaken": {
    id: "zgw-zaken",
    version: "1",
    title: "ZGW Zaken API",
    standard: "Zaken API",
    generic: false,
    operations: ["list", "search", "read", "create"],
    healthPath: "/zaken/api/v1/",
    healthStatus: [200],
  },
  "klantinteracties-partijen": {
    id: "klantinteracties-partijen",
    version: "1",
    title: "Klantinteracties API (partijen)",
    standard: "Klantinteracties API",
    generic: false,
    operations: ["list", "search", "read", "create"],
    healthPath: "/klantinteracties/api/v1/",
    healthStatus: [200],
  },
  "openregister-objects": {
    id: "openregister-objects",
    version: "1",
    title: "OpenRegister objects API",
    standard: "OpenRegister objects API",
    generic: false,
    operations: ["list", "search", "read", "create"],
    healthPath: "/index.php/apps/openregister/api/registers",
    healthStatus: [200, 401],
  },
  "generic-openapi-get": {
    id: "generic-openapi-get",
    version: "1",
    title: "Generic read (GET list endpoints from the OpenAPI file)",
    standard: null,
    generic: true,
    operations: ["list"],
    healthPath: "/",
    healthStatus: [200, 301, 302, 401, 403, 404],
  },
};

export interface ScenarioChoice {
  scenario: ScenarioDefinition;
  /** Why this scenario: the OpenAPI file or app that decided it */
  reason: string;
  /** For the generic scenario: the GET list paths it reads */
  paths?: string[];
}

/** An OpenAPI document as found in the checkout. */
export interface OpenApiFile {
  path: string;
  document: unknown;
}

function titleOf(document: unknown): string {
  const info = (document as { info?: { title?: unknown } } | null)?.info;
  return typeof info?.title === "string" ? info.title.trim() : "";
}

/** GET paths without path parameters, the list endpoints a generic read can call. */
export function listPaths(document: unknown, limit = 3): string[] {
  const paths = (document as { paths?: Record<string, Record<string, unknown>> } | null)?.paths;
  if (!paths || typeof paths !== "object") return [];
  return Object.entries(paths)
    .filter(([path, item]) => !path.includes("{") && item && typeof item === "object" && "get" in item)
    .map(([path]) => path)
    .sort()
    .slice(0, limit);
}

/**
 * The scenario for a component: OpenRegister for the OpenRegister app, a
 * standard scenario for an OpenAPI file of a standard the runner has one for,
 * else the generic read over the GET list endpoints of its OpenAPI files.
 * Null when there is no OpenAPI file to derive a scenario from.
 */
export function chooseScenario(openApiFiles: OpenApiFile[], nextcloudAppId: string | null): ScenarioChoice | null {
  if (nextcloudAppId === "openregister") {
    return { scenario: SCENARIOS["openregister-objects"], reason: "the Nextcloud app openregister" };
  }
  for (const file of openApiFiles) {
    if (matchOpenApiDocument(file.document, file.path).some((found) => found.family.id === "zgw-zaken")) {
      return { scenario: SCENARIOS["zgw-zaken"], reason: `Zaken API in ${file.path}` };
    }
  }
  for (const file of openApiFiles) {
    if (/klantinteracties/i.test(titleOf(file.document))) {
      return { scenario: SCENARIOS["klantinteracties-partijen"], reason: `Klantinteracties API in ${file.path}` };
    }
  }
  for (const file of openApiFiles) {
    const paths = listPaths(file.document);
    if (paths.length > 0) {
      return { scenario: SCENARIOS["generic-openapi-get"], reason: `GET list endpoints in ${file.path}`, paths };
    }
  }
  return null;
}
