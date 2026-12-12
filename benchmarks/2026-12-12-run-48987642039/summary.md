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
| https://github.com/ConductionNL/dossiq | - | - | openregister-app-objects | - | - | - | 4.6 (unchanged) | Neoverse-V3 | not measured in this run (CPU guard: the job got a Neoverse-V3 runner, not Neoverse-N2) | run unknown, 2026-12-12, development 90c106b38274 |

### What was measured and why

| component | ref | why | Nextcloud config |
|---|---|---|---|
| https://github.com/ConductionNL/openregister | main 2fa5dca7fd8c | the commit of its latest scan (main) | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3455 |
| https://github.com/ConductionNL/dossiq | - | - |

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

The component was not measured in this run; last earlier result: run unknown, 2026-12-12, development 90c106b38274.

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
