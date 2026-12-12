// Helpers shared by the k6 scenarios: authentication, requests tagged by operation, checks.
import http from "k6/http";
import crypto from "k6/crypto";
import encoding from "k6/encoding";
import { Counter } from "k6/metrics";

export const BASE_URL = __ENV.BASE_URL;
export const AUTH = JSON.parse(__ENV.AUTH || '{"type":"none"}');
// The login for setup and probe calls when it differs from the load's, such as a Nextcloud app password beside an OpenRegister consumer token.
const SETUP_AUTH = __ENV.SETUP_AUTH ? JSON.parse(__ENV.SETUP_AUTH) : AUTH;
export const OBJECTS = Number(__ENV.OBJECTS || "1000");
export const SEED = __ENV.SEED || "cgc-benchmark-1";

// Failed requests by class (5xx, 4xx, none for no response), so a summary can name server errors per period.
const failures = new Counter("cgc_failures");
// Apdex zones per request: s (satisfied, at most T), t (tolerating, at most 4T), f (frustrated, slower or failed).
const APDEX_T_MS = Number(__ENV.APDEX_T_MS || "200");
const apdex = new Counter("cgc_apdex");
// Answers by their X-OpenRegister-Entry header (lean-minimal, lean, full when lean.php handed it to the full stack, none), the proof that OpenRegister's lean entry served them.
const entries = new Counter("cgc_entry");

/** True when the load calls OpenRegister's objects API through its documented lean entry (the v2 path). */
export const LEAN_ENTRY = __ENV.LEAN_ENTRY === "1";

function headerOf(response, wanted) {
  const headers = response.headers || {};
  for (const name of Object.keys(headers)) {
    if (name.toLowerCase() === wanted) return String(headers[name]);
  }
  return null;
}

function entryOf(response) {
  const value = (headerOf(response, "x-openregister-entry") || "").trim().toLowerCase();
  return value === "lean-minimal" || value === "lean" || value === "full" ? value : "none";
}

// Why a lean request fell back (X-OpenRegister-Lean-Reason). A summary holds only tag values declared up front, so each
// reason is counted in one of REASON_SLOTS slots by a hash of its text, and the text of a slot is logged once per VU
// (base64url, so the log's quoting cannot change it); the runner maps the slots back to their text.
export const REASON_SLOTS = 16;
const leanReasons = new Counter("cgc_lean_reason");
const loggedReasons = {};

function reasonSlot(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return String(hash % REASON_SLOTS);
}

function countLeanReason(response, op) {
  const header = headerOf(response, "x-openregister-lean-reason");
  if (header === null || header.trim() === "") {
    leanReasons.add(1, { op, slot: "none" });
    return;
  }
  const text = header.trim().slice(0, 80);
  const slot = reasonSlot(text);
  if (!loggedReasons[`${slot}|${text}`]) {
    loggedReasons[`${slot}|${text}`] = true;
    console.log(`cgc-lean-reason ${slot} ${encoding.b64encode(text, "rawurl")}`);
  }
  leanReasons.add(1, { op, slot });
}

let jwt = null;
let jwtIssuedAt = 0;
let jwtSecret = null;

function zgwJwt(auth) {
  const now = Math.floor(Date.now() / 1000);
  if (jwt && jwtSecret === auth.secret && now - jwtIssuedAt < 300) return jwt;
  jwtSecret = auth.secret;
  const header = encoding.b64encode(JSON.stringify({ alg: "HS256", typ: "JWT" }), "rawurl");
  const payload = encoding.b64encode(
    JSON.stringify({
      iss: auth.clientId,
      iat: now,
      client_id: auth.clientId,
      user_id: "benchmark",
      user_representation: "benchmark",
    }),
    "rawurl"
  );
  const signature = crypto.hmac("sha256", auth.secret, `${header}.${payload}`, "base64rawurl");
  jwt = `${header}.${payload}.${signature}`;
  jwtIssuedAt = now;
  return jwt;
}

/** Headers for a login; the setup and probe calls use SETUP_AUTH, every other operation AUTH. */
export function authHeaders(op) {
  const auth = op === "setup" || op === "probe" ? SETUP_AUTH : AUTH;
  // Basic auth is the Nextcloud login; Nextcloud skips its CSRF check only for requests marked as API requests.
  if (auth.type === "basic") {
    return { Authorization: `Basic ${encoding.b64encode(`${auth.user}:${auth.password}`)}`, "OCS-APIRequest": "true" };
  }
  if (auth.type === "token") return { [auth.header]: `${auth.prefix}${auth.token}` };
  if (auth.type === "zgw-jwt") return { Authorization: `Bearer ${zgwJwt(auth)}` };
  return {};
}

/** A request against the API, tagged with the operation so the summary splits per operation. */
export function call(method, path, body, op, extraHeaders) {
  const headers = Object.assign({ Accept: "application/json" }, authHeaders(op), extraHeaders || {});
  if (body !== null && body !== undefined) headers["Content-Type"] = "application/json";
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  const response = http.request(method, url, body === null || body === undefined ? null : JSON.stringify(body), {
    headers,
    tags: { op: op || "setup" },
    timeout: "30s",
  });
  if (LEAN_ENTRY) {
    entries.add(1, { op: op || "setup", entry: entryOf(response) });
    countLeanReason(response, op || "setup");
  }
  const failed = response.status >= 400 || response.status === 0;
  const ms = response.timings.duration;
  apdex.add(1, { op: op || "setup", zone: failed || ms > 4 * APDEX_T_MS ? "f" : ms > APDEX_T_MS ? "t" : "s" });
  if (failed) {
    failures.add(1, { op: op || "setup", class: response.status === 0 ? "none" : response.status >= 500 ? "5xx" : "4xx" });
    logFailure(method, path, op, response);
  }
  return response;
}

let failuresLogged = 0;

/** The first failures of each virtual user go to the k6 log, so a reader can see why requests failed. */
function logFailure(method, path, op, response) {
  if (failuresLogged >= 3) return;
  failuresLogged += 1;
  console.warn(`${op || "setup"} ${method} ${path}: HTTP ${response.status} ${String(response.body || response.error).slice(0, 300)}`);
}

/** The JSON body of a response, or null. */
export function json(response) {
  try {
    return response.json();
  } catch {
    return null;
  }
}

/** Fails the setup loudly with the response, so the runner reports why. */
export function expectStatus(response, statuses, what) {
  if (!statuses.includes(response.status)) {
    throw new Error(`${what}: HTTP ${response.status} ${String(response.body).slice(0, 400)}`);
  }
  return json(response);
}

/** The ids of the first pages of a list, for the read operation. */
export function collectIds(listPage, idOf, wanted) {
  const ids = [];
  for (let page = 1; ids.length < wanted && page <= 20; page += 1) {
    const items = listPage(page);
    if (!items || items.length === 0) break;
    for (const item of items) ids.push(idOf(item));
  }
  return ids;
}
