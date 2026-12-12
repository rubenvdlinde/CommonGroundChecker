# Benchmark run 48991242808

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
| /status.php | 1 | 12 | 0 | 89.2 | probe /status.php: 200, 170 bytes |
| /status.php | 10 | 98 | 0 | 167.8 | probe /status.php: 200, 170 bytes |
| /status.php | 50 | 528 | 0 | 159.7 | probe /status.php: 200, 170 bytes |
| /status.php | 100 | 991 | 0 | 153.0 | probe /status.php: 200, 170 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 1 | 82 | 0 | 12.7 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 10 | 370 | 0 | 31.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 50 | 3156 | 0 | 30.2 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/capabilities?format=json | 100 | 5829 | 0 | 28.6 | probe /ocs/v2.php/cloud/capabilities?format=json: 200, 25711 bytes |
| /ocs/v2.php/cloud/user?format=json | 1 | 54 | 0 | 19.5 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 10 | 275 | 0 | 44.3 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 50 | 1908 | 0 | 41.8 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /ocs/v2.php/cloud/user?format=json | 100 | 3927 | 0 | 40.9 | probe /ocs/v2.php/cloud/user?format=json: 200, 1204 bytes |
| /index.php/apps/openregister/api/registers | 1 | 54 | 0 | 18.9 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 10 | 287 | 0 | 42.0 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 50 | 1817 | 0 | 42.2 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |
| /index.php/apps/openregister/api/registers | 100 | 3860 | 0 | 40.6 | probe /index.php/apps/openregister/api/registers: 200, 23937 bytes |

## Components

| component | ref | commit | scenario | p95 (ms) | error rate | Performance | rating | runner CPU | not measured | last earlier result (not this run) |
|---|---|---|---|---|---|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main | 2fa5dca7fd8c | openregister-objects | list@1 58, search@1 47, read@1 58, create@1 78, list@10 273, search@10 217, read@10 277, create@10 353, list@50 1937, search@50 1398, read@50 1664, create@50 2122, list@100 6882, search@100 3174, read@100 3700, create@100 4755 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0, create@10 0, list@50 0, search@50 0, read@50 0.008, create@50 0, list@100 0, search@100 0, read@100 0.002, create@100 0 | 4.4 | 4.7 -> 4.5 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/dossiq | refs/heads/main | 80c7b195be3c | openregister-app-objects | list@1 64, search@1 53, read@1 63, create@1 130, list@10 304, search@10 263, read@10 317, create@10 599, list@50 4372, search@50 1767, read@50 2154, create@50 3833, list@100 15639, search@100 11700, read@100 10923, create@100 16991 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.004, create@10 0, list@50 0, search@50 0, read@50 0.015, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0.008 | 3.9 | 4.6 -> 4.4 | Neoverse-N2 |  | - |
| https://github.com/ConductionNL/learniq | development | 5ca90fe9517b | openregister-app-objects | list@1 69, search@1 55, read@1 69, create@1 101, list@10 294, search@10 258, read@10 299, create@10 439, list@50 3637, search@50 1778, read@50 2064, create@50 2859, list@100 7607, search@100 3471, read@100 3915, create@100 5840 | list@1 0, search@1 0, read@1 0, create@1 0, list@10 0, search@10 0, read@10 0.002, create@10 0, list@50 0, search@50 0, read@50 0.006, create@50 0, list@100 0, search@100 0, read@100 0, create@100 0 | 4.1 | 4.6 -> 4.4 | Neoverse-N2 |  | - |

### What was measured and why

| component | ref | why | setup | Nextcloud config |
|---|---|---|---|---|
| https://github.com/ConductionNL/openregister | main 2fa5dca7fd8c | the commit of its latest scan (main) | default | default |
| https://github.com/ConductionNL/dossiq | refs/heads/main 80c7b195be3c | main: ConductionNL/dossiq develops on main (main-branch in ConductionNL/.github fleet-apps.json, ADR-122); its latest scan used development | default | default |
| https://github.com/ConductionNL/learniq | development 5ca90fe9517b | the commit of its latest scan (development) | default | default |

### Login and sessions

