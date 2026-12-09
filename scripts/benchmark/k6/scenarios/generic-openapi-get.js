// Generic read: GET on the list endpoints of the component's OpenAPI file, nothing seeded.
import { call } from "../lib.js";

const PATHS = JSON.parse(__ENV.PATHS || "[]");
const PREFIX = __ENV.PATH_PREFIX || "";

export function setup() {
  return {};
}

export function create() {
  return null;
}

export function list(page) {
  return call("GET", `${PREFIX}${PATHS[page % PATHS.length]}`, null, "list");
}

export function search() {
  return null;
}

export function read() {
  return null;
}

export function ids() {
  return [];
}

export const pages = Math.max(1, PATHS.length);
