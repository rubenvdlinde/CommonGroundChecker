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

## a67155a3 (2026-12-14T01:21:01Z)

Requested commit ConductionNL/openregister a67155a3edceae205dd3947290804d438712717a for dossiq (perf-dossiq-n1 MEASURE PLEASE 23:14:54Z: dossiq#9910 map CSP on page, #9915 shared case-type read). The runner measured dossiq refs/heads/main 1dd368a5cb9e (dossiq does not carry the openregister sha; it develops on main, so this is the commit the request meant). Default run 49177666297 (graded). Runner Neoverse-N2, 4 CPUs.

| component | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users |
|---|---|---|---|---|---|
| ConductionNL/dossiq | 3 | 4 | list 54 ms 4, search 45 ms 5, read 47 ms 5, create 103 ms 3 | 2 | 0.61 Poor |
| maykinmedia/open-klant | 3.5 | 4 | list 186 ms 3, search 10 ms 5, read 16 ms 5, create 22 ms 5 | 3 | 0.84 Fair |
| open-zaak/open-zaak | 2.5 | 3 | list 265 ms 2, search 31 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.68 Poor |

| VUs | dossiq req/s | p50 / p95 ms | 5xx | open-klant req/s |
|---|---|---|---|---|
| 1 | 17.3 | 47 / 98 | 0 | 27.9 |
| 10 | 35.5 | 228 / 514 | 0 | 59.1 |
| 50 | 33.3 | 1303 / 3382 | 0 | 61.7 |
| 100 | 35.7 | 2671 / 6010 | 0 | 63 |

Capacity: dossiq 32 req/s (broke at 40), open-klant 60, open-zaak 32.

Limits: dossiq none (no OOM kill, restart, logged limit, 5xx or lost request); open-klant celery OOMKilled (exit 137), uWSGI listen queue full; open-zaak none.

Against the previous dossiq result (fleet run 49113299215, 13 Dec, dossiq main before #9910/#9915): grade 2.9 -> 3, response time 3.8 -> 4, Apdex at 10 users 0.56 -> 0.61 (beyond noise), req/s at 10 users 32.4 -> 35.5 and at 100 users 25.7 -> 35.7 (both beyond noise), p95 at 1 user list 69 -> 54, search 57 -> 45, read 69 -> 47, create 141 -> 103 ms. The 5xx seen then (1 at 10 users, 3 at 50) did not recur: none at any level. Capacity unchanged at 32. Remaining gaps to open-klant: create at 1 user (3 stars, needs under 100 ms for 4), Apdex at 10 users, and req/s (about 0.6x open-klant at every level).

## 1a2c431c (2026-12-14T03:57:45Z)

Requested commit ConductionNL/openregister 1a2c431cdf2847d453befe971b2a082fb256a358 for thematiq (perf-thematiq-d1 NOTE 01:24:51Z: generic GETs re-run with memcache on). thematiq does not carry that sha; the runner measured thematiq refs/heads/main acfa25638443. Default run 49193234414, scenario generic-openapi-get (list only), runner Neoverse-N2, 4 CPUs. This time the generic read found a 2xx endpoint with data, so thematiq has figures.

| component | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users |
|---|---|---|---|---|---|
| ConductionNL/thematiq | 5 | 5 | list 35 ms 5 | 5 | 0.97 Excellent |
| maykinmedia/open-klant | 4 | 4 | list 155 ms 3, search 8 ms 5, read 14 ms 5, create 18 ms 5 | 4 | 0.87 Good |
| open-zaak/open-zaak | 3 | 3 | list 214 ms 2, search 30 ms 5, read 40 ms 5, create 42 ms 5 | 3 | 0.73 Fair |

| VUs | thematiq req/s | p50 / p95 ms | errors | 5xx | open-klant req/s |
|---|---|---|---|---|---|
| 1 | 30 | 33 / 35 | 0% | 0 | 31.5 |
| 10 | 62.2 | 164 / 201 | 0% | 0 | 73.6 |
| 50 | 59.9 | 784 / 1418 | 0% | 0 | 73.5 |
| 100 | 47.5 | 1598 / 3294 | 3.51% | 0 | 72.7 |

At 100 users thematiq's level drops (req/s 1st / 2nd half 62.23 / 32.83, -47%), p99 30001 ms.

Capacity: thematiq below the first step (broke at 4 req/s: reached 3.6 req/s, worst p95 7007 ms, 0% errors, 13 iterations dropped); open-klant 60; open-zaak 32. Note the grade covers one list operation only, while open-klant/open-zaak are graded on list, search, read and create, so the grades are not like for like.

Limits: thematiq: benchmark-conductionnl-thematiq-nextcloud OOMKilled; 10 processes killed for memory (cgroup oom_kill); 100 requests without a response at 100 VUs. open-klant: celery OOMKilled. open-zaak: none.

Peak memory at 100 users (perf-thematiq-d1's question): the Nextcloud container running thematiq hit its memory limit and was OOMKilled at 100 users, which is what drops the second half of that level and the 3.51% errors; PHP sessions in Redis grew 4 -> 13733 during the load (one session per request with the app password over HTTP Basic), a likely contributor.

Against the previous thematiq section (86f46594, run 49118020588): no figures then, so nothing to compare.

## bd6ad9b6 (2026-12-14T08:30:05Z)

Commit ConductionNL/openregister bd6ad9b618f58f74333b5660b6cb71348cf6bf9a (main after #15606, perf-lean: register() container aliases shared; coordinator MEASURE REQUEST 07:14:47Z). Default run 49235168859 (graded). Runner Neoverse-N2, 4 CPUs.

| component | grade | response time | load | Apdex at 10 users |
|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | 3 | 0.82 Fair |
| maykinmedia/open-klant | 4 | 4 | 4 | 0.85 Good |
| open-zaak/open-zaak | 2.5 | 3 | 2 | 0.65 Poor |

| VUs | openregister req/s | p50 / p95 ms | open-klant req/s |
|---|---|---|---|
| 1 | 23 | 41 / 56 | 29 |
| 10 | 51.3 | 191 / 285 | 65.5 |
| 50 | 47.1 | 1017 / 1800 | 66.1 |
| 100 | 46.7 | 2175 / 3855 | 65.2 |

Capacity: openregister 40 req/s (broke at 50: reached 48.4, worst p95 1252 ms, 0% errors), open-klant 60, open-zaak 24.

Limits: openregister none (no OOM kill, restart, logged limit, 5xx or lost request); open-klant celery OOMKilled (exit 137); open-zaak none.

Reading (against 4aec97f6, the last openregister default-path section, same runner type): req/s at 10 users 51.3 vs 48.5 (+5.8 percent, just past the 5 percent noise band), Apdex at 10 users 0.82 vs 0.77 (+0.05, beyond the 0.03 noise band). Against 0fb15836 the gains are smaller: 51.3 vs 49.5 (+3.6 percent, within noise) and 0.82 vs 0.79 (+0.03, at the edge of noise). Read: a small real improvement on the default path, with the 10-user level now the best of the four default-path runs in this file, but not enough to cross the Apdex Good band (0.85), so the grade stays at 3.9 and the load score at 3. 50 and 100 users, and capacity (40, same as 4aec97f6), are unchanged within noise.