| component | login | PHP sessions in Redis before / after the load |
|---|---|---|
| https://github.com/ConductionNL/openregister | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1005 / 3449 |
| https://github.com/ConductionNL/dossiq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 2753 |
| https://github.com/ConductionNL/learniq | OpenRegister JWT consumer cgc-benchmark (HS256 Bearer token, acting as admin), created once per run; setup calls use a Nextcloud app password | 1007 / 3062 |

## Same machine: components against the references

### ConductionNL/openregister against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/openregister main 2fa5dca7fd8c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/openregister p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 58 | 4.3 | 174 | 7.2 | 3 | 256 | 4.5 | 4.42 |
| list | 10 | 273 | 10.9 | 496 | 16.2 | 1.82 | 825 | 8.7 | 3.02 |
| list | 50 | 1937 | 10.7 | 1685 | 16.4 | 0.87 | 2804 | 9 | 1.45 |
| list | 100 | 6882 | 10.6 | 3765 | 16.6 | 0.55 | 5505 | 10 | 0.8 |
| search | 1 | 47 | 4.3 | 9 | 7.2 | 0.19 | 31 | 4.5 | 0.65 |
| search | 10 | 217 | 10.9 | 185 | 16.2 | 0.85 | 577 | 8.7 | 2.67 |
| search | 50 | 1398 | 10.7 | 1109 | 16.4 | 0.79 | 2290 | 9 | 1.64 |
| search | 100 | 3174 | 10.6 | 3177 | 16.6 | 1 | 5061 | 10 | 1.59 |
| read | 1 | 58 | 4.3 | 15 | 7.2 | 0.26 | 43 | 4.5 | 0.73 |
| read | 10 | 277 | 10.9 | 251 | 16.2 | 0.9 | 613 | 8.7 | 2.21 |
| read | 50 | 1664 | 10.7 | 912 | 16.4 | 0.55 | 1703 | 9 | 1.02 |
| read | 100 | 3700 | 10.6 | 1616 | 16.6 | 0.44 | 2325 | 10 | 0.63 |
| create | 1 | 78 | 4.3 | 20 | 7.2 | 0.26 | 45 | 4.5 | 0.57 |
| create | 10 | 353 | 10.9 | 396 | 16.2 | 1.12 | 760 | 8.7 | 2.15 |
| create | 50 | 2122 | 10.7 | 1111 | 16.4 | 0.52 | 2113 | 9 | 1 |
| create | 100 | 4755 | 10.6 | 2602 | 16.6 | 0.55 | 2689 | 10 | 0.57 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/openregister req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 17.2 | 56 / 76 / 78 | 0% | 0 | 17.27 / 17.13 | 28.8 | 0.6 | 110 | 0% | 29.07 / 28.53 | 17.9 | 0.96 | 89 | 0% | 17.9 / 17.83 |
| 10 | 43.5 | 221 / 315 / 358 | 0% | 0 | 43.1 / 43.97 | 64.8 | 0.67 | 414 | 0% | 65.57 / 64.03 | 34.6 | 1.26 | 738 | 0% | 35.4 / 33.8 |
| 50 | 42.7 | 1138 / 1890 / 3751 | 0.2% | 5 | 41.67 / 43.8 | 65.7 | 0.65 | 1301 | 0% | 65.03 / 66.3 | 36 | 1.19 | 2493 | 0% | 34.9 / 37.1 |
| 100 | 42.3 | 2355 / 4368 / 7709 | 0.04% | 1 | 40.53 / 44.13 | 66.3 | 0.64 | 3329 | 0% | 65.97 / 66.57 | 39.9 | 1.06 | 5092 | 0% | 36.77 / 42.97 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/openregister | 40 | - | 40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 44.1 req/s, worst p95 2431 ms, 0% errors, 45 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.67 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 71.9 req/s, worst p95 1733 ms, 0% errors, 62 iterations dropped) |
| open-zaak/open-zaak | 32 | 1.25 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.8 req/s, worst p95 1589 ms, 0% errors, 25 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/openregister | 3 | 4.3 | list 58 ms 4, search 47 ms 5, read 58 ms 4, create 78 ms 4 | 2 | 0.65 Poor | 50: 0.11 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 174 ms 3, search 9 ms 5, read 15 ms 5, create 20 ms 5 | 4 | 0.85 Good | 50: 0.30 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 256 ms 2, search 31 ms 5, read 43 ms 5, create 45 ms 5 | 2 | 0.69 Poor | 50: 0.02 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/openregister: 5 5xx response(s) at 50 VUs; 1 5xx response(s) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/dossiq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/dossiq refs/heads/main 80c7b195be3c, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/dossiq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 64 | 3.3 | 165 | 7.5 | 2.58 | 292 | 4.3 | 4.56 |
| list | 10 | 305 | 8.1 | 497 | 16.9 | 1.63 | 892 | 8.3 | 2.93 |
| list | 50 | 4372 | 7.9 | 1630 | 17.1 | 0.37 | 2824 | 8.8 | 0.65 |
| list | 100 | 15639 | 6.6 | 3531 | 17.6 | 0.23 | 6379 | 9.7 | 0.41 |
| search | 1 | 53 | 3.3 | 9 | 7.5 | 0.17 | 31 | 4.3 | 0.59 |
| search | 10 | 263 | 8.1 | 176 | 16.9 | 0.67 | 615 | 8.3 | 2.34 |
| search | 50 | 1767 | 7.9 | 1093 | 17.1 | 0.62 | 2296 | 8.8 | 1.3 |
| search | 100 | 11700 | 6.6 | 2920 | 17.6 | 0.25 | 5426 | 9.7 | 0.46 |
| read | 1 | 63 | 3.3 | 15 | 7.5 | 0.23 | 44 | 4.3 | 0.7 |
| read | 10 | 317 | 8.1 | 269 | 16.9 | 0.85 | 621 | 8.3 | 1.96 |
| read | 50 | 2155 | 7.9 | 906 | 17.1 | 0.42 | 1711 | 8.8 | 0.79 |
| read | 100 | 10923 | 6.6 | 1610 | 17.6 | 0.15 | 2119 | 9.7 | 0.19 |
| create | 1 | 130 | 3.3 | 19 | 7.5 | 0.15 | 47 | 4.3 | 0.36 |
| create | 10 | 599 | 8.1 | 371 | 16.9 | 0.62 | 788 | 8.3 | 1.32 |
| create | 50 | 3833 | 7.9 | 1114 | 17.1 | 0.29 | 2380 | 8.8 | 0.62 |
| create | 100 | 16991 | 6.6 | 2760 | 17.6 | 0.16 | 3155 | 9.7 | 0.19 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/dossiq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 13.3 | 61 / 128 / 130 | 0% | 0 | 13.33 / 13.2 | 29.8 | 0.45 | 108 | 0% | 29.63 / 29.97 | 17.1 | 0.77 | 91 | 0% | 17.1 / 17.17 |
| 10 | 32.5 | 265 / 562 / 602 | 0.1% | 2 | 32.27 / 32.8 | 67.4 | 0.48 | 405 | 0% | 67.17 / 67.63 | 33.3 | 0.98 | 782 | 0% | 33.93 / 32.6 |
| 50 | 31.5 | 1390 / 3420 / 6047 | 0.37% | 7 | 30.97 / 32.1 | 68.5 | 0.46 | 1286 | 0% | 68.07 / 68.87 | 35.3 | 0.89 | 2576 | 0% | 34.9 / 35.63 |
| 100 | 26.3 | 2614 / 15261 / 23451 | 0.19% | 0 | 24.2 / 28.47 | 70.5 | 0.37 | 3115 | 0% | 69.5 / 71.57 | 38.8 | 0.68 | 5605 | 0% | 34.1 / 43.5 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/dossiq | 24 | - | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 31.6 req/s, worst p95 1008 ms, 0% errors, 4 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.4 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 72 req/s, worst p95 1710 ms, 0% errors, 61 iterations dropped) |
| open-zaak/open-zaak | 32 | 0.75 | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.5 req/s, worst p95 1589 ms, 0% errors, 27 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/dossiq | 2.9 | 3.8 | list 64 ms 4, search 53 ms 4, read 63 ms 4, create 130 ms 3 | 2 | 0.56 Poor | 50: 0.07 Unacceptable, 100: 0.08 Unacceptable |
| maykinmedia/open-klant | 4 | 4 | list 165 ms 3, search 9 ms 5, read 15 ms 5, create 19 ms 5 | 4 | 0.86 Good | 50: 0.32 Unacceptable, 100: 0.11 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 292 ms 2, search 31 ms 5, read 44 ms 5, create 47 ms 5 | 2 | 0.66 Poor | 50: 0.03 Unacceptable, 100: 0.00 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/dossiq: 2 5xx response(s) at 10 VUs; 7 5xx response(s) at 50 VUs; 3 request(s) without a response (timeout or refused) at 100 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-celery stopped during the load (exited, exit 137)
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request

