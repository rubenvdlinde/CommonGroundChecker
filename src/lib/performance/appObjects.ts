import type { BenchmarkRun } from "./types";

/**
 * The OpenRegister objects scenario for a Nextcloud app that keeps its data
 * in OpenRegister: the register the app ships, a schema of it chosen by a
 * fixed rule, and objects generated from that schema's own definition.
 */

/** A register configuration a Nextcloud app ships, such as lib/Settings/dossiq_register.json. */
export interface AppRegisterConfig {
  /** File in the repository */
  path: string;
  /** Slugs of the registers it defines, in file order */
  registers: string[];
}

/**
 * The register configurations of a Nextcloud app: JSON files under
 * lib/Settings/ (not in a fragment directory) whose x-openregister block names
 * the app and that define at least one register. Mock and demo data files are
 * left out, they hold example objects rather than the app's own register.
 */
export function findAppRegisterConfigs(files: Array<{ path: string; document: unknown }>, appId: string): AppRegisterConfig[] {
  const found: AppRegisterConfig[] = [];
  for (const { path, document } of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    if (!/^lib\/Settings\/[^/]+\.json$/.test(path) || /mock|demo|seed/i.test(path)) continue;
    const doc = document as { "x-openregister"?: { app?: unknown }; components?: { registers?: Record<string, { slug?: unknown }> } } | null;
    if (!doc || typeof doc !== "object" || doc["x-openregister"]?.app !== appId) continue;
    const registers = Object.entries(doc.components?.registers ?? {}).map(([key, register]) =>
      typeof register?.slug === "string" && register.slug ? register.slug : key
    );
    if (registers.length > 0) found.push({ path, registers });
  }
  return found;
}

/** The files a plan reads to find the app's register configurations. */
export function registerConfigCandidates(tree: string[]): string[] {
  return tree.filter((file) => /^lib\/Settings\/[^/]+\.json$/.test(file) && !/mock|demo|seed/i.test(file));
}

/**
 * The app's main register: the one whose slug is the app id, else the first
 * register of the first configuration file. Null without any.
 */
export function mainRegisterSlug(configs: AppRegisterConfig[], appId: string): string | null {
  const all = configs.flatMap((config) => config.registers);
  return all.find((slug) => slug.toLowerCase() === appId.toLowerCase()) ?? all[0] ?? null;
}

/** A register as GET /api/registers lists it. */
export interface LiveRegister {
  id: number | string;
  slug?: string;
  title?: string;
  /** Schema ids, or schema objects with an id */
  schemas?: unknown[];
}

/** A schema as OpenRegister's API returns it. */
export interface LiveSchema {
  id: number | string;
  slug?: string;
  title?: string;
  required?: unknown;
  properties?: Record<string, unknown>;
}

/** One property of a generated object. */
export interface FieldPlan {
  name: string;
  /** "unique": a string unique per object (the search field); "number": the object's number; "fixed": `value` */
  kind: "unique" | "number" | "fixed";
  value?: unknown;
}

/** A schema the scenario can create objects in, with how to build one. */
export interface ObjectCandidate {
  register: number | string;
  registerSlug: string;
  schema: number | string;
  schemaSlug: string;
  /** The string property the search operation filters on, unique per object */
  searchField: string;
  fields: FieldPlan[];
  /** Properties of the schema, the measure of how representative it is */
  propertyCount: number;
}

/** A schema of the register the scenario cannot generate objects for, and why. */
export interface RejectedSchema {
  schema: string;
  reason: string;
}

/** The rule that picks the schema, stored with the result so a reader can repeat it. */
export const SCHEMA_RULE =
  "the schema of the app's main register with the most properties among those whose required properties the runner can generate " +
  "(no reference to another object, no pattern) and that have a plain string property to search on; " +
  "ties in the order the register lists its schemas; the next one when the app refuses a generated object";

/** The live register matching a slug, case-insensitive. */
export function findLiveRegister(registers: LiveRegister[], slug: string): LiveRegister | null {
  return registers.find((register) => (register.slug ?? "").toLowerCase() === slug.toLowerCase()) ?? null;
}

/** The schema ids of a register, in the order it lists them, each once. */
export function registerSchemaIds(register: LiveRegister): string[] {
  return (register.schemas ?? [])
    .map((entry) => (entry && typeof entry === "object" ? (entry as { id?: unknown }).id : entry))
    .filter((id): id is string | number => typeof id === "string" || typeof id === "number")
    .map(String)
    .filter((id, index, ids) => ids.indexOf(id) === index);
}

type PropertySpec = Record<string, unknown>;

function typeOf(spec: PropertySpec): string | null {
  const type = spec.type;
  if (Array.isArray(type)) return (type.find((t) => t !== "null") as string | undefined) ?? null;
  return typeof type === "string" ? type : null;
}

