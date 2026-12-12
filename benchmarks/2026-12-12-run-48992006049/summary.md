# Benchmark run 48992006049

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-V3, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (not checked), deployment levers not checked, OpenRegister enabled with occ, rate limiter off, Nextcloud config: not set

OpenRegister: scanned commit -

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | - | None | None | None |
| /status.php | 10 | - | None | None | None |
| /status.php | 50 | - | None | None | None |
| /status.php | 100 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | - | None | None | None |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 1 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 10 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 50 | - | None | None | None |
| /ocs/v2.php/cloud/user?format=json | 100 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 1 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 10 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 50 | - | None | None | None |
| /index.php/apps/openregister/api/registers | 100 | - | None | None | None |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | - | - | openregister-objects | - | - | - | 4.7 (unchanged) | Neoverse-V3 | not measured in this run (CPU guard: the job got a Neoverse-V3 runner, not Neoverse-N2) | run 48991242808, 2026-12-12, main 2fa5dca7fd8c |
| https://github.com/ConductionNL/dossiq | refs/heads/main | 337991aa735e | openregister-app-objects | list@1 60, search@1 47, read@1 49, create@1 105, list@10 309, search@10 272, read@10 280, create@10 562, list@50 3741, search@50 1604, read@50 1693, create@50 3396, list@100 12375, search@100 10347, read@100 9117, create@100 17976 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0.003, read@100 0, create@100 0.008 | 4.1 | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/dossiq | refs/heads/main 337991aa735e | requested with --ref main | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | - | - |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2909 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

The component was not measured in this run; last earlier result: run 48991242808, 2026-12-12, main 2fa5dca7fd8c.

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 337991aa735e, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 60 | 4 | 172 | 7.4 | 2.88 | 302 | 4.2 | 5.07 |
| list | 10 | 309 | 8.6 | 492 | 16.8 | 1.59 | 910 | 8.3 | 2.95 |
| list | 50 | 3741 | 8.7 | 1682 | 16.7 | 0.45 | 2875 | 8.7 | 0.77 |
| list | 100 | 12375 | 6.6 | 3699 | 16.6 | 0.3 | 5797 | 9.8 | 0.47 |
| search | 1 | 47 | 4 | 9 | 7.4 | 0.19 | 33 | 4.2 | 0.71 |
| search | 10 | 273 | 8.6 | 140 | 16.8 | 0.51 | 630 | 8.3 | 2.31 |
| search | 50 | 1604 | 8.7 | 1026 | 16.7 | 0.64 | 2331 | 8.7 | 1.45 |
| search | 100 | 10347 | 6.6 | 3160 | 16.6 | 0.31 | 5345 | 9.8 | 0.52 |
| read | 1 | 49 | 4 | 15 | 7.4 | 0.31 | 45 | 4.2 | 0.92 |
| read | 10 | 281 | 8.6 | 241 | 16.8 | 0.86 | 671 | 8.3 | 2.39 |
| read | 50 | 1693 | 8.7 | 912 | 16.7 | 0.54 | 1814 | 8.7 | 1.07 |
| read | 100 | 9117 | 6.6 | 1760 | 16.6 | 0.19 | 2877 | 9.8 | 0.32 |
| create | 1 | 105 | 4 | 20 | 7.4 | 0.19 | 47 | 4.2 | 0.45 |
| create | 10 | 562 | 8.6 | 384 | 16.8 | 0.68 | 782 | 8.3 | 1.39 |
| create | 50 | 3396 | 8.7 | 1105 | 16.7 | 0.33 | 2214 | 8.7 | 0.65 |
| create | 100 | 17976 | 6.6 | 2597 | 16.6 | 0.14 | 2955 | 9.8 | 0.16 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 15.9 | 55 / 103 / 106 | 0% | 0 | 16 / 15.87 | 29.6 | 0.54 | 110 | 0% | 29.03 / 30.17 | 16.8 | 0.95 | 93 | 0% | 16.83 / 16.77 |
| 10 | 34.5 | 250 / 508 / 568 | 0% | 0 | 34.47 / 34.6 | 67.1 | 0.51 | 398 | 0% | 67.07 / 67.07 | 33.3 | 1.04 | 786 | 0% | 34.1 / 32.57 |
| 50 | 34.7 | 1301 / 3080 / 5412 | 0% | 0 | 34.1 / 35.37 | 66.8 | 0.52 | 1282 | 0% | 66.27 / 67.33 | 34.7 | 1 | 2601 | 0% | 34.63 / 34.7 |
| 100 | 26.2 | 3023 / 13541 / 22216 | 0.25% | 0 | 27.07 / 25.33 | 66.3 | 0.4 | 3284 | 0% | 66.47 / 66.07 | 39.2 | 0.67 | 5450 | 0% | 34.27 / 44.13 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.2 req/s, worst p95 3659 ms, 0% errors, 36 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 70.9 req/s, worst p95 2021 ms, 0% errors, 69 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.6 req/s, worst p95 1961 ms, 0% errors, 34 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 3 | 4 | list 60 ms 4, search 47 ms 5, read 49 ms 5, create 105 ms 3 | 2 | 0.59 Poor | 50: 0.09 Unacceptable, 100: 0.07 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 172 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.31 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 302 ms 2, search 33 ms 5, read 45 ms 5, create 47 ms 5 | 2 | 0.67 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: 4 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