### ConductionNL/learniq against the references on the same machine

CPU: Neoverse-N2

Commits: ConductionNL/learniq development 5ca90fe9517b, maykinmedia/open-klant 2.19.2 ac8b824d1e00, open-zaak/open-zaak 1.31.0 1e06c19d9a70

| operation | VUs | ConductionNL/learniq p95 ms | req/s | maykinmedia/open-klant p95 ms | req/s | ratio | open-zaak/open-zaak p95 ms | req/s | ratio |
|---|---|---|---|---|---|---|---|---|---|
| list | 1 | 69 | 3.6 | 190 | 6.8 | 2.77 | 289 | 4.1 | 4.21 |
| list | 10 | 294 | 9.4 | 516 | 15 | 1.75 | 957 | 8 | 3.25 |
| list | 50 | 3637 | 8.9 | 1847 | 15.2 | 0.51 | 3104 | 8.3 | 0.85 |
| list | 100 | 7607 | 8.9 | 3849 | 16.2 | 0.51 | 6420 | 8.4 | 0.84 |
| search | 1 | 55 | 3.6 | 10 | 6.8 | 0.18 | 34 | 4.1 | 0.61 |
| search | 10 | 258 | 9.4 | 192 | 15 | 0.74 | 604 | 8 | 2.35 |
| search | 50 | 1778 | 8.9 | 1210 | 15.2 | 0.68 | 2430 | 8.3 | 1.37 |
| search | 100 | 3471 | 8.9 | 3207 | 16.2 | 0.92 | 5711 | 8.4 | 1.65 |
| read | 1 | 69 | 3.6 | 18 | 6.8 | 0.25 | 47 | 4.1 | 0.68 |
| read | 10 | 299 | 9.4 | 288 | 15 | 0.96 | 687 | 8 | 2.29 |
| read | 50 | 2064 | 8.9 | 1014 | 15.2 | 0.49 | 1875 | 8.3 | 0.91 |
| read | 100 | 3915 | 8.9 | 1491 | 16.2 | 0.38 | 2332 | 8.4 | 0.6 |
| create | 1 | 101 | 3.6 | 25 | 6.8 | 0.24 | 50 | 4.1 | 0.5 |
| create | 10 | 439 | 9.4 | 422 | 15 | 0.96 | 798 | 8 | 1.82 |
| create | 50 | 2859 | 8.9 | 1290 | 15.2 | 0.45 | 2582 | 8.3 | 0.9 |
| create | 100 | 5841 | 8.9 | 2932 | 16.2 | 0.5 | 2869 | 8.4 | 0.49 |