function isReference(spec: PropertySpec): boolean {
  return (
    typeof spec.$ref === "string" ||
    (spec.objectConfiguration !== undefined && spec.objectConfiguration !== null && typeOf(spec) === "object") ||
    typeof spec.inversedBy === "string" ||
    (typeof spec.items === "object" && spec.items !== null && typeof (spec.items as PropertySpec).$ref === "string")
  );
}

function hasValue(value: unknown): boolean {
  return value !== undefined && value !== null && !(typeof value === "string" && value === "");
}

const FORMAT_VALUES: Record<string, string> = {
  date: "2026-01-01",
  "date-time": "2026-01-01T00:00:00+00:00",
  time: "12:00:00",
  email: "benchmark@example.org",
  "idn-email": "benchmark@example.org",
  uri: "https://example.org/benchmark",
  url: "https://example.org/benchmark",
  "uri-reference": "https://example.org/benchmark",
  iri: "https://example.org/benchmark",
  hostname: "example.org",
  ipv4: "192.0.2.1",
  ipv6: "2001:db8::1",
};

function numberIn(spec: PropertySpec, integer: boolean): number {
  const min = typeof spec.minimum === "number" ? spec.minimum : typeof spec.exclusiveMinimum === "number" ? spec.exclusiveMinimum + 1 : null;
  const max = typeof spec.maximum === "number" ? spec.maximum : typeof spec.exclusiveMaximum === "number" ? spec.exclusiveMaximum - 1 : null;
  let value = min ?? 1;
  if (max !== null && value > max) value = max;
  return integer ? Math.ceil(value) : value;
}

function stringOfLength(spec: PropertySpec): string {
  const min = typeof spec.minLength === "number" ? spec.minLength : 0;
  const max = typeof spec.maxLength === "number" ? spec.maxLength : null;
  let value = "benchmark";
  if (value.length < min) value = value.padEnd(min, "x");
  if (max !== null && value.length > max) value = value.slice(0, Math.max(max, 0));
  return value;
}

/**
 * A fixed valid value for a property, or a reason why the runner cannot make
 * one: a reference to another object, a pattern, or a shape it does not know.
 */
export function valueFor(spec: unknown): { value: unknown } | { reason: string } {
  if (!spec || typeof spec !== "object") return { reason: "no definition" };
  const s = spec as PropertySpec;
  if (s.const !== undefined) return { value: s.const };
  if (Array.isArray(s.enum)) {
    const first = s.enum.find((item) => item !== null);
    return first === undefined ? { reason: "an empty enum" } : { value: first };
  }
  if (hasValue(s.default)) return { value: s.default };
  if (isReference(s)) return { reason: "a reference to another object" };
  const type = typeOf(s);
  if (type === "string") {
    if (typeof s.pattern === "string") return { reason: "a pattern" };
    const format = typeof s.format === "string" ? s.format : null;
    // A required uuid points at another object, which the runner does not create.
    if (format === "uuid") return { reason: "a reference to another object" };
    if (format && FORMAT_VALUES[format]) return { value: FORMAT_VALUES[format] };
    if (format && !["text", "textarea", "markdown", "html"].includes(format)) return { reason: `format ${format}` };
    return { value: stringOfLength(s) };
  }
  if (type === "integer") return { value: numberIn(s, true) };
  if (type === "number") return { value: numberIn(s, false) };
  if (type === "boolean") return { value: false };
  if (type === "array") {
    const minItems = typeof s.minItems === "number" ? s.minItems : 0;
    if (minItems === 0) return { value: [] };
    const item = valueFor(s.items);
    if ("reason" in item) return { reason: `array items: ${item.reason}` };
    return { value: Array.from({ length: minItems }, () => item.value) };
  }
  if (type === "object") {
    const required = Array.isArray(s.required) ? s.required : [];
    if (required.length > 0) return { reason: "an object with required properties" };
    return { value: {} };
  }
  return { reason: type ? `type ${type}` : "no type" };
}

/** The required property names of a schema: its `required` list and properties flagged `required: true`. */
export function requiredProperties(schema: LiveSchema): string[] {
  const names = new Set<string>(Array.isArray(schema.required) ? schema.required.filter((name): name is string => typeof name === "string") : []);
  for (const [name, spec] of Object.entries(schema.properties ?? {})) {
    if (spec && typeof spec === "object" && (spec as PropertySpec).required === true) names.add(name);
  }
  return [...names].sort();
}

function isPlainString(spec: unknown): boolean {
  if (!spec || typeof spec !== "object") return false;
  const s = spec as PropertySpec;
  const maxLength = typeof s.maxLength === "number" ? s.maxLength : null;
  return (
    typeOf(s) === "string" &&
    !Array.isArray(s.enum) &&
    s.const === undefined &&
    typeof s.pattern !== "string" &&
    !isReference(s) &&
    (typeof s.format !== "string" || ["text", "textarea", "markdown"].includes(s.format)) &&
    (maxLength === null || maxLength >= 40) &&
    (s as { readOnly?: unknown }).readOnly !== true &&
    (s as { immutable?: unknown }).immutable !== true
  );
}

