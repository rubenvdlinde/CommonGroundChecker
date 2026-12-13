# Benchmark results per requested commit

Noise on the same commit: Apdex at 10 users about plus or minus 0.03, req/s about plus or minus 5 percent.


## 0fb15836 (2026-12-13T13:53:59Z)

Commit ConductionNL/openregister 0fb1583688fdf7769fb202de7ab9adde800f644c (main after perf-lean #15363 boot aliases and #15358 lean fallback header). Default run 49111996630 (graded), lean run 49112007624 (documented lean entry, not graded). Runner Neoverse-N2, 4 CPUs. First section in this file: no earlier section for openregister to compare with.

### Default path (run 49111996630)

| component | grade | response time | load | Apdex at 10 users |
|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | 3 | 0.79 Fair |
| maykinmedia/open-klant | 4 | 4 | 4 | 0.85 Good |
| open-zaak/open-zaak | 2.5 | 3 | 2 | 0.63 Poor |

| VUs | openregister req/s | p50 / p95 ms | open-klant req/s |
|---|---|---|---|
| 1 | 22.6 | 42 / 57 | 28.4 |
| 10 | 49.5 | 195 / 293 | 63.3 |
| 50 | 47.4 | 1026 / 1840 | 64.7 |
| 100 | 46.8 | 2113 / 3864 | 64.7 |

Capacity: openregister 50 req/s (broke at 60), open-klant 60, open-zaak 24.

Limits: openregister none (no OOM kill, restart, logged limit, 5xx or lost request); open-klant celery OOMKilled (exit 137), uWSGI listen queue full; open-zaak none.

### Lean entry (run 49112007624, not graded)

| component | grade | response time | load | Apdex at 10 users |
|---|---|---|---|---|
| ConductionNL/openregister (lean, not graded) | would be 4.4 | would be 4.8 | would be 4 | 0.89 Good |
| maykinmedia/open-klant | 4 | 4 | 4 | 0.86 Good |
| open-zaak/open-zaak | 2.5 | 3 | 2 | 0.68 Poor |

| VUs | openregister req/s | p50 / p95 ms | open-klant req/s |
|---|---|---|---|
| 1 | 31.5 | 26 / 51 | 30.8 |
| 10 | 72.9 | 110 / 260 | 69.5 |
| 50 | 69.8 | 616 / 1476 | 69.7 |
| 100 | 70.4 | 1282 / 3088 | 71.2 |

Capacity: openregister 60 req/s (broke at 80), open-klant 60, open-zaak 32.

Entry and reason counts: list 4141 lean-minimal, search/read/create 4131 lean-minimal each; 0 lean, 0 full, 0 without header; no reason header. Note from the summary: create answered lean-minimal where the guide expects lean.

Limits: openregister none; open-klant celery OOMKilled (exit 137); open-zaak none.

Reading: on the same commit, the lean entry serves about 1.5x the default path's req/s at 10 to 100 users (beyond noise) and lifts Apdex at 10 users from 0.79 to 0.89; the default path is the graded one and its load score (Apdex 0.79, Fair) is what holds the grade at 3.9 against open-klant's 4.

### 0fb15836 against the earlier openregister runs on the benchmark-results branch

Default path, req/s at 10 users / Apdex at 10 users: d05f21c9 50.8 / 0.79, 417e5c71 50.5 / 0.81, df187246 52.4 / 0.83, 0fb15836 49.5 / 0.79. All within noise: #15359 and #15363 (register() alias map) did not move the default path. Lean entry: d05f21c9 67.0 / 0.88, 0fb15836 72.9 / 0.89: req/s up about 9 percent, beyond noise; Apdex within noise.


## 86f46594 (2026-12-13T14:48:08Z)

Commit ConductionNL/thematiq 86f46594dea9986f2135e7287d9747c19431930c (main after all 16 perf-thematiq-d1 PRs). Default run 49118020588, scenario generic-openapi-get, runner Neoverse-N2, 4 CPUs.

**Not measured.** The run completed, but thematiq got no figures: no endpoint of the generic read answered 2xx with JSON holding data (/index.php/apps/thematiq/api/v1/assistant-mark: HTTP 404, /api/v1/bell-count: HTTP 404, /api/v1/dark-logo: HTTP 404); nothing is seeded for a generic read, so the runner refused to time errors or empty answers. Summary rating column: "5 -> 4.8", Performance None, p95 and error rate "-". No Grade table, no per-level req/s, no capacity, no limits for thematiq; no Open Klant / Open Zaak comparison in this run (it measured only the component plus the Nextcloud + OpenRegister baseline).

Peak memory at 100 users (the item perf-thematiq-d1 asked for) cannot be read from this run. To measure thematiq, the generic read needs a GET endpoint that answers 2xx with data on a fresh install (or a seeded scenario for thematiq); that is an app-side or scenario-side change, not a runner problem, so the run is not retried as is.

No earlier thematiq section to compare with.

## 4aec97f6 (2026-12-13T16:49:58Z)

Commit ConductionNL/openregister 4aec97f6c4fe69d906cc71a7b2d995bbcab48f81 (main after #15575: OpenRegister's own UserRateLimit/AnonRateLimit dropped from plain read actions, per Ruben's 12:43:56Z decision). Default run 49123643293 (graded). Runner Neoverse-N2, 4 CPUs. Benchmark setup has Nextcloud's rate limiter off.

| component | grade | response time | load | Apdex at 10 users |
|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | 3 | 0.77 Fair |
| maykinmedia/open-klant | 3.5 | 4 | 3 | 0.84 Fair |
| open-zaak/open-zaak | 2.5 | 3 | 2 | 0.67 Poor |

| VUs | openregister req/s | p50 / p95 ms | open-klant req/s |
|---|---|---|---|
| 1 | 21.8 | 43 / 60 | 27.7 |
| 10 | 48.5 | 198 / 298 | 61.4 |
| 50 | 46.3 | 1008 / 1975 | 59.9 |
| 100 | 46.4 | 2123 / 3988 | 62.9 |

Capacity: openregister 40 req/s (broke at 50: reached 47.5, worst p95 1427 ms, 0% errors), open-klant 60, open-zaak 32.

Limits: openregister none (no OOM kill, restart, logged limit, 5xx or lost request); open-klant celery OOMKilled (exit 137), uWSGI listen queue full; open-zaak none.

Reading (against 0fb15836, same runner type): req/s at 10 users 48.5 vs 49.5 (-2 percent), Apdex at 10 users 0.77 vs 0.79 (-0.02): both within noise, grade unchanged at 3.9. Capacity one step lower (40 vs 50) while req/s at every level stays within 5 percent of 0fb15836, so read as the coarse capacity step landing on the other side, not a regression. #15575 does not move the benchmark: expected, because the plain-read rate limits were not what bounded throughput here (no logged limit and no 429 in either run). open-klant's grade 4 -> 3.5 is its Apdex 0.85 -> 0.84 crossing the Good/Fair band edge, reference noise.
