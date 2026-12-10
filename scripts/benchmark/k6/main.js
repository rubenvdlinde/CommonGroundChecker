// The benchmark load: MODE=seed creates OBJECTS objects, MODE=load measures list, search, read and create.
// Run by scripts/benchmark/run.ts inside the component's network; every figure comes from this script's summary.
import exec from "k6/execution";
import { OBJECTS } from "./lib.js";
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
const VUS = JSON.parse(__ENV.VUS || "[1,10]");
const PAUSE = 5;
// Objects created under load get numbers of their own per phase, so no create repeats a seeded or earlier one.
const PHASE_OFFSET = { warmup: 1000000 };
VUS.forEach((vus, index) => {
  PHASE_OFFSET[`vus${vus}`] = (index + 2) * 1000000;
});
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

function loadThresholds() {
  const thresholds = {};
  for (const vus of VUS) {
    for (const op of OPERATIONS) {
      const tags = `{phase:vus${vus},op:${op}}`;
      thresholds[`http_req_duration${tags}`] = ["max>=0"];
      thresholds[`http_reqs${tags}`] = ["count>=0"];
      thresholds[`http_req_failed${tags}`] = ["rate>=0"];
    }
  }
  return thresholds;
}

export const options =
  MODE === "seed"
    ? {
        scenarios: {
          seed: { executor: "shared-iterations", vus: Math.min(SEED_VUS, Math.max(OBJECTS, 1)), iterations: Math.max(OBJECTS, 1), maxDuration: "60m" },
        },
        setupTimeout: "10m",
        thresholds: { "http_req_failed{op:create}": ["rate>=0"] },
        summaryTrendStats: ["avg", "p(50)", "p(95)", "p(99)", "count"],
      }
    : {
        scenarios: loadScenarios(),
        setupTimeout: "10m",
        thresholds: loadThresholds(),
        summaryTrendStats: ["avg", "p(50)", "p(95)", "p(99)", "count"],
      };

export function setup() {
  if (MODE === "seed") return scenario.setup();
  const ctx = JSON.parse(__ENV.CTX || "{}");
  return Object.assign({}, ctx, { ids: scenario.ids(ctx) });
}

export default function iteration(data) {
  if (MODE === "seed") {
    if (OBJECTS > 0) scenario.create(exec.scenario.iterationInTest, data);
    return;
  }
  // Every iteration runs the operations in a fixed order on objects picked deterministically from the iteration number.
  const n = exec.scenario.iterationInTest;
  for (const op of OPERATIONS) {
    if (op === "list") scenario.list((n % scenario.pages) + 1, data);
    else if (op === "search") scenario.search((n * 31) % Math.max(OBJECTS, 1), data);
    else if (op === "read" && data.ids.length > 0) scenario.read(data.ids[(n * 7) % data.ids.length], data);
    else if (op === "create") scenario.create(OBJECTS + PHASE_OFFSET[exec.scenario.name] + n, data);
  }
}

export function handleSummary(data) {
  return { "/out/summary.json": JSON.stringify({ metrics: data.metrics, setup_data: data.setup_data, state: data.state }) };
}
