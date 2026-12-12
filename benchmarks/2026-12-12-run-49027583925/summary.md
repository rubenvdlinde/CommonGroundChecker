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
| https://github.com/ConductionNL/dossiq | - | - | openregister-app-objects | - | - | - | 4.6 (unchanged) | Neoverse-V3 | not measured in this run (CPU guard: the job got a Neoverse-V3 runner, not Neoverse-N2) | run 49018381330, 2026-12-12, refs/heads/main fc2ee478eabb |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | df18724638c891f01f5d8dc958e1689474871a07 df18724638c8 | requested with --ref df18724638c891f01f5d8dc958e1689474871a07 | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3990 |
| https://github.com/ConductionNL/dossiq | - | - |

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

The component was not measured in this run; last earlier result: run 49018381330, 2026-12-12, refs/heads/main fc2ee478eabb.

- maykinmedia/open-klant: no result (the job failed or timed out).
- open-zaak/open-zaak: no result (the job failed or timed out).
