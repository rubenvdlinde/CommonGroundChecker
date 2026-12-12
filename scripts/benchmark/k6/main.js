// The benchmark load: MODE=seed creates OBJECTS objects, MODE=load measures list, search, read and create
// at each level of virtual users, MODE=rate runs the same mix at one fixed arrival rate (a capacity step).
// Run by scripts/benchmark/run.ts inside the component's network; every figure comes from this script's summary.
import exec from "k6/execution";
import { OBJECTS, REASON_SLOTS } from "./lib.js";
import * as zgwZaken from "./scenarios/zgw-zaken.js";
import * as klantinteracties from "./scenarios/klantinteracties-partijen.js";
import * as openregister from "./scenarios/openregister-objects.js";
import * as openregisterApp from "./scenarios/openregister-app-objects.js";
import * as generic from "./scenarios/generic-openapi-get.js";

const SCENARIOS = {
  "zgw-zaken": zgwZaken,
  "klantinteracties-partijen": klantinteracties,
  "openregister-objects": openregister,
  "openregister-app-objects": openregisterApp,
  "generic-openapi-get": generic,
};
const scenario = SCENARIOS[__ENV.SCENARIO];
if (!scenario) throw new Error(`unknown scenario ${__ENV.SCENARIO}`);

const MODE = __ENV.MODE || "load";
const OPERATIONS = JSON.parse(__ENV.OPERATIONS || '["list","search","read","create"]');
const WARMUP = Number(__ENV.WARMUP || "30");
const DURATION = Number(__ENV.DURATION || "60");
const VUS = JSON.parse(__ENV.VUS || "[1,10,50,100]");
// A capacity step: RATE requests per second over the whole operation mix, for DURATION seconds.
const RATE = Number(__ENV.RATE || "0");
const PRE_VUS = Number(__ENV.PRE_VUS || "10");
const MAX_VUS = Number(__ENV.MAX_VUS || "100");
const PAUSE = 5;
// Objects created under load get numbers of their own per phase, so no create repeats a seeded or earlier one.
const PHASE_OFFSET = { warmup: 1000000 };
VUS.forEach((vus, index) => {
  PHASE_OFFSET[`vus${vus}`] = (index + 2) * 1000000;
});
PHASE_OFFSET[`rate${RATE}`] = Number(__ENV.CREATE_OFFSET || "90000000");
const SEED_VUS = 4;

function loadScenarios() {
  const scenarios = {
    warmup: { executor: "constant-vus", vus: 2, duration: `${WARMUP}s`, tags: { phase: "warmup" } },
  };
  let start = WARMUP + PAUSE;
  for (const vus of VUS) {
    scenarios[`vus${vus}`] = {
      executor: "constant-vus",
      vus,
      duration: `${DURATION}s`,
      startTime: `${start}s`,
      tags: { phase: `vus${vus}` },
    };
    start += DURATION + PAUSE;
  }
  return scenarios;
}

function rateScenarios() {
  // One iteration runs every operation once, so RATE requests per second are RATE iterations per OPERATIONS.length seconds.
  return {
    [`rate${RATE}`]: {
      executor: "constant-arrival-rate",
      rate: RATE,
      timeUnit: `${OPERATIONS.length}s`,
      duration: `${DURATION}s`,
      preAllocatedVUs: PRE_VUS,
      maxVUs: MAX_VUS,
      // Iterations still running at the end get 5 s, so a saturated step does not count much past its duration.
      gracefulStop: "5s",
      tags: { phase: `rate${RATE}` },
    },
  };
}

