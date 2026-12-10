import { describe, expect, it } from "vitest";
import {
  MAX_CANDIDATES,
  SCHEMA_RULE,
  appObjectTarget,
  findAppRegisterConfigs,
  findLiveRegister,
  listItems,
  mainRegisterSlug,
  objectCandidates,
  planObject,
  registerConfigCandidates,
  registerSchemaIds,
  requiredProperties,
  searchFieldOf,
  valueFor,
} from "@/lib/performance/appObjects";
import { chooseScenario } from "@/lib/performance/scenarios";

const config = (app: string, registers: Record<string, { slug?: string }>) => ({
  "x-openregister": { type: "application", app },
  components: { registers, schemas: {} },
});

describe("findAppRegisterConfigs", () => {
  it("finds the app's register files under lib/Settings, without mocks and fragments", () => {
    const files = [
      { path: "lib/Settings/dossiq_register.json", document: config("dossiq", { dossiq: { slug: "dossiq" } }) },
      { path: "lib/Settings/dossiq_mock_register.json", document: config("dossiq", { mock: { slug: "mock" } }) },
      { path: "lib/Settings/register.d/20-extra.json", document: config("dossiq", { extra: {} }) },
      { path: "lib/Settings/other.json", document: config("opencatalogi", { publication: { slug: "publication" } }) },
      { path: "lib/Settings/connections.json", document: { connections: [] } },
      { path: "lib/Settings/broken.json", document: null },
    ];
    expect(findAppRegisterConfigs(files, "dossiq")).toEqual([{ path: "lib/Settings/dossiq_register.json", registers: ["dossiq"] }]);
  });

  it("names a register by its key when it has no slug, and skips files without registers", () => {
    const files = [
      { path: "lib/Settings/b.json", document: config("app", { second: {}, third: { slug: "" } }) },
      { path: "lib/Settings/a.json", document: config("app", {}) },
    ];
    expect(findAppRegisterConfigs(files, "app")).toEqual([{ path: "lib/Settings/b.json", registers: ["second", "third"] }]);
  });

  it("reads only the top level of lib/Settings", () => {
    expect(
      registerConfigCandidates(["lib/Settings/a_register.json", "lib/Settings/register.d/x.json", "lib/Settings/a_mock_register.json", "lib/Settings/x.php", "src/a.json"])
    ).toEqual(["lib/Settings/a_register.json"]);
  });
});

describe("mainRegisterSlug", () => {
  it("prefers the register named after the app, else the first one", () => {
    const configs = [
      { path: "lib/Settings/a.json", registers: ["vng-gemma"] },
      { path: "lib/Settings/b.json", registers: ["other", "StackIQ"] },
    ];
    expect(mainRegisterSlug(configs, "stackiq")).toBe("StackIQ");
    expect(mainRegisterSlug(configs, "opencatalogi")).toBe("vng-gemma");
    expect(mainRegisterSlug([], "app")).toBeNull();
  });
});

describe("chooseScenario with a register configuration", () => {
  const openapi = { path: "openapi.json", document: { paths: { "/items": { get: {} } } } };

  it("picks the app's own register over the generic read", () => {
    const choice = chooseScenario([openapi], "dossiq", [{ path: "lib/Settings/dossiq_register.json", registers: ["dossiq"] }])!;
    expect(choice.scenario.id).toBe("openregister-app-objects");
    expect(choice.scenario.generic).toBe(false);
    expect(choice.register).toEqual({ slug: "dossiq", config: "lib/Settings/dossiq_register.json" });
  });

  it("keeps the generic read without a register configuration, and openregister on its own scenario", () => {
    expect(chooseScenario([openapi], "dossiq", [])?.scenario.id).toBe("generic-openapi-get");
    expect(chooseScenario([openapi], "openregister", [{ path: "lib/Settings/x.json", registers: ["x"] }])?.scenario.id).toBe("openregister-objects");
    expect(chooseScenario([], null, [{ path: "lib/Settings/x.json", registers: ["x"] }])).toBeNull();
  });
});

