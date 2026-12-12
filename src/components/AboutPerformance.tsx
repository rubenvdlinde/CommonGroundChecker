import Link from "next/link";
import { categoryWeightText } from "@/lib/criteria";
import { DEFAULT_LIMITS, NEXTCLOUD_DB_IMAGE, NEXTCLOUD_IMAGE, NEXTCLOUD_REDIS_IMAGE, nextcloudLeversDetail } from "@/lib/performance/deployment";
import { PERFORMANCE_DOC_HREF } from "@/lib/performance/docs";
import { ERROR_RATE_ANCHORS, LATENCY_ANCHORS } from "@/lib/performance/rating";
import { SCENARIOS } from "@/lib/performance/scenarios";
import {
  CAPACITY_BAR,
  CAPACITY_STEPS,
  CAPACITY_STEP_SECONDS,
  K6_CPUS,
  K6_SUSPECT,
  STABILITY_DROP,
} from "@/lib/performance/matrix";
import { BENCHMARK_RUNNER_VERSION, BENCHMARK_VALID_DAYS, DEFAULT_LOAD, DEFAULT_OBJECTS, K6_VERSION, RATED_VUS } from "@/lib/performance/version";

const LINK = "text-cg-lightblue underline hover:text-cg-blue";
const H3 = "text-lg font-semibold text-gray-800";
const TEXT = "text-gray-700";

/** The About section on performance: why, how, what counts, the limits of the method and how to run it yourself. */
export default function AboutPerformance() {
  const peak = RATED_VUS;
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
          The p95 latency of each operation at {peak} virtual users: {LATENCY_ANCHORS.map(([ms, rating]) => `${ms} ms is ${rating}`).join(", ")}.
          The share of failed requests: {ERROR_RATE_ANCHORS.map(([rate, rating]) => `${Math.round(rate * 1000) / 10}% is ${rating}`).join(", ")}.
          Response time weighs three times the error rate. The levels of 50 and 100 users, the capacity, startup time and
          memory are shown, not rated.
        </p>
        <p className={TEXT}>
          A component the runner cannot start, or that has no OpenAPI file, is not measured. The page says why, and the
          rating leaves Performance out. It is never counted as 0, so a gap in our runner does not punish a supplier.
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