/** Submetrics per phase and operation, per phase as a whole, per half of the phase, and failures per class. */
function thresholdsFor(phases) {
  const thresholds = {};
  for (const phase of phases) {
    for (const op of OPERATIONS) {
      const tags = `{phase:${phase},op:${op}}`;
      thresholds[`http_req_duration${tags}`] = ["max>=0"];
      thresholds[`http_reqs${tags}`] = ["count>=0"];
      thresholds[`http_req_failed${tags}`] = ["rate>=0"];
    }
    thresholds[`http_req_duration{phase:${phase}}`] = ["max>=0"];
    thresholds[`http_reqs{phase:${phase}}`] = ["count>=0"];
    thresholds[`http_req_failed{phase:${phase}}`] = ["rate>=0"];
    thresholds[`http_reqs{phase:${phase},half:1}`] = ["count>=0"];
    thresholds[`http_reqs{phase:${phase},half:2}`] = ["count>=0"];
    for (const failure of ["5xx", "4xx", "none"]) thresholds[`cgc_failures{phase:${phase},class:${failure}}`] = ["count>=0"];
    for (const zone of ["s", "t", "f"]) thresholds[`cgc_apdex{phase:${phase},zone:${zone}}`] = ["count>=0"];
    thresholds[`dropped_iterations{scenario:${phase}}`] = ["count>=0"];
  }
  // Answers per operation by their X-OpenRegister-Entry header, over the whole run.
  if (__ENV.LEAN_ENTRY === "1") {
    for (const op of OPERATIONS) for (const entry of ["lean-minimal", "lean", "full", "none"]) thresholds[`cgc_entry{op:${op},entry:${entry}}`] = ["count>=0"];
    for (const op of OPERATIONS) {
      for (let slot = 0; slot < REASON_SLOTS; slot += 1) thresholds[`cgc_lean_reason{op:${op},slot:${slot}}`] = ["count>=0"];
      thresholds[`cgc_lean_reason{op:${op},slot:none}`] = ["count>=0"];
    }
  }
  return thresholds;
}

const SUMMARY_STATS = ["avg", "p(50)", "p(95)", "p(99)", "count"];

export const options =
  MODE === "seed"
    ? {
        scenarios: {
          seed: { executor: "shared-iterations", vus: Math.min(SEED_VUS, Math.max(OBJECTS, 1)), iterations: Math.max(OBJECTS, 1), maxDuration: "60m" },
        },
        setupTimeout: "10m",
        thresholds: { "http_req_failed{op:create}": ["rate>=0"] },
        summaryTrendStats: SUMMARY_STATS,
      }
    : MODE === "rate"
      ? {
          scenarios: rateScenarios(),
          setupTimeout: "10m",
          thresholds: thresholdsFor([`rate${RATE}`]),
          summaryTrendStats: SUMMARY_STATS,
        }
      : {
          scenarios: loadScenarios(),
          setupTimeout: "10m",
          thresholds: thresholdsFor(VUS.map((vus) => `vus${vus}`)),
          summaryTrendStats: SUMMARY_STATS,
        };

export function setup() {
  if (MODE === "seed") return scenario.setup();
  const ctx = JSON.parse(__ENV.CTX || "{}");
  const data = Object.assign({}, ctx, { ids: scenario.ids(ctx) });
  // The runner lines its CPU samples up with the periods from this moment: the scenarios start when setup returns.
  console.log(`cgc-scenarios-start ${Date.now()}`);
  return data;
}

export default function iteration(data) {
  if (MODE === "seed") {
    if (OBJECTS > 0) scenario.create(exec.scenario.iterationInTest, data);
    return;
  }
  // Every iteration runs the operations in a fixed order on objects picked deterministically from the iteration number.
  const n = exec.scenario.iterationInTest;
  for (const op of OPERATIONS) {
    // Every request is tagged with the half of its period it ran in, for the stability of the level.
    exec.vu.metrics.tags.half = exec.scenario.progress < 0.5 ? "1" : "2";
    if (op === "list") scenario.list((n % scenario.pages) + 1, data);
    else if (op === "search") scenario.search((n * 31) % Math.max(OBJECTS, 1), data);
    else if (op === "read" && data.ids.length > 0) scenario.read(data.ids[(n * 7) % data.ids.length], data);
    else if (op === "create") scenario.create(OBJECTS + PHASE_OFFSET[exec.scenario.name] + n, data);
  }
}

export function handleSummary(data) {
  return { "/out/summary.json": JSON.stringify({ metrics: data.metrics, setup_data: data.setup_data, state: data.state }) };
}
