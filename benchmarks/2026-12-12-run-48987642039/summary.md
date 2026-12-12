# Benchmark run 48987642039

Not reviewed. These results are not on the data branch.

Measuring jobs ran on ubuntu-24.04-arm, required CPU Neoverse-N2; the CPU each job got is in the tables.

Nextcloud config: default

A component this run did not measure has no figures here; the result an earlier run left is named in the last column only.

## Nextcloud 34.0.6 + OpenRegister baseline

Runner: Neoverse-N2, 4 CPUs

Setup: nextcloud:34.0.6-apache with postgres:16.16-alpine, APCu local cache, Redis (redis:7.4.9-alpine) distributed cache and file locking (memcache.local \OC\Memcache\APCu, memcache.distributed \OC\Memcache\Redis, memcache.locking \OC\Memcache\Redis), firstrunwizard disabled, PgBouncer (edoburu/pgbouncer:v1.26.1-p0) in front of Postgres, transaction pooling, max_prepared_statements 200, default_pool_size 20, OPcache 256 MB, max_accelerated_files 50000, interned strings 64 MB, OpenRegister enabled with occ, rate limiter off, Nextcloud config: default

OpenRegister: main 2fa5dca7fd8c56870d04a6ef46c5196844523072

| endpoint | VUs | p95 ms | error rate | req/s | probe |
|---|---|---|---|---|---|
| /status.php | 1 | 13 | 0 | 76.2 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 102 | 0 | 163.8 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 487 | 0 | 150.7 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 1068 | 0 | 144.4 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 83 | 0 | 12.3 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 381 | 0 | 30.4 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 2870 | 0 | 28.5 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 6284 | 0 | 27.5 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 54 | 0 | 18.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 275 | 0 | 44.0 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1810 | 0 | 41.6 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3861 | 0 | 40.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 54 | 0 | 19.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 279 | 0 | 43.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1875 | 0 | 42.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 4391 | 0 | 39.4 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | list@1 56, search@1 46, read@1 57, create@1 77, list@10 265, search@10 211, read@10 275, create@10 350, list@50 2162, search@50 1476, read@50 1774, create@50 2206, list@100 5162, search@100 3024, read@100 3399, create@100 4387 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.008, create@10 0, list@50 0, search@50 0, read@50 0.003, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main | ec9ff2d076ba | openregister-app-objects | list@1 67, search@1 55, read@1 66, create@1 136, list@10 300, search@10 259, read@10 325, create@10 596, list@50 4174, search@50 1650, read@50 1985, create@50 3745, list@100 11564, search@100 7406, read@100 7608, create@100 14864 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.006, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0.01 | 4 | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | Nextcloud config |
|---|---|---|---|
| https://github.com/ConductionNL/openregister | main 2fa5dca7fd8c | the commit of its latest scan (main) | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main ec9ff2d076ba | main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3455 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2740 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister main 2fa5dca7fd8c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 57 | 4.4 | 169 | 7.4 | 2.99 | 280 | 4.2 | 4.96 |
| list | 10 | 265 | 11.1 | 490 | 16.5 | 1.85 | 884 | 8.3 | 3.33 |
| list | 50 | 2163 | 10.6 | 1695 | 16.3 | 0.78 | 3326 | 8.3 | 1.54 |
| list | 100 | 5162 | 10.6 | 3799 | 16.5 | 0.74 | 6152 | 9.7 | 1.19 |
| search | 1 | 47 | 4.4 | 9 | 7.4 | 0.2 | 35 | 4.2 | 0.76 |
| search | 10 | 211 | 11.1 | 173 | 16.5 | 0.82 | 641 | 8.3 | 3.04 |
| search | 50 | 1476 | 10.6 | 1199 | 16.3 | 0.81 | 2705 | 8.3 | 1.83 |
| search | 100 | 3025 | 10.6 | 3169 | 16.5 | 1.05 | 5485 | 9.7 | 1.81 |
| read | 1 | 57 | 4.4 | 15 | 7.4 | 0.26 | 45 | 4.2 | 0.78 |
| read | 10 | 275 | 11.1 | 262 | 16.5 | 0.95 | 730 | 8.3 | 2.65 |
| read | 50 | 1774 | 10.6 | 987 | 16.3 | 0.56 | 1700 | 8.3 | 0.96 |
| read | 100 | 3399 | 10.6 | 1376 | 16.5 | 0.4 | 2208 | 9.7 | 0.65 |
| create | 1 | 77 | 4.4 | 20 | 7.4 | 0.26 | 47 | 4.2 | 0.61 |
| create | 10 | 350 | 11.1 | 387 | 16.5 | 1.11 | 794 | 8.3 | 2.27 |
| create | 50 | 2206 | 10.6 | 1186 | 16.3 | 0.54 | 2183 | 8.3 | 0.99 |
| create | 100 | 4387 | 10.6 | 2780 | 16.5 | 0.63 | 2979 | 9.7 | 0.68 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.5 | 55 / 75 / 77 | 0% | 0 | 17.47 / 17.47 | 29.7 | 0.59 | 109 | 0% | 29.77 / 29.7 | 16.7 | 1.04 | 93 | 0% | 16.77 / 16.7 |
| 10 | 44.2 | 218 / 317 / 356 | 0.19% | 5 | 43.5 / 44.9 | 66.1 | 0.67 | 402 | 0% | 66.53 / 65.73 | 33.1 | 1.33 | 794 | 0% | 33.43 / 32.83 |
| 50 | 42.4 | 1149 / 2019 / 3591 | 0.08% | 2 | 41.97 / 42.83 | 65.2 | 0.65 | 1413 | 0% | 65.33 / 65.07 | 33.2 | 1.28 | 2856 | 0% | 31.77 / 34.63 |
| 100 | 42.4 | 2427 / 4037 / 7239 | 0% | 0 | 40.67 / 44.13 | 66.1 | 0.64 | 3378 | 0% | 66.27 / 65.87 | 38.8 | 1.09 | 5688 | 0% | 33.37 / 44.23 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 43.6 req/s, worst p95 2503 ms, 0% errors, 49 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.1 req/s, worst p95 1880 ms, 0% errors, 67 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 35.7 req/s, worst p95 1885 ms, 0% errors, 33 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3 | 4.3 | list 57 ms 4, search 47 ms 5, read 57 ms 4, create 77 ms 4 | 2 | 0.66 Poor | 50: 0.12 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 169 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.30 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 280 ms 2, search 35 ms 5, read 45 ms 5, create 47 ms 5 | 2 | 0.66 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: 5 5xx response(s) at 10 VUs; 2 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main ec9ff2d076ba, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 67 | 3.2 | 177 | 7.1 | 2.65 | 280 | 4.3 | 4.19 |
| list | 10 | 300 | 8.2 | 583 | 14.7 | 1.94 | 895 | 8.6 | 2.98 |
| list | 50 | 4174 | 8 | 1699 | 16 | 0.41 | 3000 | 8.3 | 0.72 |
| list | 100 | 11564 | 6.5 | 3693 | 16.6 | 0.32 | 6200 | 8.4 | 0.54 |
| search | 1 | 55 | 3.2 | 9 | 7.1 | 0.17 | 32 | 4.3 | 0.58 |
| search | 10 | 259 | 8.2 | 197 | 14.7 | 0.76 | 565 | 8.6 | 2.18 |
| search | 50 | 1650 | 8 | 1099 | 16 | 0.67 | 2398 | 8.3 | 1.45 |
| search | 100 | 7406 | 6.5 | 3092 | 16.6 | 0.42 | 5593 | 8.4 | 0.76 |
| read | 1 | 66 | 3.2 | 16 | 7.1 | 0.24 | 43 | 4.3 | 0.66 |
| read | 10 | 325 | 8.2 | 298 | 14.7 | 0.92 | 676 | 8.6 | 2.08 |
| read | 50 | 1985 | 8 | 969 | 16 | 0.49 | 1859 | 8.3 | 0.94 |
| read | 100 | 7608 | 6.5 | 1704 | 16.6 | 0.22 | 2621 | 8.4 | 0.34 |
| create | 1 | 136 | 3.2 | 21 | 7.1 | 0.16 | 45 | 4.3 | 0.33 |
| create | 10 | 596 | 8.2 | 415 | 14.7 | 0.7 | 776 | 8.6 | 1.3 |
| create | 50 | 3745 | 8 | 1217 | 16 | 0.33 | 2347 | 8.3 | 0.63 |
| create | 100 | 14864 | 6.5 | 2668 | 16.6 | 0.18 | 2963 | 8.4 | 0.2 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 12.8 | 64 / 134 / 136 | 0% | 0 | 12.77 / 12.83 | 28.3 | 0.45 | 112 | 0% | 28.43 / 28.23 | 17.3 | 0.74 | 91 | 0% | 17.23 / 17.43 |
| 10 | 32.7 | 259 / 561 / 601 | 0.05% | 1 | 32.43 / 33.03 | 58.7 | 0.56 | 477 | 0% | 57.8 / 59.67 | 34.3 | 0.96 | 778 | 0% | 35.7 / 32.83 |
| 50 | 31.8 | 1416 / 3378 / 4887 | 0.16% | 3 | 31.3 / 32.3 | 64 | 0.5 | 1366 | 0% | 63.4 / 64.6 | 33.3 | 0.96 | 2601 | 0% | 33.5 / 33.03 |
| 100 | 26.1 | 3209 / 11359 / 18284 | 0.26% | 0 | 24.37 / 27.9 | 66.2 | 0.39 | 3226 | 0% | 66.6 / 65.8 | 33.4 | 0.78 | 5708 | 0% | 32.77 / 34.03 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 33.9 req/s, worst p95 3894 ms, 0% errors, 47 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 69.6 req/s, worst p95 2066 ms, 0% errors, 78 iterations dropped) |
| open-zaak/open-zaak | 32 | 1 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 37.5 req/s, worst p95 1408 ms, 0% errors, 20 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 2.9 | 3.8 | list 67 ms 4, search 55 ms 4, read 66 ms 4, create 136 ms 3 | 2 | 0.57 Poor | 50: 0.07 Unacceptable, 100: 0.04 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 177 ms 3, search 9 ms 5, read 16 ms 5, create 21 ms 5 | 3 | 0.83 Fair | 50: 0.29 Unacceptable, 100: 0.08 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 280 ms 2, search 32 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.69 Poor | 50: 0.01 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: 1 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs; 4 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 1 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T16:08:25+0000", "msg": "Sat Dec 12 16:08:25 2026 - *** uWSGI listen queue of socket \"127.0.0.1:39761\" (fd: 8) full !!! (101/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
