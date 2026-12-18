import Link from "next/link";
import RatingBadge from "@/components/RatingBadge";
import { formatDate } from "@/lib/dates";
import { PERFORMANCE_CHECK_ID } from "@/lib/performance/check";
import { PERFORMANCE_DOC_HREF } from "@/lib/performance/docs";
import { LOAD_GRADE_VUS, RESPONSE_TIME_VUS, STRESS_VUS, gradePerformance, responseTimeStars, type ApdexResult, type PerformanceGrade } from "@/lib/performance/grade";
import type { BenchmarkRun, OperationStats } from "@/lib/performance/types";
import type { CheckResult } from "@/lib/types";

const LINK_CLASS =
  "inline-flex min-h-[44px] items-center lg:min-h-0 text-cg-lightblue underline hover:text-cg-blue rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cg-blue";

const OPERATION_LABELS: Record<string, string> = {
  list: "List (paged)",
  search: "Search",
  read: "Read one",
  create: "Create",
};

const DEPLOYMENT_LABELS: Record<string, string> = {
  "nextcloud-app": "Nextcloud app in a pinned Nextcloud",
  "repository-compose": "The repository's own compose file",
  "published-image": "The published image with a generated compose file",
};

function milliseconds(value: number): string {
  return `${Math.round(value)} ms`;
}

function apdexText(result: ApdexResult | null): string {
  return result ? `${result.index.toFixed(2)}${result.smallSample ? "*" : ""} ${result.rating}` : "no requests";
}

function GradeTable({ grade, run }: { grade: PerformanceGrade; run: BenchmarkRun }) {
  const stress = grade.stressApdex.filter((entry) => entry.apdex !== null);
  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs">
          <caption className="sr-only">The performance grade: response time, load and the total, in stars from 0 to 5</caption>
          <thead>
            <tr className="text-left text-gray-600">
              <th scope="col" className="py-1 pr-3 font-semibold">Part</th>
              <th scope="col" className="py-1 pr-3 font-semibold">Measured as</th>
              <th scope="col" className="py-1 pr-3 font-semibold">Stars</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-gray-100">
              <th scope="row" className="py-1 pr-3 text-left font-medium text-gray-800">Response time</th>
              <td className="py-1 pr-3">p95 of each operation at {RESPONSE_TIME_VUS} virtual user</td>
              <td className="py-1 pr-3">{grade.responseTime ?? "-"}</td>
            </tr>
            <tr className="border-t border-gray-100">
              <th scope="row" className="py-1 pr-3 text-left font-medium text-gray-800">Load</th>
              <td className="py-1 pr-3">
                Apdex at {LOAD_GRADE_VUS} virtual users: {apdexText(grade.loadApdex)}
              </td>
              <td className="py-1 pr-3">{grade.load ?? "-"}</td>
            </tr>
            <tr className="border-t border-gray-100">
              <th scope="row" className="py-1 pr-3 text-left font-semibold text-gray-900">Total</th>
              <td className="py-1 pr-3">Mean of the two, at most the weaker plus one</td>
              <td className="py-1 pr-3 font-semibold">{grade.overall ?? "-"}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-700">
        Shown, not graded: {stress.length > 0 ? stress.map((entry) => `Apdex at ${entry.vus} virtual users ${apdexText(entry.apdex)}`).join(", ") : `the levels of ${STRESS_VUS.join(" and ")} virtual users`}
        {run.capacity ? `; capacity ${run.capacity.reqPerSecond === null ? "no step passed" : `${run.capacity.reqPerSecond} requests per second`}` : ""}.
      </p>
    </div>
  );
}

