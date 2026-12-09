/**
 * Compares an implementation's OpenAPI file with the official one of a
 * standard: which operations of the standard it has, and, for each operation
 * that takes a request body, which fields the standard requires a client to
 * send in that body (required and not readOnly) the implementation's body has.
 *
 * An operation matches when the method is the same and the implementation's
 * path, with every path parameter read as one placeholder, ends with the
 * standard's path. That allows a base path such as /api/zgw/zaken/v1 in front
 * of the standard's /zaken/{uuid}. Bodies are compared per operation, not per
 * schema name, because implementations name their schemas their own way.
 */

const METHODS = ["get", "put", "post", "patch", "delete", "head", "options"];

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** A path with every parameter as {}, lower case, without a trailing slash. */
export function normalisePath(value: string): string {
  const path = value.replace(/\{[^}]*\}/g, "{}").toLowerCase().replace(/\/+$/, "");
  return path.startsWith("/") ? path : `/${path}`;
}

interface Operation {
  /** "METHOD /path", the path normalised */
  key: string;
  method: string;
  path: string;
  definition: Record<string, unknown>;
}

function operationList(document: unknown): Operation[] {
  const paths = record(record(document)?.paths);
  if (!paths) return [];
  const operations = new Map<string, Operation>();
  for (const [path, item] of Object.entries(paths)) {
    const methods = record(item);
    if (!methods) continue;
    for (const method of METHODS) {
      const definition = record(methods[method]);
      if (!definition) continue;
      const normalised = normalisePath(path);
      const key = `${method.toUpperCase()} ${normalised}`;
      if (!operations.has(key)) operations.set(key, { key, method, path: normalised, definition });
    }
  }
  return [...operations.values()].sort((a, b) => a.key.localeCompare(b.key));
}

/** Every operation of a document as "METHOD /path", paths normalised. */
export function operationsOf(document: unknown): string[] {
  return operationList(document).map((operation) => operation.key);
}

/** A normalised path starts with "/", so endsWith matches at a segment boundary. */
function implementsOperation(implementation: Operation, reference: Operation): boolean {
  return (
    implementation.method === reference.method &&
    (implementation.path === reference.path || implementation.path.endsWith(reference.path))
  );
}

/** The schemas a $ref can point at: components.schemas (OpenAPI 3) or definitions (Swagger 2). */
function schemasOf(document: unknown): Record<string, unknown> {
  const root = record(document);
  return record(record(root?.components)?.schemas) ?? record(root?.definitions) ?? {};
}

/** The JSON request body schema of an operation, in OpenAPI 3 or Swagger 2. */
function bodySchema(definition: Record<string, unknown>): unknown {
  const content = record(record(definition.requestBody)?.content);
  if (content) {
    const json = Object.entries(content).find(([type]) => /json/i.test(type)) ?? Object.entries(content)[0];
    return json ? record(json[1])?.schema : undefined;
  }
  const parameters = Array.isArray(definition.parameters) ? definition.parameters : [];
  return parameters.map(record).find((parameter) => parameter?.in === "body")?.schema;
}

interface Fields {
  required: Set<string>;
  properties: Set<string>;
  /** Properties marked readOnly: a client does not send them, so a request body need not have them */
  readOnly: Set<string>;
}

/** Required and known properties of a schema, including those of its allOf parts; $refs are followed. */
function fieldsOf(schema: unknown, schemas: Record<string, unknown>, seen: Set<unknown> = new Set()): Fields {
  const result: Fields = { required: new Set<string>(), properties: new Set<string>(), readOnly: new Set<string>() };
  let current = record(schema);
  const ref = typeof current?.$ref === "string" ? current.$ref : null;
  if (ref) current = record(schemas[ref.split("/").pop() ?? ""]);
  if (!current || seen.has(current)) return result;
  seen.add(current);
  for (const name of Array.isArray(current.required) ? current.required : []) {
    if (typeof name === "string") result.required.add(name);
  }
  for (const [name, property] of Object.entries(record(current.properties) ?? {})) {
    result.properties.add(name);
    if (record(property)?.readOnly === true) result.readOnly.add(name);
  }
  for (const part of Array.isArray(current.allOf) ? current.allOf : []) {
    const inner = fieldsOf(part, schemas, seen);
    inner.required.forEach((name) => result.required.add(name));
    inner.properties.forEach((name) => result.properties.add(name));
    inner.readOnly.forEach((name) => result.readOnly.add(name));
  }
  // A polymorphic body may hold the properties of any of its variants; only allOf makes a variant's fields required.
  for (const part of [...(Array.isArray(current.oneOf) ? current.oneOf : []), ...(Array.isArray(current.anyOf) ? current.anyOf : [])]) {
    fieldsOf(part, schemas, seen).properties.forEach((name) => result.properties.add(name));
  }
  return result;
}

export interface OperationCoverage {
  total: number;
  present: string[];
  missing: string[];
}

export interface FieldCoverage {
  total: number;
  covered: number;
  /** "METHOD /path field" */
  missing: string[];
}

export interface OpenApiComparison {
  operations: OperationCoverage;
  requiredFields: FieldCoverage;
}

/** Operations and required request body fields of the standard that the implementation has. */
export function compareOpenApi(reference: unknown, implementation: unknown): OpenApiComparison {
  const referenceSchemas = schemasOf(reference);
  const implementationSchemas = schemasOf(implementation);
  const offered = operationList(implementation);
  const operations: OperationCoverage = { total: 0, present: [], missing: [] };
  const requiredFields: FieldCoverage = { total: 0, covered: 0, missing: [] };
  for (const operation of operationList(reference)) {
    operations.total += 1;
    const match = offered.find((candidate) => implementsOperation(candidate, operation));
    if (!match) {
      operations.missing.push(operation.key);
      continue;
    }
    operations.present.push(operation.key);
    const wanted = fieldsOf(bodySchema(operation.definition), referenceSchemas);
    const required = [...wanted.required].filter((field) => !wanted.readOnly.has(field)).sort();
    if (required.length === 0) continue;
    const properties = fieldsOf(bodySchema(match.definition), implementationSchemas).properties;
    for (const field of required) {
      requiredFields.total += 1;
      if (properties.has(field)) requiredFields.covered += 1;
      else requiredFields.missing.push(`${operation.key} ${field}`);
    }
  }
  return { operations, requiredFields };
}
