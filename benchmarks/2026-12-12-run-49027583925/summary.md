# Benchmark run 49027583925

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: df18724638c891f01f5d8dc958e1689474871a07 df18724638c891f01f5d8dc958e1689474871a07

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 13 | 0 | 76.8 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 104 | 0 | 153.6 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 493 | 0 | 149.5 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 1016 | 0 | 151.4 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 68 | 0 | 15.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 352 | 0 | 34.3 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2395 | 0 | 32.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5568 | 0 | 32.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 53 | 0 | 19.2 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 277 | 0 | 43.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1786 | 0 | 42.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3606 | 0 | 42.1 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 53 | 0 | 19.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 287 | 0 | 41.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1991 | 0 | 39.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4287 | 0 | 39.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | df18724638c891f01f5d8dc958e1689474871a07 | df18724638c8 | openregister-objects | list@1 43, search@1 38, read@1 39, create@1 56, list@10 216, search@10 201, read@10 204, create@10 297, list@50 1747, search@50 1384, read@50 1412, create@50 1920, list@100 3878, search@100 2788, read@100 2806, create@100 3958 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.6 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main (has no df18724638c891f01f5d8dc958e1689474871a07) | 550f202ff203 | openregister-app-objects | list@1 52, search@1 43, read@1 46, create@1 94, list@10 277, search@10 242, read@10 264, create@10 495, list@50 3689, search@50 1513, read@50 1622, create@50 3100, list@100 7178, search@100 3135, read@100 3530, create@100 6287 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.2 | 4.6 -> 4.5 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | df18724638c891f01f5d8dc958e1689474871a07 df18724638c8 | requested with --ref df18724638c891f01f5d8dc958e1689474871a07 | default | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main 550f202ff203 | requested df18724638c891f01f5d8dc958e1689474871a07, which this repository does not have (no branch, tag or commit of that name); measured instead main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3990 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3214 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister df18724638c891f01f5d8dc958e1689474871a07 df18724638c8, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 43 | 6 | 155 | 8 | 3.59 | 245 | 4.5 | 5.66 |
| list | 10 | 216 | 13.1 | 435 | 18.3 | 2.01 | 779 | 9.3 | 3.6 |
| list | 50 | 1747 | 12.3 | 1437 | 18.7 | 0.82 | 2727 | 9.8 | 1.56 |
| list | 100 | 3878 | 12.8 | 3298 | 19.3 | 0.85 | 5397 | 10 | 1.39 |
| search | 1 | 38 | 6 | 8 | 8 | 0.2 | 31 | 4.5 | 0.82 |
| search | 10 | 201 | 13.1 | 143 | 18.3 | 0.71 | 534 | 9.3 | 2.66 |
| search | 50 | 1384 | 12.3 | 938 | 18.7 | 0.68 | 2073 | 9.8 | 1.5 |
| search | 100 | 2788 | 12.8 | 2737 | 19.3 | 0.98 | 4861 | 10 | 1.74 |
| read | 1 | 39 | 6 | 13 | 8 | 0.34 | 43 | 4.5 | 1.08 |
| read | 10 | 204 | 13.1 | 214 | 18.3 | 1.05 | 613 | 9.3 | 3 |
| read | 50 | 1412 | 12.3 | 796 | 18.7 | 0.56 | 1529 | 9.8 | 1.08 |
| read | 100 | 2806 | 12.8 | 1468 | 19.3 | 0.52 | 2167 | 10 | 0.77 |
| create | 1 | 56 | 6 | 18 | 8 | 0.32 | 45 | 4.5 | 0.81 |
| create | 10 | 297 | 13.1 | 321 | 18.3 | 1.08 | 679 | 9.3 | 2.29 |
| create | 50 | 1920 | 12.3 | 982 | 18.7 | 0.51 | 2033 | 9.8 | 1.06 |
| create | 100 | 3958 | 12.8 | 2410 | 19.3 | 0.61 | 2311 | 10 | 0.58 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 23.8 | 39 / 55 / 56 | 0% | 0 | 23.33 / 24.27 | 31.8 | 0.75 | 106 | 0% | 31.9 / 31.7 | 17.9 | 1.33 | 89 | 0% | 17.83 / 17.9 |
| 10 | 52.4 | 188 / 282 / 299 | 0% | 0 | 53.23 / 51.57 | 73.1 | 0.72 | 365 | 0% | 73.9 / 72.37 | 37.2 | 1.41 | 687 | 0% | 37.13 / 37.27 |
| 50 | 49.1 | 987 / 1690 / 3077 | 0% | 0 | 47.77 / 50.37 | 74.9 | 0.65 | 1187 | 0% | 74 / 75.87 | 39 | 1.26 | 2281 | 0% | 35.9 / 42.1 |
| 100 | 51.1 | 1909 / 3491 / 5790 | 0% | 0 | 48.5 / 53.63 | 77.2 | 0.66 | 2843 | 0% | 71.3 / 83.1 | 40 | 1.28 | 4931 | 0% | 38.47 / 41.53 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 50 | - | 50 req/s; broke at 60 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 51.2 req/s, worst p95 3489 ms, 0% errors, 67 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.83 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 73.6 req/s, worst p95 1496 ms, 0% errors, 49 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.56 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.9 req/s, worst p95 2185 ms, 0% errors, 32 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3.9 | 4.8 | list 43 ms 5, search 38 ms 5, read 39 ms 5, create 56 ms 4 | 3 | 0.83 Fair | 50: 0.16 Unacceptable, 100: 0.03 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 155 ms 3, search 8 ms 5, read 13 ms 5, create 18 ms 5 | 4 | 0.87 Good | 50: 0.36 Unacceptable, 100: 0.13 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 245 ms 2, search 31 ms 5, read 43 ms 5, create 45 ms 5 | 3 | 0.72 Fair | 50: 0.05 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 550f202ff203, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 52 | 4.4 | 167 | 7.4 | 3.22 | 237 | 4.5 | 4.59 |
| list | 10 | 277 | 9.8 | 484 | 16.8 | 1.75 | 809 | 9.4 | 2.93 |
| list | 50 | 3689 | 9.2 | 1498 | 17.1 | 0.41 | 2639 | 9.5 | 0.72 |
| list | 100 | 7178 | 9.2 | 3550 | 17.9 | 0.49 | 5788 | 10 | 0.81 |
| search | 1 | 43 | 4.4 | 9 | 7.4 | 0.21 | 31 | 4.5 | 0.72 |
| search | 10 | 242 | 9.8 | 164 | 16.8 | 0.68 | 446 | 9.4 | 1.84 |
| search | 50 | 1513 | 9.2 | 967 | 17.1 | 0.64 | 2088 | 9.5 | 1.38 |
| search | 100 | 3135 | 9.2 | 2986 | 17.9 | 0.95 | 5353 | 10 | 1.71 |
| read | 1 | 46 | 4.4 | 15 | 7.4 | 0.32 | 44 | 4.5 | 0.96 |
| read | 10 | 264 | 9.8 | 237 | 16.8 | 0.9 | 606 | 9.4 | 2.29 |
| read | 50 | 1623 | 9.2 | 877 | 17.1 | 0.54 | 1593 | 9.5 | 0.98 |
| read | 100 | 3530 | 9.2 | 1384 | 17.9 | 0.39 | 2081 | 10 | 0.59 |
| create | 1 | 94 | 4.4 | 20 | 7.4 | 0.21 | 51 | 4.5 | 0.53 |
| create | 10 | 495 | 9.8 | 378 | 16.8 | 0.76 | 672 | 9.4 | 1.36 |
| create | 50 | 3100 | 9.2 | 1101 | 17.1 | 0.36 | 1940 | 9.5 | 0.63 |
| create | 100 | 6287 | 9.2 | 2518 | 17.9 | 0.4 | 2485 | 10 | 0.4 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.5 | 48 / 93 / 95 | 0% | 0 | 17.53 / 17.53 | 29.6 | 0.59 | 109 | 0% | 29.87 / 29.33 | 17.9 | 0.98 | 96 | 0% | 17.77 / 18.1 |
| 10 | 39 | 212 / 468 / 497 | 0% | 0 | 38.9 / 39.1 | 67.3 | 0.58 | 403 | 0% | 67.6 / 67.07 | 37.5 | 1.04 | 668 | 0% | 37.23 / 37.83 |
| 50 | 36.9 | 1200 / 2816 / 4975 | 0% | 0 | 36.47 / 37.4 | 68.5 | 0.54 | 1223 | 0% | 68.53 / 68.53 | 37.9 | 0.97 | 2268 | 0% | 35.6 / 40.27 |
| 100 | 36.8 | 2506 / 5726 / 7958 | 0% | 0 | 35.47 / 38.13 | 71.4 | 0.52 | 3104 | 0% | 70.2 / 72.6 | 39.9 | 0.92 | 5223 | 0% | 35.87 / 44 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more (reached 38 req/s, worst p95 1827 ms, 0% errors, 16 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72.1 req/s, worst p95 1653 ms, 0% errors, 60 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.2 req/s, worst p95 1553 ms, 0% errors, 22 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 3 | 4.5 | list 52 ms 4, search 43 ms 5, read 46 ms 5, create 94 ms 4 | 2 | 0.67 Poor | 50: 0.10 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 167 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.86 Good | 50: 0.32 Unacceptable, 100: 0.13 Unacceptable |
| open-zaak/open-zaak | 3 | 3 | list 237 ms 2, search 31 ms 5, read 44 ms 5, create 51 ms 4 | 3 | 0.72 Fair | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: no OOM kill, restart, logged limit, 5xx or lost request
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
