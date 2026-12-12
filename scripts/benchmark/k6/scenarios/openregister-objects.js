// OpenRegister objects API: a register and schema created through the API, objects created in them.
import { call, expectStatus, json, collectIds, OBJECTS, SEED, LEAN_ENTRY } from "../lib.js";

const API = "/index.php/apps/openregister/api";
const HEADERS = { "OCS-APIRequest": "true" };
const PAGE = 20;

export function setup() {
  const schema = expectStatus(
    call(
      "POST",
      `${API}/schemas`,
      {
        title: `Benchmark ${SEED}`,
        slug: `benchmark-${SEED}`,
        version: "1.0.0",
        properties: {
          name: { type: "string" },
          number: { type: "integer" },
          category: { type: "string" },
          description: { type: "string" },
        },
        required: ["name"],
      },
      "setup",
      HEADERS
    ),
    [200, 201],
    "create schema"
  );
  const register = expectStatus(
    call(
      "POST",
      `${API}/registers`,
      { title: `Benchmark ${SEED}`, slug: `benchmark-${SEED}`, schemas: [schema.id] },
      "setup",
      HEADERS
    ),
    [200, 201],
    "create register"
  );
  return { register: register.id, schema: schema.id };
}

// With the lean entry the load calls the v2 path, which the web-server rule sends to OpenRegister's lean.php.
const LEAN_OBJECTS = "/apps/openregister/api/v2/objects";

function base(ctx) {
  return `${LEAN_ENTRY ? LEAN_OBJECTS : `${API}/objects`}/${ctx.register}/${ctx.schema}`;
}

export function create(i, ctx) {
  return call(
    "POST",
    base(ctx),
    {
      name: `${SEED}-${i}`,
      number: i,
      category: `category-${i % 10}`,
      description: `Seeded by the Common Ground Checker benchmark, object ${i} of ${OBJECTS}.`,
    },
    "create",
    HEADERS
  );
}

export function list(page, ctx) {
  return call("GET", `${base(ctx)}?_limit=${PAGE}&_page=${page}`, null, "list", HEADERS);
}

export function search(i, ctx) {
  return call("GET", `${base(ctx)}?name=${SEED}-${i}&_limit=${PAGE}`, null, "search", HEADERS);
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
  return collectIds(
    (page) => itemsOf(json(list(page, ctx))),
    (item) => item.id || item.uuid || (item["@self"] && item["@self"].id),
    200
  );
}

export const pages = Math.max(1, Math.ceil(OBJECTS / PAGE));
