import Link from "next/link";
import { categoryWeightText } from "@/lib/criteria";
import { DEFAULT_LIMITS, NEXTCLOUD_DB_IMAGE, NEXTCLOUD_IMAGE, NEXTCLOUD_REDIS_IMAGE, nextcloudLeversDetail } from "@/lib/performance/deployment";
import { PERFORMANCE_DOC_HREF } from "@/lib/performance/docs";
import {
  APDEX_BANDS,
  APDEX_MIN_SAMPLES,
  GRADE_RUNNER,
  GRADE_SOURCES,
  LOAD_GRADE_VUS,
  RESPONSE_TIME_STARS,
  RESPONSE_TIME_VUS,
  STRESS_VUS,
} from "@/lib/performance/grade";
import { SCENARIOS } from "@/lib/performance/scenarios";
import {
  CAPACITY_BAR,
  CAPACITY_STEPS,
  CAPACITY_STEP_SECONDS,
  APDEX_T_MS,
  K6_CPUS,
  K6_SUSPECT,
  STABILITY_DROP,
} from "@/lib/performance/matrix";
import { BENCHMARK_RUNNER_VERSION, BENCHMARK_VALID_DAYS, DEFAULT_LOAD, DEFAULT_OBJECTS, K6_VERSION } from "@/lib/performance/version";

const LINK = "text-cg-lightblue underline hover:text-cg-blue";
const H3 = "text-lg font-semibold text-gray-800";
const TEXT = "text-gray-700";