describe("valueFor", () => {
  it("uses const, the first enum value and the default first", () => {
    expect(valueFor({ type: "string", const: "a" })).toEqual({ value: "a" });
    expect(valueFor({ type: "string", enum: [null, "open", "closed"] })).toEqual({ value: "open" });
    expect(valueFor({ type: "string", enum: [] })).toEqual({ reason: "an empty enum" });
    expect(valueFor({ type: "integer", default: 7 })).toEqual({ value: 7 });
  });

  it("makes strings that fit the format and length", () => {
    expect(valueFor({ type: "string", format: "date" })).toEqual({ value: "2026-01-01" });
    expect(valueFor({ type: ["null", "string"], format: "email" })).toEqual({ value: "benchmark@example.org" });
    expect(valueFor({ type: "string", minLength: 12 })).toEqual({ value: "benchmarkxxx" });
    expect(valueFor({ type: "string", maxLength: 3 })).toEqual({ value: "ben" });
    expect(valueFor({ type: "string", format: "markdown" })).toEqual({ value: "benchmark" });
    expect(valueFor({ type: "string", format: "bsn" })).toEqual({ reason: "format bsn" });
    expect(valueFor({ type: "string", pattern: "^[0-9]{9}$" })).toEqual({ reason: "a pattern" });
  });

  it("keeps numbers inside their bounds", () => {
    expect(valueFor({ type: "integer" })).toEqual({ value: 1 });
    expect(valueFor({ type: "integer", minimum: 5 })).toEqual({ value: 5 });
    expect(valueFor({ type: "integer", maximum: 0 })).toEqual({ value: 0 });
    expect(valueFor({ type: "integer", exclusiveMinimum: 2.5 })).toEqual({ value: 4 });
    expect(valueFor({ type: "number", exclusiveMaximum: 1 })).toEqual({ value: 0 });
    expect(valueFor({ type: "boolean" })).toEqual({ value: false });
  });

  it("refuses references to other objects", () => {
    expect(valueFor({ type: "string", $ref: "#/components/schemas/caseType" })).toEqual({ reason: "a reference to another object" });
    expect(valueFor({ type: "object", objectConfiguration: { handling: "related-object" } })).toEqual({ reason: "a reference to another object" });
    expect(valueFor({ type: "array", items: { $ref: "x" }, minItems: 1 })).toEqual({ reason: "a reference to another object" });
    expect(valueFor({ type: "string", inversedBy: "cases" })).toEqual({ reason: "a reference to another object" });
    expect(valueFor({ type: "string", format: "uuid" })).toEqual({ reason: "a reference to another object" });
  });

  it("fills arrays and objects only when they can be built", () => {
    expect(valueFor({ type: "array" })).toEqual({ value: [] });
    expect(valueFor({ type: "array", minItems: 2, items: { type: "integer" } })).toEqual({ value: [1, 1] });
    expect(valueFor({ type: "array", minItems: 1, items: { type: "string", pattern: "x" } })).toEqual({ reason: "array items: a pattern" });
    expect(valueFor({ type: "object" })).toEqual({ value: {} });
    expect(valueFor({ type: "object", required: ["a"] })).toEqual({ reason: "an object with required properties" });
    expect(valueFor({ type: "file" })).toEqual({ reason: "type file" });
    expect(valueFor({})).toEqual({ reason: "no type" });
    expect(valueFor(null)).toEqual({ reason: "no definition" });
  });
});

describe("requiredProperties and searchFieldOf", () => {
  it("joins the required list with properties flagged required", () => {
    expect(requiredProperties({ id: 1, required: ["b", 3], properties: { a: { required: true }, b: {}, c: { required: false } } })).toEqual(["a", "b"]);
  });

  it("searches on a required plain string first, then a usual name", () => {
    const schema = {
      id: 1,
      required: ["code"],
      properties: {
        code: { type: "string" },
        title: { type: "string" },
        status: { type: "string", enum: ["a"] },
        short: { type: "string", maxLength: 10 },
      },
    };
    expect(searchFieldOf(schema)).toBe("code");
    expect(searchFieldOf({ ...schema, required: [] })).toBe("title");
    expect(searchFieldOf({ id: 1, properties: { zeta: { type: "string" }, alpha: { type: "string" } } })).toBe("alpha");
    expect(searchFieldOf({ id: 1, properties: { id: { type: "string", readOnly: true }, n: { type: "integer" } } })).toBeNull();
  });
});