const SEARCH_NAMES = ["name", "title", "naam", "titel", "label", "subject", "summary", "description", "omschrijving"];

/** The property the search filters on: a plain string, a required one first, then a usual name, then the first by name. */
export function searchFieldOf(schema: LiveSchema): string | null {
  const properties = schema.properties ?? {};
  const plain = Object.keys(properties).filter((name) => isPlainString(properties[name]));
  if (plain.length === 0) return null;
  const required = new Set(requiredProperties(schema));
  const rank = (name: string) => {
    const usual = SEARCH_NAMES.indexOf(name.toLowerCase());
    return (required.has(name) ? 0 : 100) + (usual === -1 ? 50 : usual);
  };
  return [...plain].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))[0];
}

/** How to build objects for a schema, or why the runner cannot. */
export function planObject(schema: LiveSchema): { searchField: string; fields: FieldPlan[] } | { reason: string } {
  const properties = schema.properties ?? {};
  const searchField = searchFieldOf(schema);
  if (!searchField) return { reason: "no plain string property to search on" };
  const fields: FieldPlan[] = [{ name: searchField, kind: "unique" }];
  for (const name of requiredProperties(schema)) {
    if (name === searchField) continue;
    if (!(name in properties)) return { reason: `required property ${name} has no definition` };
    const made = valueFor(properties[name]);
    if ("reason" in made) return { reason: `required property ${name} is ${made.reason}` };
    const type = typeOf(properties[name] as PropertySpec);
    const spec = properties[name] as PropertySpec;
    const free = !Array.isArray(spec.enum) && spec.const === undefined && !hasValue(spec.default);
    fields.push(free && type === "integer" && spec.minimum === undefined && spec.maximum === undefined
      ? { name, kind: "number" }
      : { name, kind: "fixed", value: made.value });
  }
  return { searchField, fields };
}

/** At most this many schemas are offered to the seed, in the order of the rule. */
export const MAX_CANDIDATES = 8;

/**
 * The schemas of the app's main register the scenario can create objects in,
 * in the order of SCHEMA_RULE, and the ones it cannot, with the reason.
 */
export function objectCandidates(
  register: LiveRegister,
  schemas: LiveSchema[]
): { candidates: ObjectCandidate[]; rejected: RejectedSchema[] } {
  const byId = new Map(schemas.map((schema) => [String(schema.id), schema]));
  const ordered = registerSchemaIds(register).map((id) => byId.get(id)).filter((schema): schema is LiveSchema => schema !== undefined);
  const candidates: Array<ObjectCandidate & { order: number }> = [];
  const rejected: RejectedSchema[] = [];
  ordered.forEach((schema, order) => {
    const slug = schema.slug ?? String(schema.id);
    const plan = planObject(schema);
    if ("reason" in plan) {
      rejected.push({ schema: slug, reason: plan.reason });
      return;
    }
    candidates.push({
      register: register.id,
      registerSlug: register.slug ?? String(register.id),
      schema: schema.id,
      schemaSlug: slug,
      searchField: plan.searchField,
      fields: plan.fields,
      propertyCount: Object.keys(schema.properties ?? {}).length,
      order,
    });
  });
  candidates.sort((a, b) => b.propertyCount - a.propertyCount || a.order - b.order);
  return {
    candidates: candidates.slice(0, MAX_CANDIDATES).map((candidate) => {
      const copy: ObjectCandidate & { order?: number } = { ...candidate };
      delete copy.order;
      return copy;
    }),
    rejected,
  };
}

/** The items of an OpenRegister list answer: `results`, or the body itself when it is an array. */
export function listItems(body: unknown): unknown[] {
  if (Array.isArray(body)) return body;
  const results = (body as { results?: unknown } | null)?.results;
  return Array.isArray(results) ? results : [];
}

/** The register and schema the seed settled on, from the setup data of the k6 seed run. */
export function appObjectTarget(setupData: unknown, config: string, rejected: RejectedSchema[]): NonNullable<BenchmarkRun["target"]> | null {
  const data = setupData as {
    registerSlug?: string;
    schemaSlug?: string;
    searchField?: string;
    refused?: Array<{ schema: string; status: number }>;
  } | null;
  if (!data?.registerSlug || !data.schemaSlug || !data.searchField) return null;
  return {
    register: data.registerSlug,
    schema: data.schemaSlug,
    searchField: data.searchField,
    config,
    rule: SCHEMA_RULE,
    skippedSchemas: [
      ...(data.refused ?? []).map((refusal) => ({ schema: refusal.schema, reason: `the app refused a generated object (HTTP ${refusal.status})` })),
      ...rejected,
    ],
  };
}