/** The About section on performance: why, how, what counts, the limits of the method and how to run it yourself. */
export default function AboutPerformance() {
  return (
    <div className="space-y-4">
      <p className={TEXT}>
        Speed is a known problem in the Common Ground ecosystem. A slow register makes every application on top of it
        slow, and a municipality pays for it in servers and in waiting staff. So the checker measures speed, and it
        counts: Performance is {categoryWeightText("Performance")} of the overall rating, a proposal that can be changed.
      </p>

      <div className="space-y-2">
        <h3 className={H3}>How: one benchmark, the same for every component</h3>
        <ul className={`${TEXT} list-disc pl-5 space-y-1`}>
          <li>
            The runner starts the component from its own deployment. A Nextcloud app runs in a pinned Nextcloud ({NEXTCLOUD_IMAGE}{" "}
            with {NEXTCLOUD_DB_IMAGE}) set up as the Nextcloud admin manual recommends for production: APCu as the local cache
            and Redis ({NEXTCLOUD_REDIS_IMAGE}) for the distributed cache and file locking. On top of that: {nextcloudLeversDetail()}.
            The runner reads each of these back after the start and does not measure an instance where one is missing.
            Anything else runs from the compose file in its repository, built at the scanned commit.
          </li>
          <li>
            The load logs in as an API client. On OpenRegister&apos;s objects API that is a JWT consumer the runner creates once
            per run, as Open Zaak and Open Klant are measured with their tokens; such a request skips Nextcloud&apos;s login
            and filesystem setup. When the consumer cannot be used, the app password is the fallback, and the result
            says so.
          </li>
          <li>
            Every service gets {DEFAULT_LIMITS.cpus} CPUs and {DEFAULT_LIMITS.memoryMb} MB. The load generator runs inside the
            component&apos;s network, so the host&apos;s network does not count.
          </li>
          <li>
            The runner creates {DEFAULT_OBJECTS.toLocaleString("en-GB")} objects through the component&apos;s own API. Every
            component of a kind gets the same objects.
          </li>
          <li>
            k6 {K6_VERSION} then lists, searches, reads and creates. A {DEFAULT_LOAD.warmupSeconds} s warm-up does not count.
            Then {DEFAULT_LOAD.durationSeconds} s at each of {DEFAULT_LOAD.vus.join(", ")} virtual users, the same levels for
            every component and for the reference components Open Klant and Open Zaak, on the same machine.
          </li>
          <li>
            At 50 and 100 users most of the response time is waiting in a queue. So per level the result also shows the
            requests per second, the share of failed requests, the 5xx answers, and the requests per second in the first and
            the second half of the level. A level whose second half drops {STABILITY_DROP * 100}% or more is marked as not
            stable.
          </li>
          <li>
            Then the capacity: the same mix at a fixed request rate, in steps of {CAPACITY_STEP_SECONDS} s from{" "}
            {CAPACITY_STEPS[0]} up to at most {CAPACITY_STEPS[CAPACITY_STEPS.length - 1]} requests per second, until a step
            misses the bar: {CAPACITY_BAR}. The capacity is the highest step that passed. The result names the step that
            broke it and why.
          </li>
          <li>
            After the load the runner checks every container for OOM kills and restarts, and reads the logs for limits such
            as a full connection pool or Apache running out of workers. It records the Apache, PHP, PgBouncer and Postgres
            limits a Nextcloud app ran with, untuned, so a result shows where the ceiling is.
          </li>
          <li>
            k6 runs on the same machine with {K6_CPUS} CPUs. When it uses {K6_SUSPECT.quotaShare * 100}% of them, or the
            machine is {K6_SUSPECT.hostBusy * 100}% busy while k6 uses a whole core, the level is marked: k6 may have limited
            the load itself.
          </li>
          <li>
            The scenario follows the standard API the component implements:{" "}
            {Object.values(SCENARIOS)
              .filter((scenario) => !scenario.generic)
              .map((scenario) => scenario.title)
              .join(", ")}
            . A component without one of these gets a generic read of the GET list endpoints in its OpenAPI file, marked
            generic.
          </li>
        </ul>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>What counts</h3>
        <p className={TEXT}>
          The Performance rating is the grade below: response time at {RESPONSE_TIME_VUS} virtual user and load at{" "}
          {LOAD_GRADE_VUS} virtual users, in stars from 0 to 5, from the default setup only. A run with a Nextcloud setting
          or the documented lean entry is shown next to it and never counts. The levels of {STRESS_VUS.join(" and ")} users,
          the capacity, startup time and memory are shown, not graded. The page also names the scenario the component was
          measured with. A component without a standard API gets the generic read of its list endpoints, so its grade covers
          a list only and says so.
        </p>
        <p className={TEXT}>
          A component the runner cannot start, or that has no OpenAPI file, is not measured. The page says why, and the
          rating leaves Performance out. It is never counted as 0, so a gap in our runner does not punish a supplier. A
          benchmark that ran before the grade existed shows its figures as not graded until the next run.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>How we grade performance</h3>
        <p className={TEXT}>
          The grade uses fixed thresholds from public research and an industry standard, the same for every component.
          It has two parts, response time and load, and the page shows both next to the total. The total is the Performance
          rating in the overall score.
        </p>
        <p className={TEXT}>
          Response time is the p95 of each operation at {RESPONSE_TIME_VUS} virtual user. The p95 is the time 95% of the
          requests stay under, so a few slow answers count and one lucky fast one does not. With one user nothing waits in
          a queue, so the figure is the component&apos;s own time per request. Each operation gets stars:
        </p>
        <ul className={`${TEXT} list-disc pl-5 space-y-1`}>
          {RESPONSE_TIME_STARS.map((band) => (
            <li key={band.maxMs}>
              {band.stars} stars at {band.maxMs} ms or less: {band.why} (
              <a href={GRADE_SOURCES[band.source].url} className={LINK}>
                {GRADE_SOURCES[band.source].title}
              </a>
              ).
            </li>
          ))}
          <li>0 stars above {RESPONSE_TIME_STARS[RESPONSE_TIME_STARS.length - 1].maxMs} ms.</li>
        </ul>
        <p className={TEXT}>
          The browser figures of RAIL and INP measure a whole interaction on a page, and INP reads the 75th percentile of
          page loads. An API call is only part of such an interaction, so we hold it to the same numbers at the stricter
          95th percentile.
        </p>
        <p className={TEXT}>
          Load uses Apdex, the Application Performance Index of the Apdex Alliance (
          <a href={GRADE_SOURCES.apdex.url} className={LINK}>
            {GRADE_SOURCES.apdex.title}
          </a>
          ). Apdex counts every request at {LOAD_GRADE_VUS} virtual users, all operations together. A request is
          satisfied when it answers within T = {APDEX_T_MS} ms, tolerating within 4T = {APDEX_T_MS * 4} ms, and frustrated
          when it is slower. A failed request counts as frustrated whatever its time, as the specification does with
          application errors. The index is the satisfied requests plus half the tolerating ones, divided by all requests,
          from 0 to 1. We chose T = {APDEX_T_MS} ms because it is where{" "}
          <a href={GRADE_SOURCES.inp.url} className={LINK}>
            INP
          </a>{" "}
          stops calling responsiveness good; 4T then ends just under the 1 s{" "}
          <a href={GRADE_SOURCES.nielsen.url} className={LINK}>
            Nielsen
          </a>{" "}
          gives for keeping the flow of thought. Stars follow the specification&apos;s own bands:{" "}
          {APDEX_BANDS.map((band) => `${band.rating} ${band.min === 0 ? "below 0.50" : `from ${band.min.toFixed(2)}`} is ${band.stars}`).join(", ")}.
          The specification marks a result with fewer than {APDEX_MIN_SAMPLES} requests, and so do we.
        </p>
        <p className={TEXT}>
          Why only {LOAD_GRADE_VUS} users: a virtual user sends its next request as soon as the last one answers, without
          the time a person spends reading or typing. So {STRESS_VUS.join(" and ")} virtual users do not stand for{" "}
          {STRESS_VUS.join(" or ")} people. They keep the setup of {DEFAULT_LIMITS.cpus} CPUs per service fully busy and
          measure how it behaves when saturated, and every system we measured, the reference components included, is then
          slow. Those levels and the capacity figure are shown to see where and how a system breaks: whether it slows down
          evenly, starts to fail, or runs out of memory or connections. They are not graded.
        </p>
        <p className={TEXT}>
          The response-time grade is the mean of the operations&apos; stars, but at most the weakest operation plus one
          star, so one slow operation cannot hide behind fast ones. The total combines the response-time grade and the
          load grade the same way: their mean, at most the weaker plus one.
        </p>
        <p className={TEXT}>
          Milliseconds depend on the machine. So every graded figure comes from the same fixed runner: {GRADE_RUNNER},
          with {DEFAULT_LIMITS.cpus} CPUs and {DEFAULT_LIMITS.memoryMb / 1024} GB per service. A job that lands on another
          CPU stops and runs again.
        </p>
        <p className={TEXT}>
          The capacity figure is the highest request rate that keeps the p95 of every operation under 1 s with under 1%
          errors. Like the levels of {STRESS_VUS.join(" and ")} users, it is shown next to the grade but not graded.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>The limits of the method</h3>
        <ul className={`${TEXT} list-disc pl-5 space-y-1`}>
          <li>
            A benchmark measures one dataset and one mix of operations. A municipality with a million cases or a different
            mix sees other figures.
          </li>
          <li>
            The machine matters. Every run records it, and only runs with the same scenario, dataset, limits, load and runner
            version ({BENCHMARK_RUNNER_VERSION}) compare.
          </li>
          <li>
            The runner uses the development configuration in the repository. A production setup with more workers or a
            tuned database can be faster.
          </li>
          <li>
            The benchmark runs weekly, the scan nightly. A run of an earlier commit counts for {BENCHMARK_VALID_DAYS} days.
          </li>
        </ul>
      </div>

      <div className="space-y-2">
        <h3 className={H3}>Run it yourself</h3>
        <p className={TEXT}>
          A supplier reproduces the figures with Docker and one command in a checkout of the checker:
        </p>
        <pre className="overflow-x-auto rounded-lg bg-gray-100 p-3 text-xs">
          <code>npm run benchmark -- --only https://github.com/&lt;owner&gt;/&lt;repository&gt;</code>
        </pre>
        <p className={TEXT}>
          It writes performance.json next to the scan data and prints the p95 per operation. Ship a compose file that starts
          your component with its database and a development login, and the benchmark can measure it.{" "}
          <Link href={PERFORMANCE_DOC_HREF} className={LINK}>
            Read how the Performance category is rated
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