describe("planObject", () => {
  it("builds the search field as unique, a free integer as the object number, the rest fixed", () => {
    const plan = planObject({
      id: 1,
      required: ["title", "count", "level", "status"],
      properties: {
        title: { type: "string" },
        count: { type: "integer" },
        level: { type: "integer", minimum: 3 },
        status: { type: "string", enum: ["draft"] },
        notes: { type: "string" },
      },
    });
    expect(plan).toEqual({
      searchField: "title",
      fields: [
        { name: "title", kind: "unique" },
        { name: "count", kind: "number" },
        { name: "level", kind: "fixed", value: 3 },
        { name: "status", kind: "fixed", value: "draft" },
      ],
    });
  });

  it("says why it cannot build an object", () => {
    expect(planObject({ id: 1, properties: { n: { type: "integer" } } })).toEqual({ reason: "no plain string property to search on" });
    expect(planObject({ id: 1, required: ["caseType"], properties: { name: { type: "string" }, caseType: { type: "string", $ref: "caseType" } } })).toEqual({
      reason: "required property caseType is a reference to another object",
    });
    expect(planObject({ id: 1, required: ["ghost"], properties: { name: { type: "string" } } })).toEqual({ reason: "required property ghost has no definition" });
  });
});

describe("objectCandidates", () => {
  const register = { id: 7, slug: "app", schemas: [3, { id: 1 }, "2", 99] };
  const schemas = [
    { id: 1, slug: "small", properties: { name: { type: "string" } } },
    { id: 2, slug: "big", required: ["owner"], properties: { name: { type: "string" }, a: {}, b: {}, owner: { type: "string", $ref: "x" } } },
    { id: 3, slug: "medium", properties: { name: { type: "string" }, a: {} } },
    { id: 4, slug: "elsewhere", properties: { name: { type: "string" }, a: {}, b: {}, c: {} } },
  ];

  it("orders the usable schemas of the register by property count, then register order", () => {
    const found = objectCandidates(register, schemas);
    expect(found.candidates.map((candidate) => candidate.schemaSlug)).toEqual(["medium", "small"]);
    expect(found.candidates[0]).toEqual({
      register: 7,
      registerSlug: "app",
      schema: 3,
      schemaSlug: "medium",
      searchField: "name",
      fields: [{ name: "name", kind: "unique" }],
      propertyCount: 2,
    });
    expect(found.rejected).toEqual([{ schema: "big", reason: "required property owner is a reference to another object" }]);
  });

  it("keeps register order between equals and offers at most MAX_CANDIDATES", () => {
    const many = Array.from({ length: MAX_CANDIDATES + 2 }, (_, index) => ({ id: index + 1, slug: `s${index + 1}`, properties: { name: { type: "string" } } }));
    const found = objectCandidates({ id: 1, slug: "r", schemas: many.map((schema) => schema.id) }, many);
    expect(found.candidates).toHaveLength(MAX_CANDIDATES);
    expect(found.candidates[0].schemaSlug).toBe("s1");
  });

  it("reads schema ids from ids and objects", () => {
    expect(registerSchemaIds({ id: 1, schemas: [1, "2", { id: 3 }, { slug: "x" }, null, 1] })).toEqual(["1", "2", "3"]);
    expect(registerSchemaIds({ id: 1 })).toEqual([]);
  });
});

describe("live answers", () => {
  it("finds a register by slug, case-insensitive", () => {
    expect(findLiveRegister([{ id: 1, slug: "Publication" }, { id: 2 }], "publication")?.id).toBe(1);
    expect(findLiveRegister([{ id: 2 }], "publication")).toBeNull();
  });

  it("reads the items of a list answer", () => {
    expect(listItems({ results: [1] })).toEqual([1]);
    expect(listItems([2])).toEqual([2]);
    expect(listItems({ total: 0 })).toEqual([]);
    expect(listItems(null)).toEqual([]);
  });
});

describe("appObjectTarget", () => {
  it("records the schema the seed settled on, with every schema passed over", () => {
    const target = appObjectTarget(
      { registerSlug: "app", schemaSlug: "medium", searchField: "name", refused: [{ schema: "first", status: 400 }] },
      "lib/Settings/app_register.json",
      [{ schema: "big", reason: "x" }]
    );
    expect(target).toEqual({
      register: "app",
      schema: "medium",
      searchField: "name",
      config: "lib/Settings/app_register.json",
      rule: SCHEMA_RULE,
      skippedSchemas: [
        { schema: "first", reason: "the app refused a generated object (HTTP 400)" },
        { schema: "big", reason: "x" },
      ],
    });
  });

  it("is null without a chosen schema", () => {
    expect(appObjectTarget({}, "x", [])).toBeNull();
    expect(appObjectTarget(null, "x", [])).toBeNull();
  });
});
