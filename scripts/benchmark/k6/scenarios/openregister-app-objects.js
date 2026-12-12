// OpenRegister objects API on the register a Nextcloud app ships: objects generated from one of its schemas.
// The runner picks the candidate schemas (src/lib/performance/appObjects.ts) and passes them in CANDIDATES;
// the seed uses the first one that accepts a generated object.
import { call, json, collectIds, OBJECTS, SEED, LEAN_ENTRY } from "../lib.js";

const API = "/index.php/apps/openregister/api";
const HEADERS = { "OCS-APIRequest": "true" };
const PAGE = 20;
const CANDIDATES = JSON.parse(__ENV.CANDIDATES || "[]");

// With the lean entry the load calls the v2 path, which the web-server rule sends to OpenRegister's lean.php.
const LEAN_OBJECTS = "/apps/openregister/api/v2/objects";

function base(ctx) {
  return `${LEAN_ENTRY ? LEAN_OBJECTS : `${API}/objects`}/${ctx.register}/${ctx.schema}`;
}

function unique(i) {
  return `${SEED}-${i}`;
}

function objectFor(i, ctx) {
  const object = {};
  for (const field of ctx.fields) {
    if (field.kind === "unique") object[field.name] = unique(i);
    else if (field.kind === "number") object[field.name] = i;
    else object[field.name] = field.value;
  }
  return object;
}

function idOf(item) {
  if (!item) return null;
  return item.id || item.uuid || (item["@self"] && item["@self"].id) || null;
}

/** Tries the candidates in order with one object each; the first that is accepted is the scenario's schema. */
export function setup() {
  const refused = [];
  for (const candidate of CANDIDATES) {
    const ctx = { register: candidate.register, schema: candidate.schema, fields: candidate.fields, searchField: candidate.searchField };
    const response = call("POST", base(ctx), objectFor("probe", ctx), "probe", HEADERS);
    if (response.status === 200 || response.status === 201) {
      const id = idOf(json(response));
      if (id) call("DELETE", `${base(ctx)}/${id}`, null, "probe", HEADERS);
      return Object.assign(ctx, { registerSlug: candidate.registerSlug, schemaSlug: candidate.schemaSlug, refused });
    }
    refused.push({ schema: candidate.schemaSlug, status: response.status, body: String(response.body || "").slice(0, 200) });
  }
  throw new Error(`no candidate schema accepted a generated object: ${JSON.stringify(refused).slice(0, 1500)}`);
}

export function create(i, ctx) {
  return call("POST", base(ctx), objectFor(i, ctx), "create", HEADERS);
}

export function list(page, ctx) {
  return call("GET", `${base(ctx)}?_limit=${PAGE}&_page=${page}`, null, "list", HEADERS);
}

export function search(i, ctx) {
  return call("GET", `${base(ctx)}?${encodeURIComponent(ctx.searchField)}=${encodeURIComponent(unique(i))}&_limit=${PAGE}`, null, "search", HEADERS);
}

export function read(id, ctx) {
  return call("GET", `${base(ctx)}/${id}`, null, "read", HEADERS);
}

function itemsOf(body) {
  if (!body) return [];
  if (Array.isArray(body.results)) return body.results;
  if (Array.isArray(body)) return body;
  return [];
}

export function ids(ctx) {
  return collectIds((page) => itemsOf(json(list(page, ctx))), idOf, 200);
}

export const pages = Math.max(1, Math.ceil(OBJECTS / PAGE));
