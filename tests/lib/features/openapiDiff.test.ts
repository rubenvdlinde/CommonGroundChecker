import { describe, expect, it } from "vitest";
import { compareOpenApi, normalisePath, operationsOf } from "@/lib/features/openapiDiff";

const REFERENCE = {
  openapi: "3.0.3",
  info: { title: "Zaken API", version: "1.5.1" },
  paths: {
    "/zaken": {
      get: {},
      post: { requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Zaak" } } } } },
    },
    "/zaken/{uuid}": { get: {}, delete: {} },
    "/rollen": {
      post: { requestBody: { content: { "application/json": { schema: { $ref: "#/components/schemas/Rol" } } } } },
    },
  },
  components: {
    schemas: {
      Zaak: {
        type: "object",
        required: ["url", "zaaktype", "bronorganisatie"],
        properties: {
          url: { type: "string", readOnly: true },
          zaaktype: { type: "string" },
          bronorganisatie: { type: "string" },
        },
      },
      Rol: { allOf: [{ $ref: "#/components/schemas/RolBase" }, { required: ["roltype"], properties: { roltype: {} } }] },
      RolBase: { required: ["zaak"], properties: { zaak: {} } },
    },
  },
};

describe("normalisePath", () => {
  it("reads every parameter as one placeholder, lower case, without a trailing slash", () => {
    expect(normalisePath("/Zaken/{uuid}/")).toBe("/zaken/{}");
    expect(normalisePath("zaken/{zaak_uuid}/audittrail")).toBe("/zaken/{}/audittrail");
  });
});

describe("operationsOf", () => {
  it("lists method and path of every operation", () => {
    expect(operationsOf(REFERENCE)).toEqual(["DELETE /zaken/{}", "GET /zaken", "GET /zaken/{}", "POST /rollen", "POST /zaken"]);
    expect(operationsOf(null)).toEqual([]);
  });
});

describe("compareOpenApi", () => {
  it("matches operations under a base path and with other parameter names", () => {
    const implementation = {
      paths: {
        "/api/zgw/zaken/v1/zaken": { get: {} },
        "/api/zgw/zaken/v1/zaken/{id}": { get: {}, delete: {} },
      },
    };
    const { operations } = compareOpenApi(REFERENCE, implementation);
    expect(operations.total).toBe(5);
    expect(operations.present).toEqual(["DELETE /zaken/{}", "GET /zaken", "GET /zaken/{}"]);
    expect(operations.missing).toEqual(["POST /rollen", "POST /zaken"]);
  });

  it("does not match a path that only ends with the same letters", () => {
    const { operations } = compareOpenApi(REFERENCE, { paths: { "/deelzaken": { get: {} } } });
    expect(operations.present).toEqual([]);
  });

  it("compares the fields a request body requires, leaving out readOnly ones and following allOf", () => {
    const implementation = {
      swagger: "2.0",
      paths: {
        "/zaken": { post: { parameters: [{ in: "body", schema: { $ref: "#/definitions/NewCase" } }] } },
        "/rollen": {
          post: {
            parameters: [
              { in: "body", schema: { oneOf: [{ properties: { zaak: {} } }, { properties: { roltype: {} } }] } },
            ],
          },
        },
      },
      definitions: { NewCase: { properties: { zaaktype: {} } } },
    };
    const { requiredFields } = compareOpenApi(REFERENCE, implementation);
    expect(requiredFields).toEqual({ total: 4, covered: 3, missing: ["POST /zaken bronorganisatie"] });
  });
});
