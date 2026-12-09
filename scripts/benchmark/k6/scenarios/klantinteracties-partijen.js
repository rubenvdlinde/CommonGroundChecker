// Klantinteracties API: partijen (persons) created through the API.
import { call, json, collectIds, OBJECTS, SEED } from "../lib.js";

export function setup() {
  return {};
}

export function create(i) {
  return call(
    "POST",
    "/klantinteracties/api/v1/partijen",
    {
      nummer: String(1000000 + i),
      soortPartij: "persoon",
      indicatieGeheimhouding: false,
      indicatieActief: true,
      voorkeurstaal: "nld",
      interneNotitie: `${SEED}-${i}`,
      digitaleAdressen: [],
      rekeningnummers: [],
      voorkeursDigitaalAdres: null,
      voorkeursRekeningnummer: null,
      partijIdentificatie: { contactnaam: { voornaam: "Bench", voorvoegselAchternaam: "", achternaam: `Persoon ${i}` } },
    },
    "create"
  );
}

export function list(page) {
  return call("GET", `/klantinteracties/api/v1/partijen?page=${page}`, null, "list");
}

export function search(i) {
  return call("GET", `/klantinteracties/api/v1/partijen?nummer=${1000000 + i}`, null, "search");
}

export function read(id) {
  return call("GET", `/klantinteracties/api/v1/partijen/${id}`, null, "read");
}

export function ids() {
  return collectIds(
    (page) => {
      const body = json(list(page));
      return body && Array.isArray(body.results) ? body.results : [];
    },
    (item) => item.uuid,
    200
  );
}

export const pages = Math.max(1, Math.ceil(OBJECTS / 100));