function OperationTable({ run, graded }: { run: BenchmarkRun; graded: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-xs">
        <caption className="sr-only">Latency, throughput and errors per operation and number of virtual users</caption>
        <thead>
          <tr className="text-left text-gray-600">
            <th scope="col" className="py-1 pr-3 font-semibold">Operation</th>
            <th scope="col" className="py-1 pr-3 font-semibold">Virtual users</th>
            <th scope="col" className="py-1 pr-3 font-semibold">p50</th>
            <th scope="col" className="py-1 pr-3 font-semibold">p95</th>
            <th scope="col" className="py-1 pr-3 font-semibold">p99</th>
            <th scope="col" className="py-1 pr-3 font-semibold">Requests per second</th>
            <th scope="col" className="py-1 pr-3 font-semibold">Failed</th>
            <th scope="col" className="py-1 pr-3 font-semibold">Stars</th>
          </tr>
        </thead>
        <tbody>
          {run.operations.map((stats: OperationStats) => (
            <tr key={`${stats.operation}-${stats.vus}`} className="border-t border-gray-100">
              <th scope="row" className="py-1 pr-3 text-left font-medium text-gray-800">
                {OPERATION_LABELS[stats.operation] ?? stats.operation}
              </th>
              <td className="py-1 pr-3">{stats.vus}</td>
              <td className="py-1 pr-3">{milliseconds(stats.p50Ms)}</td>
              <td className="py-1 pr-3 font-semibold">{milliseconds(stats.p95Ms)}</td>
              <td className="py-1 pr-3">{milliseconds(stats.p99Ms)}</td>
              <td className="py-1 pr-3">{stats.throughput.toFixed(1)}</td>
              <td className="py-1 pr-3">{(stats.errorRate * 100).toFixed(2)}%</td>
              <td className="py-1 pr-3">{graded && stats.vus === RESPONSE_TIME_VUS ? responseTimeStars(stats.p95Ms) : "Not graded"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Conditions({ run }: { run: BenchmarkRun }) {
  return (
    <ul className="text-xs text-gray-700 list-disc pl-5 space-y-0.5">
      {run.scenario && (
        <li>
          Scenario: {run.scenario.title}, version {run.scenario.version}
          {run.scenario.generic ? ". Generic: the component has no standard API the runner has a scenario for." : "."}
        </li>
      )}
      {run.dataset && <li>Dataset: {run.dataset.objects.toLocaleString("en-GB")} objects, created through the API before the load.</li>}
      <li>
        Limits: {run.limits.cpus} CPUs and {run.limits.memoryMb} MB per service. Load: {run.load.warmupSeconds} s warm-up, left
        out, then {run.load.durationSeconds} s at {run.load.vus.join(" and at ")} virtual users.
      </li>
      {run.deployment && (
        <li>
          Started from: {DEPLOYMENT_LABELS[run.deployment.path] ?? run.deployment.path}. {run.deployment.detail}.
        </li>
      )}
      <li>
        Measured on {formatDate(run.measuredAt)} at commit <code>{run.commit.slice(0, 12)}</code> with runner {run.runnerVersion}
        {run.machine ? `, on ${run.machine.cpus} CPUs (${run.machine.cpuModel}), ${Math.round(run.machine.memoryMb / 1024)} GB, Docker ${run.machine.docker}, k6 ${run.machine.k6}` : ""}
        {typeof run.machine?.loadAverage === "number" ? `, host load average ${run.machine.loadAverage} at the start` : ""}.
      </li>
    </ul>
  );
}

/**
 * The Performance category: the benchmark's figures per operation, the
 * conditions they were measured under, and why a component was not measured.
 */
export default function PerformanceSection({ results, rating }: { results: CheckResult[]; rating: number | null }) {
  const result = results.find((item) => item.id === PERFORMANCE_CHECK_ID);
  const run = result?.performance;
  const measured = rating !== null && run && !run.notMeasured && run.operations.length > 0;
  const grade = measured ? gradePerformance(run) : null;
  const notGraded = !measured && run && !run.notMeasured && run.operations.length > 0;
  return (
    <section
      aria-labelledby="category-rating-performance"
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h4 id="category-rating-performance" className="text-lg font-semibold text-cg-blue">
          <Link href={PERFORMANCE_DOC_HREF} className={LINK_CLASS}>
            Performance
          </Link>
        </h4>
        <RatingBadge rating={rating} label="Performance rating" />
      </div>
      {!result ? (
        <p className="text-sm text-gray-600">Not measured: this scan ran before the checker read benchmarks.</p>
      ) : !measured ? (
        <>
          <p className="text-sm text-gray-800">{result.message}</p>
          <p className="text-xs text-gray-600">
            A component that is not measured keeps its rating from the other categories. Performance is left out, not
            counted as 0.
          </p>
          {notGraded && <OperationTable run={run} graded={false} />}
          {run && <Conditions run={run} />}
        </>
      ) : (
        <>
          <p className="text-sm text-gray-800">{result.message}</p>
          {grade && <GradeTable grade={grade} run={run} />}
          <OperationTable run={run} graded />
          {(run.startupSeconds !== null || run.memory) && (
            <p className="text-xs text-gray-700">
              {run.startupSeconds !== null ? `Started and answering in ${run.startupSeconds} s. ` : ""}
              {run.memory
                ? `Memory of all containers: ${run.memory.atRestMb.toLocaleString("en-GB")} MB at rest, ${run.memory.underLoadMb.toLocaleString("en-GB")} MB at most under load.`
                : ""}{" "}
              Shown, not rated.
            </p>
          )}
          <Conditions run={run} />
        </>
      )}
      <p className="text-xs text-gray-600">
        Reproduce it with one command in a checkout of the checker: <code>npm run benchmark -- --only {result?.performance?.repoUrl ?? "<repository URL>"}</code>.
      </p>
    </section>
  );
}