Ratio: the reference's p95 over the component's; above 1 the component is faster.

#### Per level, every operation together

| VUs | ConductionNL/learniq req/s | p50 / p95 / p99 ms | errors | 5xx | req/s 1st / 2nd half | maykinmedia/open-klant req/s | ratio | p95 ms | errors | req/s 1st / 2nd half | open-zaak/open-zaak req/s | ratio | p95 ms | errors | req/s 1st / 2nd half |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 14.5 | 63 / 97 / 102 | 0% | 0 | 14.43 / 14.63 | 27.1 | 0.54 | 120 | 0% | 26.97 / 27.17 | 16.2 | 0.9 | 96 | 0% | 15.97 / 16.43 |
| 10 | 37.4 | 252 / 404 / 445 | 0.04% | 1 | 37.17 / 37.63 | 59.9 | 0.62 | 445 | 0% | 59.5 / 60.23 | 32.1 | 1.17 | 823 | 0% | 33.27 / 30.87 |
| 50 | 35.7 | 1348 / 2504 / 5041 | 0.14% | 3 | 34.8 / 36.53 | 60.7 | 0.59 | 1498 | 0% | 59.77 / 61.57 | 33.2 | 1.07 | 2706 | 0% | 34.17 / 32.23 |
| 100 | 35.6 | 2830 / 5288 / 8705 | 0% | 0 | 32.67 / 38.53 | 64.7 | 0.55 | 3418 | 0% | 62.33 / 67 | 33.7 | 1.06 | 5923 | 0% | 33.07 / 34.4 |

