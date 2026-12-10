import { matchOpenApiDocument } from "../standards";
import { mainRegisterSlug, type AppRegisterConfig } from "./appObjects";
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
  "openregister-app-objects": {
    id: "openregister-app-objects",
    version: "1",
    title: "OpenRegister objects API on the app's own register",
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
  /** For the app's own register: its slug and the configuration file that defines it */
  register?: { slug: string; config: string };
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

/**
 * The path part of the document's first server URL, with server variables at
 * their defaults, without a trailing slash: "/index.php/apps/dossiq/api/v1"
 * for "https://{host}/index.php/apps/dossiq/api/v1". Empty without one.
 */
export function serverPathPrefix(document: unknown): string {
  const server = (document as { servers?: Array<{ url?: unknown; variables?: Record<string, { default?: unknown }> }> } | null)?.servers?.[0];
  if (!server || typeof server.url !== "string") return "";
  const url = server.url.replace(/\{([^}]+)\}/g, (_, name: string) => {
    const value = server.variables?.[name]?.default;
    return typeof value === "string" ? value : "localhost";
  });
  let pathname: string;
  try {
    pathname = new URL(url, "http://localhost").pathname;
  } catch {
    return "";
  }
  return pathname.replace(/\/+$/, "");
}

function hasRequiredParameter(...parameterLists: unknown[]): boolean {
  return parameterLists.some(
    (list) => Array.isArray(list) && list.some((parameter) => (parameter as { required?: unknown } | null)?.required === true)
  );
}

/**
 * GET paths without path parameters or other required parameters, the list
 * endpoints a generic read can call, under the document's server path.
 */
export function listPaths(document: unknown, limit = 3): string[] {
  const paths = (document as { paths?: Record<string, Record<string, unknown>> } | null)?.paths;
  if (!paths || typeof paths !== "object") return [];
  const prefix = serverPathPrefix(document);
  return Object.entries(paths)
    .filter(
      ([path, item]) =>
        !path.includes("{") &&
        item &&
        typeof item === "object" &&
        "get" in item &&
        !hasRequiredParameter(item.parameters, (item.get as { parameters?: unknown } | null)?.parameters)
    )
    .map(([path]) => path)
    .sort()
    .slice(0, limit)
    .map((path) => (prefix && !path.startsWith(`${prefix}/`) ? `${prefix}${path}` : path));
}

/**
 * The scenario for a component: OpenRegister for the OpenRegister app, the
 * OpenRegister objects API on the app's own register for a Nextcloud app that
 * ships a register configuration, a standard scenario for an OpenAPI file of
 * a standard the runner has one for, else the generic read over the GET list
 * endpoints of its OpenAPI files. Null when there is nothing to derive a
 * scenario from.
 */
export function chooseScenario(
  openApiFiles: OpenApiFile[],
  nextcloudAppId: string | null,
  registerConfigs: AppRegisterConfig[] = []
): ScenarioChoice | null {
  if (nextcloudAppId === "openregister") {
    return { scenario: SCENARIOS["openregister-objects"], reason: "the Nextcloud app openregister" };
  }
  const register = nextcloudAppId ? mainRegisterSlug(registerConfigs, nextcloudAppId) : null;
  if (register) {
    const config = registerConfigs.find((entry) => entry.registers.includes(register))!.path;
    return {
      scenario: SCENARIOS["openregister-app-objects"],
      reason: `the register ${register} in ${config}`,
      register: { slug: register, config },
    };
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

/**
 * Share of failed requests from which a generic read is not measured: the
 * failures (a missing login, a wrong path) answer fast and would pass for speed.
 */
export const GENERIC_MAX_ERROR_RATE = 0.5;

/** Whether a generic read failed too often to say anything about speed. */
export function genericReadFailed(errorRate: number): boolean {
  return errorRate >= GENERIC_MAX_ERROR_RATE;
}

/** An endpoint of a generic read the probe left out of the load, and why. */
export interface SkippedEndpoint {
  path: string;
  status: number;
  reason: string;
}

/**
 * Splits the probed endpoints of a generic read into the ones to load and the
 * ones to leave out. Only an endpoint that answered 2xx with JSON holding data
 * is loaded: one that needs a parameter, a resource that is not there or
 * another kind of session fails for the runner's choice, not for the
 * component, and an empty answer times nothing.
 */
export function splitProbedEndpoints(answers: Array<{ path: string; status: number; body: string }>): {
  load: string[];
  skipped: SkippedEndpoint[];
} {
  const load: string[] = [];
  const skipped: SkippedEndpoint[] = [];
  for (const { path, status, body } of answers) {
    if (status < 200 || status >= 300) skipped.push({ path, status, reason: `HTTP ${status}` });
    else if (!isJson(body)) skipped.push({ path, status, reason: "not JSON" });
    else if (isEmptyListBody(body)) skipped.push({ path, status, reason: "no data" });
    else load.push(path);
  }
  return { load, skipped };
}

function isJson(body: string): boolean {
  try {
    JSON.parse(body);
    return true;
  } catch {
    return false;
  }
}

/**
 * Whether a list endpoint's answer holds no data: an empty body, or JSON
 * whose arrays (at the top or one level down) are all empty and that has at
 * least one, such as `[]` or `{"results": [], "count": 0}`.
 */
export function isEmptyListBody(body: string): boolean {
  if (body.trim() === "") return true;
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    return false;
  }
  const arrays: unknown[][] = [];
  const collect = (node: unknown, depth: number) => {
    if (Array.isArray(node)) arrays.push(node);
    else if (node && typeof node === "object" && depth < 2) for (const child of Object.values(node)) collect(child, depth + 1);
  };
  collect(value, 0);
  return arrays.length > 0 && arrays.every((array) => array.length === 0);
}
