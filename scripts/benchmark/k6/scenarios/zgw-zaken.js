// ZGW Zaken API: a published zaaktype from the component's own development catalogue, zaken created through the API.
import { call, json, collectIds, OBJECTS, SEED } from "../lib.js";

const CRS = { "Accept-Crs": "EPSG:4326", "Content-Crs": "EPSG:4326" };
const RSIN = "002220647";

function listItems(path) {
  const body = json(call("GET", path, null, "setup", CRS));
  return body && Array.isArray(body.results) ? body.results : [];
}

function publishConcepts(kind) {
  for (const item of listItems(`/catalogi/api/v1/${kind}?status=concept`)) {
    call("POST", `${item.url.replace(/^https?:\/\/[^/]+/, "")}/publish`, {}, "setup", CRS);
  }
}

export function setup() {
  // The development fixture holds concept types; the Zaken API accepts zaken only for a published zaaktype.
  publishConcepts("informatieobjecttypen");
  publishConcepts("besluittypen");
  publishConcepts("zaaktypen");
  const published = listItems("/catalogi/api/v1/zaaktypen?status=definitief");
  if (published.length === 0) throw new Error("no published zaaktype in the catalogue after publishing the concepts");
  const zaaktype = published.sort((a, b) => a.url.localeCompare(b.url))[0];
  return { zaaktype: zaaktype.url, startdatum: zaaktype.beginGeldigheid || "2024-04-02" };
}

export function create(i, ctx) {
  return call(
    "POST",
    "/zaken/api/v1/zaken",
    {
      identificatie: `${SEED}-${i}`,
      bronorganisatie: RSIN,
      verantwoordelijkeOrganisatie: RSIN,
      zaaktype: ctx.zaaktype,
      startdatum: ctx.startdatum,
      omschrijving: `Benchmark zaak ${i}`,
      toelichting: `Seeded by the Common Ground Checker benchmark, object ${i} of ${OBJECTS}.`,
    },
    "create",
    CRS
  );
}

export function list(page) {
  return call("GET", `/zaken/api/v1/zaken?page=${page}`, null, "list", CRS);
}

export function search(i) {
  return call("GET", `/zaken/api/v1/zaken?identificatie=${SEED}-${i}&bronorganisatie=${RSIN}`, null, "search", CRS);
}

export function read(id) {
  return call("GET", `/zaken/api/v1/zaken/${id}`, null, "read", CRS);
}

export function ids() {
  return collectIds(
    (page) => {
      const body = json(list(page));
      return body && Array.isArray(body.results) ? body.results : [];
    },
    (item) => item.uuid || item.url.split("/").pop(),
    200
  );
}

export const pages = Math.max(1, Math.ceil(OBJECTS / 100));