Ratio: the component's req/s over the reference's; above 1 the component serves more. A level drops when its second half has 15% or fewer req/s than its first. "k6 suspect": k6 itself may have limited the load.

#### Capacity

The highest stepped request rate with p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate reached.

| run | capacity req/s | component over this | how it ended |
|---|---|---|---|
| ConductionNL/learniq | 32 | - | 32 req/s; broke at 40 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 36.1 req/s, worst p95 2179 ms, 0% errors, 30 iterations dropped) |
| maykinmedia/open-klant | 60 | 0.53 | 60 req/s; broke at 80 req/s: p95 of an operation at 1000 ms or more, less than 95% of the target rate reached (reached 69.5 req/s, worst p95 2142 ms, 0% errors, 80 iterations dropped) |
| open-zaak/open-zaak | 24 | 1.33 | 24 req/s; broke at 32 req/s: p95 of an operation at 1000 ms or more (reached 30.5 req/s, worst p95 1398 ms, 0% errors, 12 iterations dropped) |

#### Grade

| run | grade | response time | p95 at 1 user, stars per operation | load | Apdex at 10 users (T 200 ms) | stress, not graded: Apdex at 50 and 100 users |
|---|---|---|---|---|---|---|
| ConductionNL/learniq | 2.9 | 3.8 | list 69 ms 4, search 55 ms 4, read 69 ms 4, create 101 ms 3 | 2 | 0.57 Poor | 50: 0.07 Unacceptable, 100: 0.02 Unacceptable |
| maykinmedia/open-klant | 3.5 | 4 | list 190 ms 3, search 10 ms 5, read 18 ms 5, create 25 ms 5 | 3 | 0.83 Fair | 50: 0.26 Unacceptable, 100: 0.09 Unacceptable |
| open-zaak/open-zaak | 2.5 | 3 | list 289 ms 2, search 34 ms 5, read 47 ms 5, create 50 ms 4 | 2 | 0.65 Poor | 50: 0.02 Unacceptable, 100: 0.01 Unacceptable |

Not published. Response time: stars per operation from its p95 at 1 user (5 at 50 ms or less, 4 at 100, 3 at 200, 2 at 500, 1 at 1000, 0 above). Load: the stars of the Apdex of every request at 10 users with T = 200 ms, failed requests counted frustrated, in the specification's bands (Excellent 5, Good 4, Fair 3, Poor 2, Unacceptable 1); * marks fewer than 100 requests. The virtual users send requests back to back, so 50 and 100 users measure saturation; their Apdex is shown, not graded. Operations, and response time with load, are combined by the mean, capped at the weakest part + 1.

#### Limits the runs ran into

- ConductionNL/learniq: 1 5xx response(s) at 10 VUs; 3 5xx response(s) at 50 VUs
- maykinmedia/open-klant: benchmark-maykinmedia-open-klant-celery was killed for memory (OOMKilled); benchmark-maykinmedia-open-klant-web: uWSGI listen queue full, 1 log line(s), first: {"source": "uwsgi", "type": "server", "timestamp": "2026-12-12T15:54:37+0000", "msg": "Sat Dec 12 15:54:37 2026 - *** uWSGI listen queue of socket \"127.0.0.1:42537\" (fd: 8) full !!! (100/100) ***", 
- open-zaak/open-zaak: no OOM kill, restart, logged limit, 5xx or lost request
